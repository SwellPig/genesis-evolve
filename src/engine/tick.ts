import { RAW_RESOURCE_IDS, RESOURCES } from '../data/resources'
import { SEASON_LABELS, WEATHER_LABELS } from '../i18n/ui'
import {
  awardAchievement,
  buyBuilding,
  isBuildingUnlocked,
  isTechAvailable,
  researchTech,
  triggerNextDilemma,
} from './actions'
import { computeDerived, evaluateCost, getBuildingCost, getTechCost } from './economy'
import { addLog, hasPolicy, hasTrait, MAX_ACCEL_BANK_SECONDS } from './state'
import type {
  BuildingId,
  GameState,
  LocalizedText,
  SeasonId,
  TechId,
  WeatherId,
} from './types'

export const SECONDS_PER_GAME_DAY = 4
export const DAYS_PER_SEASON = 20
const SEASONS: SeasonId[] = ['spring', 'summer', 'autumn', 'winter']

function rollWeather(season: SeasonId, rng: () => number): WeatherId {
  const r = rng()
  if (season === 'spring') {
    if (r < 0.35) return 'sunny'
    if (r < 0.65) return 'rainy'
    if (r < 0.85) return 'cloudy'
    return 'windy'
  }
  if (season === 'summer') {
    if (r < 0.45) return 'sunny'
    if (r < 0.72) return 'heatwave'
    if (r < 0.88) return 'windy'
    return 'rainy'
  }
  if (season === 'autumn') {
    if (r < 0.3) return 'sunny'
    if (r < 0.58) return 'windy'
    if (r < 0.82) return 'cloudy'
    return 'rainy'
  }
  if (r < 0.35) return 'cloudy'
  if (r < 0.68) return 'blizzard'
  if (r < 0.86) return 'windy'
  return 'sunny'
}

interface RandomEventDef {
  id: string
  name: LocalizedText
  log: LocalizedText
  target: 'all' | 'food' | 'science' | 'money'
  multiplier: number
  durationSeconds: number
}

const RANDOM_EVENTS: RandomEventDef[] = [
  {
    id: 'comet_sighted',
    name: { zh: '彗星过境', en: 'Comet Sighted' },
    log: {
      zh: '【天象奇遇】一颗璀璨彗星划过夜空，学者们昼夜观测：知识产速 +30%（持续 60 秒）！',
      en: '[Event] A bright comet streaks across the sky! Knowledge production +30% for 60s.',
    },
    target: 'science',
    multiplier: 1.3,
    durationSeconds: 60,
  },
  {
    id: 'bumper_harvest',
    name: { zh: '丰收之季', en: 'Bumper Harvest' },
    log: {
      zh: '【民生奇遇】风调雨顺，粮仓盈满：食物产出 +35%（持续 60 秒）！',
      en: '[Event] Ideal conditions bring a bumper harvest! Food production +35% for 60s.',
    },
    target: 'food',
    multiplier: 1.35,
    durationSeconds: 60,
  },
  {
    id: 'trade_boom',
    name: { zh: '商路繁荣', en: 'Trade Boom' },
    log: {
      zh: '【经济奇遇】远方商队云集都城，市井空前活跃：税收与资金收益 +35%（持续 60 秒）！',
      en: '[Event] Foreign caravans flood your markets! Funds income +35% for 60s.',
    },
    target: 'money',
    multiplier: 1.35,
    durationSeconds: 60,
  },
  {
    id: 'golden_inspiration',
    name: { zh: '文明黄金期', en: 'Civic Inspiration' },
    log: {
      zh: '【文化奇遇】街头艺人与工匠掀起创作热潮，万众一心：全局产速 +15%（持续 55 秒）！',
      en: '[Event] A surge of cultural pride sweeps the nation! Global output +15% for 55s.',
    },
    target: 'all',
    multiplier: 1.15,
    durationSeconds: 55,
  },
]

export function applyElapsedWallTime(state: GameState, nowMs: number): number {
  const deltaSec = Math.max(0, (nowMs - state.lastTickAt) / 1000)
  state.lastTickAt = nowMs
  if (deltaSec > 10) {
    const prev = state.settings.acceleratedTimeSeconds
    state.settings.acceleratedTimeSeconds = Math.min(
      MAX_ACCEL_BANK_SECONDS,
      prev + deltaSec
    )
    return state.settings.acceleratedTimeSeconds - prev
  }
  return 0
}

export function stepSimulation(
  state: GameState,
  dtSeconds: number,
  rng: () => number = Math.random
): void {
  if (state.settings.paused || dtSeconds <= 0) return

  let effectiveDt = dtSeconds
  if (state.settings.accelerateEnabled && state.settings.acceleratedTimeSeconds > 0) {
    const consume = Math.min(dtSeconds, state.settings.acceleratedTimeSeconds)
    state.settings.acceleratedTimeSeconds = Math.max(
      0,
      state.settings.acceleratedTimeSeconds - consume
    )
    effectiveDt += consume
    if (state.settings.acceleratedTimeSeconds <= 0.01) {
      state.settings.acceleratedTimeSeconds = 0
      state.settings.accelerateEnabled = false
    }
  }

  state.run.runSeconds += effectiveDt
  state.meta.totalPlaySeconds += dtSeconds

  const derived = computeDerived(state)

  // 1. Update resource stocks
  for (const [id, rDer] of Object.entries(derived.resources)) {
    if (!rDer.unlocked || rDer.disabled) continue
    const cur = state.run.resources[id as keyof typeof state.run.resources] ?? 0
    const next = cur + rDer.rate * effectiveDt
    state.run.resources[id as keyof typeof state.run.resources] = Math.max(
      0,
      Math.min(rDer.cap, next)
    )
  }

  // 2. Civilization-only ticks
  if (state.run.stage === 'civilization') {
    const cal = state.run.calendar
    cal.dayProgress += effectiveDt / SECONDS_PER_GAME_DAY
    while (cal.dayProgress >= 1) {
      cal.dayProgress -= 1
      cal.day += 1

      if (state.run.govCooldownDays > 0) {
        state.run.govCooldownDays = Math.max(0, state.run.govCooldownDays - 1)
      }
      if (state.run.policyCooldownDays > 0) {
        state.run.policyCooldownDays = Math.max(0, state.run.policyCooldownDays - 1)
      }

      if (cal.day > DAYS_PER_SEASON) {
        cal.day = 1
        const sIdx = SEASONS.indexOf(cal.season)
        const nextIdx = (sIdx + 1) % SEASONS.length
        cal.season = SEASONS[nextIdx]
        if (nextIdx === 0) {
          cal.year += 1
        }
        cal.weather = rollWeather(cal.season, rng)
        cal.weatherDaysLeft = 3 + Math.floor(rng() * 4)
        addLog(state, 'civic', {
          zh: `第 ${cal.year} 年${SEASON_LABELS[cal.season].zh}季来临，当前天气：${WEATHER_LABELS[cal.weather].zh}。`,
          en: `Year ${cal.year}, ${SEASON_LABELS[cal.season].en} arrives (${WEATHER_LABELS[cal.weather].en}).`,
        })
      } else {
        cal.weatherDaysLeft -= 1
        if (cal.weatherDaysLeft <= 0) {
          cal.weather = rollWeather(cal.season, rng)
          cal.weatherDaysLeft = 3 + Math.floor(rng() * 4)
        }
      }
    }

    // Population growth OR prolonged famine starvation!
    const immuneFamine =
      hasTrait(state, 'hibernation') &&
      (cal.season === 'winter' || cal.weather === 'blizzard')
    if (
      state.run.resources.food <= 0.01 &&
      state.run.population > 2 &&
      !immuneFamine
    ) {
      state.run.starvationSeconds = (state.run.starvationSeconds ?? 0) + effectiveDt
      if (state.run.starvationSeconds >= 20) {
        state.run.starvationSeconds = 0
        state.run.popProgress = 0
        // Remove 1 citizen cleanly while keeping sum(jobs) === population
        const jobs = state.run.jobs
        if ((jobs.unemployed ?? 0) > 0) {
          jobs.unemployed -= 1
        } else {
          // Prefer removing non-farmer workers first so starvation doesn't kill the last farmer prematurely
          const nonFarmerJobs = (Object.keys(jobs) as (keyof typeof jobs)[]).filter(
            (j) => j !== 'unemployed' && j !== 'farmer' && (jobs[j] ?? 0) > 0
          )
          const pool =
            nonFarmerJobs.length > 0
              ? nonFarmerJobs
              : (Object.keys(jobs) as (keyof typeof jobs)[]).filter(
                  (j) => j !== 'unemployed' && (jobs[j] ?? 0) > 0
                )
          if (pool.length > 0) {
            pool.sort((a, b) => (jobs[b] ?? 0) - (jobs[a] ?? 0))
            jobs[pool[0]] = Math.max(0, (jobs[pool[0]] ?? 0) - 1)
          }
        }
        state.run.population = Math.max(2, state.run.population - 1)
        addLog(state, 'event', {
          zh: `【饥荒减员】粮仓持续见底！1 名公民因饥寒倒下（当前人口 ${state.run.population}）。请尽快增派农夫、兴建粮仓或从市场购粮！`,
          en: `[Famine Death] Prolonged starvation claimed 1 citizen (${state.run.population} remaining). Assign farmers, build Silos, or buy Food!`,
        })
      }
    } else if (state.run.resources.food > 0.5 || state.run.population <= 2 || immuneFamine) {
      state.run.starvationSeconds = Math.max(
        0,
        (state.run.starvationSeconds ?? 0) - effectiveDt * 2
      )
    }

    if (derived.popGrowthPerSec > 0 && state.run.population < derived.popCap) {
      state.run.popProgress += derived.popGrowthPerSec * effectiveDt
      while (state.run.popProgress >= 1 && state.run.population < derived.popCap) {
        state.run.popProgress -= 1
        state.run.population += 1
        const defJob = state.run.defaultJob
        const maxDef = derived.jobMax[defJob] ?? 0
        if (defJob !== 'unemployed' && (state.run.jobs[defJob] ?? 0) < maxDef) {
          state.run.jobs[defJob] = (state.run.jobs[defJob] ?? 0) + 1
        } else {
          state.run.jobs.unemployed = (state.run.jobs.unemployed ?? 0) + 1
        }
      }
    }

    // Soldier training & healing
    const mil = state.run.military
    if (mil.soldiers < derived.maxSoldiers) {
      let trainRate = 0.055 * (1 + (state.run.buildings.boot_camp ?? 0) * 0.3)
      if (hasTrait(state, 'slow_training')) trainRate *= 0.85
      if (hasTrait(state, 'pack_hunters')) trainRate *= 1.25
      if (hasPolicy(state, 'conscription_act')) trainRate *= 1.4
      mil.trainingProgress += trainRate * effectiveDt
      while (mil.trainingProgress >= 1 && mil.soldiers < derived.maxSoldiers) {
        mil.trainingProgress -= 1
        mil.soldiers += 1
      }
    }
    if (mil.wounded > 0) {
      const healChance =
        0.045 * (1 + (state.run.buildings.hospital ?? 0) * 0.25) * effectiveDt
      if (rng() < healChance) {
        mil.wounded = Math.max(0, mil.wounded - 1)
      }
    }

    if (mil.mercCostMultiplier > 1) {
      mil.mercCostMultiplier = Math.max(1, mil.mercCostMultiplier - 0.008 * effectiveDt)
    }

    // Market price mean reversion
    for (const rid of RAW_RESOURCE_IDS) {
      const def = RESOURCES[rid]
      if (!def.tradeable || !def.basePrice) continue
      const curP = state.run.marketPrices[rid] ?? def.basePrice
      const diff = def.basePrice - curP
      if (Math.abs(diff) > 0.005) {
        state.run.marketPrices[rid] = curP + diff * Math.min(1, 0.015 * effectiveDt)
      }
    }

    // Active event buff countdown & passive mini-events
    if (state.run.activeEventBuff) {
      state.run.activeEventBuff.secondsLeft -= effectiveDt
      if (state.run.activeEventBuff.secondsLeft <= 0) {
        state.run.activeEventBuff = null
      }
    }
    state.run.eventCooldownSeconds -= effectiveDt
    if (state.run.eventCooldownSeconds <= 0) {
      state.run.eventCooldownSeconds = 180 + rng() * 100
      if (!state.run.activeEventBuff && state.run.population >= 4) {
        const picked = RANDOM_EVENTS[Math.floor(rng() * RANDOM_EVENTS.length)]
        state.run.activeEventBuff = {
          id: picked.id,
          name: picked.name,
          multiplier: picked.multiplier,
          target: picked.target,
          secondsLeft: picked.durationSeconds,
        }
        addLog(state, 'event', picked.log)
      }
    }

    // Periodic Interactive Historical Dilemmas!
    if (!state.run.pendingDilemma && state.run.population >= 4) {
      state.run.dilemmaCooldownSeconds -= effectiveDt
      if (state.run.dilemmaCooldownSeconds <= 0) {
        triggerNextDilemma(state, rng)
        state.run.dilemmaCooldownSeconds = 150 + rng() * 70
      }
    }

    // Process Build & Research Queue head
    if (!state.run.queuePaused && state.run.queue.length > 0) {
      const head = state.run.queue[0]
      if (head.kind === 'building') {
        const bid = head.targetId as BuildingId
        if (!isBuildingUnlocked(state, bid)) {
          state.run.queue.shift()
        } else {
          const cost = getBuildingCost(state, bid)
          const check = evaluateCost(state, derived, cost)
          if (check.affordable) {
            const res = buyBuilding(state, bid)
            if (res.ok) state.run.queue.shift()
          }
        }
      } else {
        const tid = head.targetId as TechId
        if (!isTechAvailable(state, tid)) {
          state.run.queue.shift()
        } else {
          const cost = getTechCost(state, tid)
          const check = evaluateCost(state, derived, cost)
          if (check.affordable) {
            const res = researchTech(state, tid)
            if (res.ok) state.run.queue.shift()
          }
        }
      }
    }

    // Milestone Achievements Check
    if (state.run.resources.steel >= 1) awardAchievement(state, 'first_steel')
    if (derived.power.generated > 0) awardAchievement(state, 'first_power')
    if (state.run.population >= 50) awardAchievement(state, 'population_50')
    if (state.run.population >= 120) awardAchievement(state, 'population_120')
    if (state.run.resources.money >= 25000) awardAchievement(state, 'millionaire')
    if (state.run.totalKnowledgeSpent >= 50000) awardAchievement(state, 'knowledge_50k')
    if (derived.frontier.claimedCount >= 15) awardAchievement(state, 'frontier_empire')
    if (derived.wonderCount >= 4) awardAchievement(state, 'wonder_builder')
    if (derived.mutationCount >= 5) awardAchievement(state, 'apex_mutant')
  }
}
