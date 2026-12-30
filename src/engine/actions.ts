import { BUILDINGS, isBuildingAvailableForSpecies, remapCostForSpecies } from '../data/buildings'
import { CHALLENGE_GENES, CRISPR_UPGRADES } from '../data/crispr'
import { DILEMMA_ORDER, DILEMMAS, RELIC_ORDER, RELICS } from '../data/dilemmas'
import { EVOLUTION_UPGRADES } from '../data/evolution'
import {
  getTileAt,
  isTileAdjacentToExplored,
  TERRAINS,
} from '../data/frontier'
import { GOVERNMENTS } from '../data/governments'
import { isJobAvailableForSpecies } from '../data/jobs'
import { MUTATIONS } from '../data/mutations'
import { isPolicyUnlockedInEra, POLICIES } from '../data/policies'
import {
  getCraftRecipeForSpecies,
  isResourceDisabledForSpecies,
  RESOURCES,
} from '../data/resources'
import { SPECIES, TRAITS } from '../data/species'
import { TECHS } from '../data/tech'
import { DEDICATIONS, WONDERS } from '../data/wonders'
import {
  computeAscensionReward,
  computeDerived,
  computeMadReward,
  evaluateCost,
  getBuildingCost,
  getClaimTileCost,
  getContainerCost,
  getCrateCost,
  getEvolutionCost,
  getMutationCost,
  getOutpostCost,
  getScoutTileCost,
  getTechCost,
  getWonderCost,
  isResourceUnlocked,
} from './economy'
import {
  addLog,
  createInitialGameState,
  createInitialRunState,
  hasChallenge,
  hasMutation,
  hasPolicy,
  hasTrait,
} from './state'
import type {
  AchievementId,
  BuildingId,
  ChallengeGeneId,
  CraftResourceId,
  CrisprId,
  DedicationId,
  DilemmaId,
  EvolutionUpgradeId,
  GameState,
  GovId,
  JobId,
  MutationId,
  PolicyId,
  PrestigeMode,
  RawResourceId,
  RelicId,
  ResourceCost,
  ResourceId,
  SmelterFuel,
  SpeciesId,
  TechId,
  TradeDirection,
  WonderId,
} from './types'

export interface ActionResult {
  ok: boolean
  reason?: string
}

function spendCost(state: GameState, cost: ResourceCost): boolean {
  for (const [k, v] of Object.entries(cost) as [ResourceId, number][]) {
    if (!v || v <= 0) continue
    if ((state.run.resources[k] ?? 0) + 1e-6 < v) return false
  }
  for (const [k, v] of Object.entries(cost) as [ResourceId, number][]) {
    if (!v || v <= 0) continue
    state.run.resources[k] = Math.max(0, (state.run.resources[k] ?? 0) - v)
  }
  return true
}

function clampIdeology(val: number): number {
  return Math.max(-100, Math.min(100, Math.round(val)))
}

export function awardAchievement(state: GameState, id: AchievementId): boolean {
  const rank = 1 + state.run.activeChallenges.length
  const prev = state.meta.achievements[id] ?? 0
  if (rank > prev) {
    state.meta.achievements[id] = rank
    return true
  }
  return false
}

function grantRandomUnownedRelic(
  state: GameState,
  rng: () => number = Math.random
): RelicId | null {
  const pool = RELIC_ORDER.filter((r) => !state.run.relics.includes(r))
  if (pool.length === 0) return null
  const picked = pool[Math.floor(rng() * pool.length)]
  state.run.relics.push(picked)
  if (picked === 'chronicle_quill') {
    state.run.eraScore += 25
  }
  addLog(state, 'event', {
    zh: `【圣物现世】获得珍稀文明圣物【${RELICS[picked].name.zh}】：${RELICS[picked].desc.zh}`,
    en: `[Relic Unearthed] Acquired ${RELICS[picked].name.en}: ${RELICS[picked].desc.en}`,
  })
  return picked
}

export function triggerNextDilemma(
  state: GameState,
  rng: () => number = Math.random
): DilemmaId | null {
  if (state.run.pendingDilemma) return state.run.pendingDilemma
  const unseen = DILEMMA_ORDER.filter((d) => !state.run.seenDilemmas.includes(d))
  const pool = unseen.length > 0 ? unseen : DILEMMA_ORDER
  const picked = pool[Math.floor(rng() * pool.length)]
  state.run.pendingDilemma = picked
  if (!state.run.seenDilemmas.includes(picked)) {
    state.run.seenDilemmas.push(picked)
  }
  addLog(state, 'event', {
    zh: `【纪元抉择】${DILEMMAS[picked].title.zh} — 请前往顶部横幅或「思潮与法令」做出文明裁决！`,
    en: `[Era Dilemma] ${DILEMMAS[picked].title.en} — A pivotal decision awaits your ruling!`,
  })
  return picked
}

// ==========================================
// STAGE 0: PRIMORDIAL EVOLUTION ACTIONS
// ==========================================

export function gatherRna(state: GameState): ActionResult {
  if (state.run.stage !== 'primordial') return { ok: false, reason: 'wrong_stage' }
  const derived = computeDerived(state)
  const cap = derived.resources.rna.cap
  const mult = state.meta.crispr.rapid_genesis ? 2 : 1
  const gain = 1 * mult
  state.run.resources.rna = Math.min(cap, state.run.resources.rna + gain)
  return { ok: true }
}

export function transcribeDna(state: GameState): ActionResult {
  if (state.run.stage !== 'primordial') return { ok: false, reason: 'wrong_stage' }
  if (state.run.resources.rna < 3) return { ok: false, reason: 'insufficient_rna' }
  const derived = computeDerived(state)
  const cap = derived.resources.dna.cap
  if (state.run.resources.dna >= cap) return { ok: false, reason: 'dna_full' }
  const mult = state.meta.crispr.rapid_genesis ? 2 : 1
  state.run.resources.rna -= 3
  state.run.resources.dna = Math.min(cap, state.run.resources.dna + 1 * mult)
  return { ok: true }
}

export function isEvolutionUpgradeVisible(
  state: GameState,
  id: EvolutionUpgradeId
): boolean {
  const def = EVOLUTION_UPGRADES[id]
  const owned = state.run.evolution[id] ?? 0
  if (!def.repeatable && owned > 0) return false
  if (def.excludes?.some((ex) => (state.run.evolution[ex] ?? 0) > 0)) return false
  if (def.requires?.some((req) => (state.run.evolution[req] ?? 0) <= 0)) return false
  if (def.requiresAny && !def.requiresAny.some((req) => (state.run.evolution[req] ?? 0) > 0)) {
    return false
  }
  return true
}

export function buyEvolutionUpgrade(
  state: GameState,
  id: EvolutionUpgradeId
): ActionResult {
  if (state.run.stage !== 'primordial') return { ok: false, reason: 'wrong_stage' }
  if (!isEvolutionUpgradeVisible(state, id)) return { ok: false, reason: 'locked' }
  const cost = getEvolutionCost(state, id)
  if (!spendCost(state, cost)) return { ok: false, reason: 'cannot_afford' }

  const def = EVOLUTION_UPGRADES[id]
  state.run.evolution[id] = (state.run.evolution[id] ?? 0) + 1

  if (def.unlocksSpecies) {
    state.run.species = def.unlocksSpecies
  }

  if (state.run.evolution[id] === 1) {
    addLog(state, 'evolution', def.flavor)
  }

  if (def.triggersSentience) {
    enterCivilizationStage(state)
  }

  return { ok: true }
}

function enterCivilizationStage(state: GameState): void {
  const species: SpeciesId = state.run.species ?? 'human'
  state.run.species = species
  state.run.stage = 'civilization'
  state.run.population = 2
  state.run.starvationSeconds = 0
  state.run.eraScore = 10

  state.run.resources.rna = 0
  state.run.resources.dna = 0
  state.run.resources.food = 60
  state.run.resources.stone = species === 'dryad' ? 30 : 14
  state.run.resources.lumber = species === 'dryad' ? 0 : 20
  state.run.resources.knowledge = 0
  state.run.resources.mutagen = 0

  if (species === 'feline') {
    state.run.jobs.unemployed = 2
    state.run.defaultJob = 'unemployed'
  } else if (species === 'mycelian') {
    state.run.jobs.quarry_worker = 1
    state.run.jobs.lumberjack = 1
    state.run.defaultJob = 'quarry_worker'
  } else if (species === 'dryad') {
    state.run.jobs.farmer = 1
    state.run.jobs.quarry_worker = 1
    state.run.defaultJob = 'quarry_worker'
    state.run.smelter.fuel = 'coal'
    state.run.artisanWeights.plywood = 0
  } else {
    state.run.jobs.farmer = 1
    state.run.jobs.lumberjack = 1
    state.run.defaultJob = 'farmer'
  }

  awardAchievement(state, 'first_sentience')

  const sp = SPECIES[species]
  addLog(state, 'evolution', {
    zh: `【智慧觉醒】${sp.name.zh}（${sp.formBadge.zh}）点燃了文明之火！你可以在「领土与奇观」中开拓 5×5 大陆版图，并在「血脉进化」中持续进化物种基因。`,
    en: `[Sentience] The ${sp.name.en} (${sp.formBadge.en}) ignite civilization! Explore the 5×5 Frontier map and continue mutating your bloodline.`,
  })
}

export function toggleChallengeGene(
  state: GameState,
  gene: ChallengeGeneId
): ActionResult {
  if (state.run.stage !== 'primordial') return { ok: false, reason: 'only_primordial' }
  if (!state.meta.crispr.hardened_genes) return { ok: false, reason: 'locked' }
  const idx = state.run.activeChallenges.indexOf(gene)
  if (idx >= 0) {
    state.run.activeChallenges.splice(idx, 1)
  } else {
    state.run.activeChallenges.push(gene)
  }
  return { ok: true }
}

// ==========================================
// 5x5 FRONTIER CONTINENTAL EXPANSION
// ==========================================

export function scoutFrontierTile(state: GameState, x: number, y: number): ActionResult {
  if (state.run.stage !== 'civilization') return { ok: false, reason: 'wrong_stage' }
  const tile = getTileAt(state.run.frontier, x, y)
  if (!tile || tile.status !== 'fog') return { ok: false, reason: 'not_fog' }
  if (!isTileAdjacentToExplored(state.run.frontier, x, y)) {
    return { ok: false, reason: 'not_adjacent' }
  }

  const cost = getScoutTileCost(state, tile)
  if (!spendCost(state, cost)) return { ok: false, reason: 'cannot_afford' }

  tile.status = 'revealed'
  state.run.eraScore += 3
  const tdef = TERRAINS[tile.terrain]
  addLog(state, 'civic', {
    zh: `斥候探明 (${x + 1},${y + 1}) 区域：发现【${tdef.name.zh}】！（时代辉煌度 +3）`,
    en: `Scouts surveyed (${x + 1},${y + 1}): discovered ${tdef.name.en}! (+3 Era Score)`,
  })
  return { ok: true }
}

export function computeBeastHuntPreview(
  state: GameState,
  x: number,
  y: number
): { winChance: number; squadPower: number; beastStrength: number; readySoldiers: number } {
  const tile = getTileAt(state.run.frontier, x, y)
  const derived = computeDerived(state)
  const alive = Math.max(0, state.run.military.soldiers - state.run.military.wounded)
  const squadPower = derived.armyRating
  const beastStrength = tile?.beastStrength ?? 0
  if (alive <= 0 || beastStrength <= 0) {
    return { winChance: 0, squadPower, beastStrength, readySoldiers: alive }
  }
  const raw = squadPower / (squadPower + beastStrength)
  return {
    winChance: Math.max(0.1, Math.min(0.95, raw)),
    squadPower,
    beastStrength,
    readySoldiers: alive,
  }
}

export function huntBeastLair(
  state: GameState,
  x: number,
  y: number,
  rng: () => number = Math.random
): ActionResult {
  if (state.run.stage !== 'civilization') return { ok: false, reason: 'wrong_stage' }
  const tile = getTileAt(state.run.frontier, x, y)
  if (!tile || tile.status !== 'revealed' || tile.terrain !== 'beast_lair' || tile.beastStrength <= 0) {
    return { ok: false, reason: 'invalid_lair' }
  }
  const prev = computeBeastHuntPreview(state, x, y)
  if (prev.readySoldiers <= 0) return { ok: false, reason: 'no_soldiers' }

  const won = rng() < prev.winChance
  const carapaceRed = hasMutation(state, 'armored_carapace') ? 0.65 : 1
  const rawCas = Math.floor(prev.readySoldiers * 0.25 * carapaceRed * (won ? 0.45 : 1.1) * (0.6 + rng() * 0.7))
  const killed = Math.min(prev.readySoldiers, Math.floor(rawCas * (won ? 0.25 : 0.5)))
  const wounded = Math.min(prev.readySoldiers - killed, Math.max(won ? 0 : 1, rawCas - killed))

  state.run.military.soldiers = Math.max(0, state.run.military.soldiers - killed)
  state.run.military.wounded = Math.min(state.run.military.soldiers, state.run.military.wounded + wounded)

  if (won) {
    let mutMult = 1
    if (hasTrait(state, 'pack_hunters')) mutMult += 0.35
    if (state.run.activeDedication === 'apex_evolution') mutMult += 0.35
    if (hasPolicy(state, 'conscription_act')) mutMult += 0.25

    const mutagenGain = Math.round((24 + tile.beastStrength * 0.25) * mutMult)
    const foodGain = Math.round(65 + tile.beastStrength * 0.8)
    const derived = computeDerived(state)
    state.run.resources.mutagen += mutagenGain
    state.run.resources.food = Math.min(derived.resources.food.cap, state.run.resources.food + foodGain)
    tile.beastStrength = 0
    tile.status = 'claimed'
    state.run.eraScore += 14

    const claimedCount = state.run.frontier.filter(
      (t) => t.status === 'claimed' || t.status === 'improved'
    ).length
    if (claimedCount >= 15) awardAchievement(state, 'frontier_empire')

    addLog(state, 'military', {
      zh: `【清剿捷报】军团斩杀了 (${x + 1},${y + 1}) 巨兽巢穴的首领！领土纳入版图，收获 +${mutagenGain} 基因原液与 +${foodGain} 食物（阵亡 ${killed}，伤 ${wounded}）。`,
      en: `[Beast Slain] Cleared the Alpha Lair at (${x + 1},${y + 1})! Tile claimed: +${mutagenGain} Mutagen & +${foodGain} Food (${killed} KIA, ${wounded} wounded).`,
    })
  } else {
    addLog(state, 'military', {
      zh: `对 (${x + 1},${y + 1}) 巨兽巢穴的围猎失利撤退（阵亡 ${killed}，伤 ${wounded}）。`,
      en: `Hunt at Beast Lair (${x + 1},${y + 1}) was repelled (${killed} KIA, ${wounded} wounded).`,
    })
  }

  return { ok: true }
}

export function claimFrontierTile(state: GameState, x: number, y: number): ActionResult {
  if (state.run.stage !== 'civilization') return { ok: false, reason: 'wrong_stage' }
  const tile = getTileAt(state.run.frontier, x, y)
  if (!tile || tile.status !== 'revealed') return { ok: false, reason: 'not_revealed' }
  if (tile.terrain === 'beast_lair' && tile.beastStrength > 0) {
    return { ok: false, reason: 'beast_guarding' }
  }

  const cost = getClaimTileCost(state, tile)
  if (!spendCost(state, cost)) return { ok: false, reason: 'cannot_afford' }

  tile.status = 'claimed'
  state.run.eraScore += 8

  const claimedCount = state.run.frontier.filter(
    (t) => t.status === 'claimed' || t.status === 'improved'
  ).length
  if (claimedCount >= 15) awardAchievement(state, 'frontier_empire')

  const tdef = TERRAINS[tile.terrain]
  addLog(state, 'civic', {
    zh: `疆域扩张：正式占领 (${x + 1},${y + 1})【${tdef.name.zh}】！获得增益：${tdef.claimEffect.zh}。`,
    en: `Territory expanded! Claimed ${tdef.name.en} at (${x + 1},${y + 1}): ${tdef.claimEffect.en}.`,
  })
  return { ok: true }
}

export function excavateRuins(
  state: GameState,
  x: number,
  y: number,
  rng: () => number = Math.random
): ActionResult {
  if (state.run.stage !== 'civilization') return { ok: false, reason: 'wrong_stage' }
  const tile = getTileAt(state.run.frontier, x, y)
  if (
    !tile ||
    tile.terrain !== 'ruins' ||
    (tile.status !== 'claimed' && tile.status !== 'improved') ||
    tile.ruinExcavated
  ) {
    return { ok: false, reason: 'invalid_ruin' }
  }

  tile.ruinExcavated = true
  state.run.resources.mutagen += 16
  state.run.eraScore += 20

  addLog(state, 'event', {
    zh: `【遗迹考古】发掘 (${x + 1},${y + 1}) 远古文明遗迹，采集 +16 基因原液并发现史前密藏！`,
    en: `[Excavation] Excavated Ancient Ruins at (${x + 1},${y + 1}): +16 Mutagen and ancient secrets uncovered!`,
  })

  if (!state.run.pendingDilemma) {
    triggerNextDilemma(state, rng)
  } else {
    grantRandomUnownedRelic(state, rng)
  }
  return { ok: true }
}

export function buildTileOutpost(state: GameState, x: number, y: number): ActionResult {
  if (state.run.stage !== 'civilization') return { ok: false, reason: 'wrong_stage' }
  const tile = getTileAt(state.run.frontier, x, y)
  if (!tile || tile.status !== 'claimed' || tile.terrain === 'capital') {
    return { ok: false, reason: 'cannot_improve' }
  }

  const cost = getOutpostCost(state, tile)
  if (!spendCost(state, cost)) return { ok: false, reason: 'cannot_afford' }

  tile.status = 'improved'
  state.run.eraScore += 12
  const tdef = TERRAINS[tile.terrain]
  addLog(state, 'civic', {
    zh: `领土改良：在 (${x + 1},${y + 1}) 建成【${tdef.outpostName.zh}】！（${tdef.outpostEffect.zh}）`,
    en: `Outpost built: ${tdef.outpostName.en} at (${x + 1},${y + 1}) (${tdef.outpostEffect.en}).`,
  })
  return { ok: true }
}

// ==========================================
// WORLD WONDERS & GOLDEN AGE DEDICATIONS
// ==========================================

export function isWonderUnlocked(state: GameState, id: WonderId): boolean {
  if (state.run.stage !== 'civilization') return false
  if (state.run.wonders[id]) return false
  const def = WONDERS[id]
  if (def.requiresTech && !state.run.techs[def.requiresTech]) return false
  return true
}

export function buildWonder(state: GameState, id: WonderId): ActionResult {
  if (!isWonderUnlocked(state, id)) return { ok: false, reason: 'locked' }
  const cost = getWonderCost(state, id)
  if (!spendCost(state, cost)) return { ok: false, reason: 'cannot_afford' }

  state.run.wonders[id] = true
  const def = WONDERS[id]
  state.run.eraScore += def.eraScore

  const builtCount = Object.values(state.run.wonders).filter(Boolean).length
  if (builtCount >= 4) awardAchievement(state, 'wonder_builder')

  addLog(state, 'prestige', {
    zh: `【世界奇观落成】帝国建成了千古奇观【${def.name.zh}】！（时代辉煌度 +${def.eraScore}）——“${def.flavor.zh}”`,
    en: `[World Wonder Built] Completed ${def.name.en}! (+${def.eraScore} Era Score) — "${def.flavor.en}"`,
  })
  return { ok: true }
}

export function selectEraDedication(state: GameState, id: DedicationId): ActionResult {
  if (state.run.stage !== 'civilization') return { ok: false, reason: 'wrong_stage' }
  if (state.run.activeDedication === id) return { ok: false, reason: 'same' }
  state.run.activeDedication = id
  const def = DEDICATIONS.find((d) => d.id === id)
  if (def) {
    addLog(state, 'civic', {
      zh: `【黄金时代着力点】帝国确立新时代方针：【${def.name.zh}】。`,
      en: `[Era Dedication] Your empire adopts ${def.name.en}.`,
    })
  }
  return { ok: true }
}

// ==========================================
// POLICIES, IDEOLOGY & INTERACTIVE DILEMMAS
// ==========================================

export function togglePolicy(state: GameState, id: PolicyId): ActionResult {
  if (state.run.stage !== 'civilization') return { ok: false, reason: 'wrong_stage' }
  if (state.run.policyCooldownDays > 0) return { ok: false, reason: 'cooldown' }
  const derived = computeDerived(state)
  const idx = state.run.activePolicies.indexOf(id)

  if (idx >= 0) {
    state.run.activePolicies.splice(idx, 1)
    state.run.policyCooldownDays = 8
    const def = POLICIES[id]
    addLog(state, 'civic', {
      zh: `废止国家法令：【${def.name.zh}】已撤除（法令改革冷却 8 日）。`,
      en: `National Policy repealed: ${def.name.en} (8-day reform cooldown).`,
    })
    return { ok: true }
  }

  if (!isPolicyUnlockedInEra(id, derived.era)) {
    return { ok: false, reason: 'era_locked' }
  }
  if (state.run.activePolicies.length >= derived.maxPolicySlots) {
    return { ok: false, reason: 'slots_full' }
  }

  const def = POLICIES[id]
  state.run.activePolicies.push(id)
  state.run.policyCooldownDays = 8
  state.run.ideology.orderLiberty = clampIdeology(
    state.run.ideology.orderLiberty + def.orderLibertyShift
  )
  state.run.ideology.harmonyDominion = clampIdeology(
    state.run.ideology.harmonyDominion + def.harmonyDominionShift
  )

  addLog(state, 'civic', {
    zh: `颁布国家法令：【${def.name.zh}】生效（法令改革冷却 8 日）。`,
    en: `National Policy enacted: ${def.name.en} (8-day reform cooldown).`,
  })
  return { ok: true }
}

export function resolveDilemma(
  state: GameState,
  choiceId: string,
  rng: () => number = Math.random
): ActionResult {
  const did = state.run.pendingDilemma
  if (!did) return { ok: false, reason: 'no_dilemma' }
  const def = DILEMMAS[did]
  const choice = def.choices.find((c) => c.id === choiceId)
  if (!choice) return { ok: false, reason: 'invalid_choice' }

  if (choice.cost) {
    const remappedCost = remapCostForSpecies(choice.cost, state.run.species)
    if (!spendCost(state, remappedCost)) {
      return { ok: false, reason: 'cannot_afford' }
    }
  }

  const derived = computeDerived(state)

  if (choice.grantResources) {
    for (const [k, v] of Object.entries(choice.grantResources) as [ResourceId, number][]) {
      if (!v || v <= 0) continue
      if (isResourceDisabledForSpecies(k, state.run.species)) {
        const curStone = state.run.resources.stone
        const cap = derived.resources.stone.cap
        state.run.resources.stone = Math.max(curStone, Math.min(cap, curStone + v))
        continue
      }
      const cur = state.run.resources[k] ?? 0
      const cap = derived.resources[k]?.cap ?? Infinity
      state.run.resources[k] = Math.max(cur, Math.min(cap, cur + v))
    }
  }
  if (choice.grantMutagen) {
    state.run.resources.mutagen += choice.grantMutagen
  }
  if (choice.grantEraScore) {
    state.run.eraScore += choice.grantEraScore
  }
  if (choice.orderLibertyDelta) {
    state.run.ideology.orderLiberty = clampIdeology(
      state.run.ideology.orderLiberty + choice.orderLibertyDelta
    )
  }
  if (choice.harmonyDominionDelta) {
    state.run.ideology.harmonyDominion = clampIdeology(
      state.run.ideology.harmonyDominion + choice.harmonyDominionDelta
    )
  }
  if (choice.buff) {
    state.run.activeEventBuff = {
      id: `${did}_${choice.id}`,
      name: choice.buff.name,
      target: choice.buff.target,
      multiplier: choice.buff.multiplier,
      secondsLeft: choice.buff.durationSeconds,
    }
  }
  if (choice.grantRandomRelic) {
    const relic = grantRandomUnownedRelic(state, rng)
    if (!relic) {
      // If all 10 relics owned, award extra mutagen & era score!
      state.run.resources.mutagen += 35
      state.run.eraScore += 20
    }
  }

  state.run.pendingDilemma = null
  state.run.dilemmaCooldownSeconds = 165 + rng() * 75

  addLog(state, 'event', {
    zh: `【裁决落定】面对「${def.title.zh}」，你选择了【${choice.label.zh}】（${choice.effectSummary.zh}）。`,
    en: `[Decision] For "${def.title.en}", you chose "${choice.label.en}" (${choice.effectSummary.en}).`,
  })
  return { ok: true }
}

// ==========================================
// LIVE BLOODLINE MUTATION LAB
// ==========================================

export function evolveMutation(state: GameState, id: MutationId): ActionResult {
  if (state.run.stage !== 'civilization') return { ok: false, reason: 'wrong_stage' }
  if (state.run.mutations[id]) return { ok: false, reason: 'owned' }
  const def = MUTATIONS[id]
  if (def.requires && !state.run.mutations[def.requires]) {
    return { ok: false, reason: 'missing_prereq' }
  }
  const cost = getMutationCost(state, id)
  if (state.run.resources.mutagen + 1e-6 < cost) {
    return { ok: false, reason: 'cannot_afford' }
  }

  state.run.resources.mutagen = Math.max(0, state.run.resources.mutagen - cost)
  state.run.mutations[id] = true
  state.run.eraScore += 12

  const count = Object.values(state.run.mutations).filter(Boolean).length
  if (count >= 5) awardAchievement(state, 'apex_mutant')

  addLog(state, 'evolution', {
    zh: `【血脉跃迁】族群成功演化出全新基因特征【${def.name.zh}】：${def.desc.zh}`,
    en: `[Bloodline Mutation] Your species evolved ${def.name.en}: ${def.desc.en}`,
  })
  return { ok: true }
}

// ==========================================
// MANUAL GATHERING & CRAFTING
// ==========================================

export function manualGather(
  state: GameState,
  resId: 'food' | 'lumber' | 'stone' | 'knowledge'
): ActionResult {
  if (state.run.stage !== 'civilization') return { ok: false, reason: 'wrong_stage' }
  if (isResourceDisabledForSpecies(resId, state.run.species)) {
    return { ok: false, reason: 'disabled' }
  }
  const derived = computeDerived(state)
  const cap = derived.resources[resId].cap
  const amount = resId === 'knowledge' ? 0.5 : 1
  state.run.resources[resId] = Math.min(cap, state.run.resources[resId] + amount)
  return { ok: true }
}

export function manualCraft(
  state: GameState,
  craftId: CraftResourceId,
  times = 1
): ActionResult {
  if (state.run.stage !== 'civilization') return { ok: false, reason: 'wrong_stage' }
  if (hasChallenge(state, 'no_manual_craft')) {
    return { ok: false, reason: 'challenge_disabled' }
  }
  if (!isResourceUnlocked(state, craftId)) return { ok: false, reason: 'locked' }

  const recipe = getCraftRecipeForSpecies(craftId, state.run.species)
  const derived = computeDerived(state)
  const batch = derived.craftBatchSize[craftId]

  let craftedCount = 0
  for (let i = 0; i < times; i++) {
    if (!spendCost(state, recipe)) break
    state.run.resources[craftId] += batch
    craftedCount++
  }

  return craftedCount > 0 ? { ok: true } : { ok: false, reason: 'cannot_afford' }
}

// ==========================================
// BUILDINGS & POWER TOGGLING
// ==========================================

export function isBuildingUnlocked(state: GameState, id: BuildingId): boolean {
  if (state.run.stage !== 'civilization') return false
  if (!isBuildingAvailableForSpecies(id, state.run.species)) return false
  const def = BUILDINGS[id]
  if (def.requiresTech && !state.run.techs[def.requiresTech]) return false
  return true
}

export function buyBuilding(state: GameState, id: BuildingId): ActionResult {
  if (!isBuildingUnlocked(state, id)) return { ok: false, reason: 'locked' }
  const def = BUILDINGS[id]
  const owned = state.run.buildings[id] ?? 0
  if (def.maxCount && owned >= def.maxCount) return { ok: false, reason: 'max_count' }

  const cost = getBuildingCost(state, id)
  if (!spendCost(state, cost)) return { ok: false, reason: 'cannot_afford' }

  state.run.buildings[id] = owned + 1

  if (id === 'missile_silo') {
    addLog(state, 'prestige', {
      zh: '战略核导弹发射井竣工！导弹已装填就绪，随时可启动 MAD 核威慑转生。',
      en: 'Missile Silo complete! Strategic deterrence is online—you may now trigger a MAD Prestige Reset.',
    })
  } else if (owned === 0 && (id === 'smelter' || id === 'university' || id === 'wardenclyffe' || id === 'fission_reactor')) {
    addLog(state, 'civic', {
      zh: `建成了文明第一座【${def.name.zh}】。`,
      en: `Constructed your first ${def.name.en}.`,
    })
  }

  return { ok: true }
}

export function adjustBuildingPowerOff(
  state: GameState,
  id: BuildingId,
  delta: number
): ActionResult {
  const owned = state.run.buildings[id] ?? 0
  const curOff = state.run.buildingPoweredOff[id] ?? 0
  const nextOff = Math.max(0, Math.min(owned, curOff + delta))
  state.run.buildingPoweredOff[id] = nextOff
  return { ok: true }
}

// ==========================================
// TECH RESEARCH
// ==========================================

export function isTechAvailable(state: GameState, id: TechId): boolean {
  if (state.run.stage !== 'civilization') return false
  if (state.run.techs[id]) return false
  const def = TECHS[id]
  if (def.excludeSpecies && state.run.species && def.excludeSpecies.includes(state.run.species)) {
    return false
  }
  if (def.excludes?.some((ex) => Boolean(state.run.techs[ex]))) return false
  if (def.requires?.some((req) => !state.run.techs[req])) return false
  return true
}

export function researchTech(state: GameState, id: TechId): ActionResult {
  if (!isTechAvailable(state, id)) return { ok: false, reason: 'locked' }
  const cost = getTechCost(state, id)
  if (!spendCost(state, cost)) return { ok: false, reason: 'cannot_afford' }

  const prevEra = computeDerived(state).era
  state.run.techs[id] = true
  state.run.totalKnowledgeSpent += cost.knowledge ?? 0
  state.run.eraScore += 4

  const def = TECHS[id]
  addLog(state, 'research', {
    zh: `科研突破：【${def.name.zh}】研发完成。`,
    en: `Research complete: ${def.name.en}.`,
  })

  const nextEra = computeDerived(state).era
  if (nextEra !== prevEra) {
    state.run.eraScore += 18
    addLog(state, 'prestige', {
      zh: `【时代跨越】文明正式迈入全新历史纪元！获得 +18 时代辉煌度，可在「领土与奇观」中调整黄金时代着力点。`,
      en: `[New Era!] Your civilization enters a new historical era (+18 Era Score)!`,
    })
  }

  if (id === 'fanaticism') {
    if (state.meta.lastSpecies) {
      const ancestor = SPECIES[state.meta.lastSpecies]
      const inherited = ancestor.heritageTrait
      state.run.inheritedTrait = inherited
      addLog(state, 'prestige', {
        zh: `先祖显圣！你从上一纪元的【${ancestor.name.zh}】血脉中继承了特质【${TRAITS[inherited].name.zh}】。`,
        en: `Ancestral Heritage! Inherited ${TRAITS[inherited].name.en} from your previous ${ancestor.name.en} run.`,
      })
    }
  }

  return { ok: true }
}

// ==========================================
// BUILD & RESEARCH QUEUE
// ==========================================

export function enqueueItem(
  state: GameState,
  kind: 'building' | 'tech',
  targetId: BuildingId | TechId
): ActionResult {
  const derived = computeDerived(state)
  if (state.run.queue.length >= derived.maxQueueLength) {
    return { ok: false, reason: 'queue_full' }
  }
  if (kind === 'tech') {
    if (state.run.queue.some((q) => q.kind === 'tech' && q.targetId === targetId)) {
      return { ok: false, reason: 'duplicate_tech' }
    }
  }
  state.run.queue.push({
    id: `q_${state.nextQueueId++}`,
    kind,
    targetId,
  })
  return { ok: true }
}

export function removeQueueItem(state: GameState, queueId: string): ActionResult {
  state.run.queue = state.run.queue.filter((q) => q.id !== queueId)
  return { ok: true }
}

export function moveQueueItem(
  state: GameState,
  queueId: string,
  direction: -1 | 1
): ActionResult {
  const idx = state.run.queue.findIndex((q) => q.id === queueId)
  if (idx < 0) return { ok: false }
  const next = idx + direction
  if (next < 0 || next >= state.run.queue.length) return { ok: false }
  const [item] = state.run.queue.splice(idx, 1)
  state.run.queue.splice(next, 0, item)
  return { ok: true }
}

export function clearQueue(state: GameState): ActionResult {
  state.run.queue = []
  return { ok: true }
}

export function toggleQueuePaused(state: GameState): ActionResult {
  state.run.queuePaused = !state.run.queuePaused
  return { ok: true }
}

// ==========================================
// JOBS, ARTISANS, SMELTER, TAX & GOV
// ==========================================

export function assignJob(state: GameState, jobId: JobId, delta: number): ActionResult {
  if (jobId === 'unemployed') return { ok: false, reason: 'not_assignable' }
  if (!isJobAvailableForSpecies(jobId, state.run.species)) {
    return { ok: false, reason: 'species_disabled' }
  }
  const derived = computeDerived(state)
  const maxSlots = derived.jobMax[jobId] ?? 0
  const cur = state.run.jobs[jobId] ?? 0

  if (delta > 0) {
    const availIdle = state.run.jobs.unemployed ?? 0
    const room = Math.max(0, maxSlots - cur)
    const move = Math.min(delta, availIdle, room)
    if (move <= 0) return { ok: false, reason: 'no_worker_or_slot' }
    state.run.jobs[jobId] = cur + move
    state.run.jobs.unemployed -= move
    return { ok: true }
  } else if (delta < 0) {
    const move = Math.min(Math.abs(delta), cur)
    if (move <= 0) return { ok: false, reason: 'none_assigned' }
    state.run.jobs[jobId] = cur - move
    state.run.jobs.unemployed += move
    return { ok: true }
  }

  return { ok: false }
}

export function setDefaultJob(state: GameState, jobId: JobId): ActionResult {
  if (!isJobAvailableForSpecies(jobId, state.run.species)) return { ok: false }
  state.run.defaultJob = jobId
  return { ok: true }
}

export function setArtisanWeight(
  state: GameState,
  craftId: CraftResourceId,
  weight: number
): ActionResult {
  state.run.artisanWeights[craftId] = Math.max(0, Math.min(10, Math.round(weight)))
  return { ok: true }
}

export function setTaxRate(state: GameState, rate: number): ActionResult {
  state.run.taxRate = Math.max(0, Math.min(50, Math.round(rate)))
  return { ok: true }
}

export function setGovernment(state: GameState, govId: GovId): ActionResult {
  if (!state.run.techs.governance && govId !== 'tribalism') {
    return { ok: false, reason: 'locked' }
  }
  if (state.run.government === govId) return { ok: false, reason: 'same' }
  if (state.run.govCooldownDays > 0) return { ok: false, reason: 'cooldown' }

  state.run.government = govId
  state.run.govCooldownDays = 10
  const def = GOVERNMENTS[govId]
  addLog(state, 'civic', {
    zh: `政体改革完成，国家正式转制为【${def.name.zh}】。`,
    en: `Government reformed into ${def.name.en}.`,
  })
  return { ok: true }
}

export function setSmelterFuel(state: GameState, fuel: SmelterFuel): ActionResult {
  if (fuel === 'lumber' && state.run.species === 'dryad') {
    return { ok: false, reason: 'species_disabled' }
  }
  if (fuel === 'coal' && !state.run.techs.coal_mining) {
    return { ok: false, reason: 'locked' }
  }
  if (fuel === 'oil' && !state.run.techs.oil_drilling) {
    return { ok: false, reason: 'locked' }
  }
  state.run.smelter.fuel = fuel
  return { ok: true }
}

export function setSmelterIronRatio(state: GameState, ratio: number): ActionResult {
  state.run.smelter.ironRatio = Math.max(0, Math.min(100, Math.round(ratio)))
  return { ok: true }
}

// ==========================================
// CRATES, CONTAINERS, MARKET & TRADE ROUTES
// ==========================================

export function buildCrate(state: GameState): ActionResult {
  if (!state.run.techs.containerization) return { ok: false, reason: 'locked' }
  const cost = getCrateCost(state)
  if (!spendCost(state, cost)) return { ok: false, reason: 'cannot_afford' }
  state.run.cratesOwned += 1
  return { ok: true }
}

export function buildContainer(state: GameState): ActionResult {
  if (!state.run.techs.warehouses) return { ok: false, reason: 'locked' }
  const cost = getContainerCost(state)
  if (!spendCost(state, cost)) return { ok: false, reason: 'cannot_afford' }
  state.run.containersOwned += 1
  return { ok: true }
}

export function allocateCrate(
  state: GameState,
  resId: RawResourceId,
  delta: number
): ActionResult {
  if (!RESOURCES[resId].crateBonus) return { ok: false, reason: 'unsupported' }
  const derived = computeDerived(state)
  const cur = state.run.crateAlloc[resId] ?? 0
  if (delta > 0) {
    const move = Math.min(delta, derived.freeCrates)
    if (move <= 0) return { ok: false, reason: 'no_free_crates' }
    state.run.crateAlloc[resId] = cur + move
    return { ok: true }
  } else {
    const move = Math.min(Math.abs(delta), cur)
    if (move <= 0) return { ok: false }
    state.run.crateAlloc[resId] = cur - move
    return { ok: true }
  }
}

export function allocateContainer(
  state: GameState,
  resId: RawResourceId,
  delta: number
): ActionResult {
  if (!RESOURCES[resId].containerBonus) return { ok: false, reason: 'unsupported' }
  const derived = computeDerived(state)
  const cur = state.run.containerAlloc[resId] ?? 0
  if (delta > 0) {
    const move = Math.min(delta, derived.freeContainers)
    if (move <= 0) return { ok: false, reason: 'no_free_containers' }
    state.run.containerAlloc[resId] = cur + move
    return { ok: true }
  } else {
    const move = Math.min(Math.abs(delta), cur)
    if (move <= 0) return { ok: false }
    state.run.containerAlloc[resId] = cur - move
    return { ok: true }
  }
}

export function marketTrade(
  state: GameState,
  resId: RawResourceId,
  direction: TradeDirection,
  amount: number
): ActionResult {
  if (!state.run.techs.trade) return { ok: false, reason: 'locked' }
  if (hasChallenge(state, 'no_free_trade')) return { ok: false, reason: 'challenge_disabled' }
  const def = RESOURCES[resId]
  if (!def.tradeable || !def.basePrice) return { ok: false, reason: 'not_tradeable' }
  if (!isResourceUnlocked(state, resId)) return { ok: false, reason: 'locked' }

  const derived = computeDerived(state)
  const price = state.run.marketPrices[resId] ?? def.basePrice
  const slippage =
    state.meta.crispr.trade_federation || hasPolicy(state, 'mercantile_guild')
      ? 0.0015
      : 0.003

  if (direction === 'buy') {
    const cap = derived.resources[resId].cap
    const room = Math.max(0, cap - state.run.resources[resId])
    const maxAfford = Math.floor(state.run.resources.money / (price * 1.1))
    const qty = Math.min(amount, Math.floor(room), maxAfford)
    if (qty <= 0) return { ok: false, reason: 'cannot_buy' }
    state.run.resources.money -= qty * price * 1.1
    state.run.resources[resId] = Math.min(cap, state.run.resources[resId] + qty)
    state.run.marketPrices[resId] = Math.min(
      def.basePrice * 2.2,
      price * (1 + qty * slippage)
    )
    return { ok: true }
  } else {
    const qty = Math.min(amount, Math.floor(state.run.resources[resId]))
    if (qty <= 0) return { ok: false, reason: 'cannot_sell' }
    const moneyCap = derived.resources.money.cap
    state.run.resources[resId] -= qty
    state.run.resources.money = Math.min(
      moneyCap,
      state.run.resources.money + qty * price * 0.85
    )
    state.run.marketPrices[resId] = Math.max(
      def.basePrice * 0.45,
      price * Math.max(0.5, 1 - qty * slippage)
    )
    return { ok: true }
  }
}

export function adjustTradeRoute(
  state: GameState,
  resId: RawResourceId,
  direction: TradeDirection,
  delta: number
): ActionResult {
  if (!state.run.techs.trade_routes && computeDerived(state).maxTradeRoutes <= 0) {
    return { ok: false, reason: 'locked' }
  }
  if (!RESOURCES[resId].tradeable) return { ok: false }
  const derived = computeDerived(state)

  let route = state.run.tradeRoutes.find(
    (r) => r.resource === resId && r.direction === direction
  )

  if (delta > 0) {
    const free = Math.max(0, derived.maxTradeRoutes - derived.usedTradeRoutes)
    const add = Math.min(delta, free)
    if (add <= 0) return { ok: false, reason: 'no_routes' }
    if (!route) {
      route = { id: `${direction}_${resId}`, resource: resId, direction, count: 0 }
      state.run.tradeRoutes.push(route)
    }
    route.count += add
    return { ok: true }
  } else {
    if (!route) return { ok: false }
    route.count = Math.max(0, route.count + delta)
    state.run.tradeRoutes = state.run.tradeRoutes.filter((r) => r.count > 0)
    return { ok: true }
  }
}

// ==========================================
// MILITARY & RIVAL NATIONS
// ==========================================

export function setRaidSize(state: GameState, size: number): ActionResult {
  const derived = computeDerived(state)
  state.run.military.raidSize = Math.max(1, Math.min(Math.max(1, derived.maxSoldiers), Math.round(size)))
  return { ok: true }
}

export function getMercenaryCost(state: GameState): number {
  return Math.round(160 * state.run.military.mercCostMultiplier)
}

export function hireMercenary(state: GameState): ActionResult {
  if (!state.run.techs.mercenaries) return { ok: false, reason: 'locked' }
  const derived = computeDerived(state)
  if (state.run.military.soldiers >= derived.maxSoldiers) {
    return { ok: false, reason: 'full' }
  }
  const cost = getMercenaryCost(state)
  if (state.run.resources.money < cost) return { ok: false, reason: 'cannot_afford' }
  state.run.resources.money -= cost
  state.run.military.soldiers += 1
  state.run.military.mercCostMultiplier = Math.min(8, state.run.military.mercCostMultiplier * 1.35)
  return { ok: true }
}

export type AttackMode = 'ambush' | 'raid' | 'siege'

export function computeAttackPreview(
  state: GameState,
  targetId: string,
  mode: AttackMode
): { winChance: number; squadPower: number; targetDefense: number; readySoldiers: number } {
  const derived = computeDerived(state)
  const target = state.run.foreignPowers.find((f) => f.id === targetId)
  const alive = Math.max(0, state.run.military.soldiers - state.run.military.wounded)
  const squad = Math.min(alive, state.run.military.raidSize)
  const perSoldier = alive > 0 ? derived.armyRating / alive : 10
  const squadPower = Math.round(squad * perSoldier)
  const modeMult = mode === 'ambush' ? 0.65 : mode === 'raid' ? 1.0 : 1.45
  const targetDefense = Math.round((target?.military ?? 100) * modeMult)
  const rawChance =
    squadPower <= 0 ? 0 : squadPower / (squadPower + Math.max(10, targetDefense))
  const winChance = squadPower <= 0 ? 0 : Math.max(0.08, Math.min(0.94, rawChance))
  return { winChance, squadPower, targetDefense, readySoldiers: squad }
}

export function launchAttack(
  state: GameState,
  targetId: string,
  mode: AttackMode,
  rng: () => number = Math.random
): ActionResult {
  if (!state.run.techs.diplomacy) return { ok: false, reason: 'locked' }
  const target = state.run.foreignPowers.find((f) => f.id === targetId)
  if (!target || target.annexed) return { ok: false, reason: 'invalid_target' }

  const preview = computeAttackPreview(state, targetId, mode)
  if (preview.readySoldiers <= 0) return { ok: false, reason: 'no_soldiers' }

  state.run.military.hasAttackedThisRun = true
  const won = rng() < preview.winChance
  const riskFactor = mode === 'ambush' ? 0.14 : mode === 'raid' ? 0.25 : 0.4
  const carapaceRed = hasMutation(state, 'armored_carapace') ? 0.65 : 1

  const baseCasualties = Math.floor(
    preview.readySoldiers * riskFactor * carapaceRed * (won ? 0.45 : 1.15) * (0.6 + rng() * 0.8)
  )
  const killed = Math.min(preview.readySoldiers, Math.floor(baseCasualties * (won ? 0.3 : 0.55)))
  const newlyWounded = Math.min(
    preview.readySoldiers - killed,
    Math.max(won ? 0 : 1, baseCasualties - killed)
  )

  state.run.military.soldiers = Math.max(0, state.run.military.soldiers - killed)
  state.run.military.wounded = Math.min(
    state.run.military.soldiers,
    state.run.military.wounded + newlyWounded
  )

  if (won) {
    state.run.military.totalRaidsWon += 1
    awardAchievement(state, 'first_raid')
    if (state.run.military.totalRaidsWon >= 15) {
      awardAchievement(state, 'warmonger')
    }

    const derived = computeDerived(state)
    const lootBoost =
      (hasTrait(state, 'claws') ? 1.15 : 1) *
      (hasPolicy(state, 'conscription_act') ? 1.25 : 1)
    const modeLoot = mode === 'ambush' ? 0.65 : mode === 'raid' ? 1.15 : 1.9
    const tierScale = target.lootTier * modeLoot * lootBoost

    const lootMoney = Math.round((85 + rng() * 60) * tierScale)
    const lootIron = Math.round((28 + rng() * 22) * tierScale)
    const lootCopper = Math.round((24 + rng() * 18) * tierScale)
    const lootSteel = state.run.techs.steel_smelting
      ? Math.round((14 + rng() * 14) * tierScale)
      : 0

    const addCap = (res: RawResourceId, amt: number) => {
      if (amt <= 0 || !isResourceUnlocked(state, res)) return
      state.run.resources[res] = Math.min(
        derived.resources[res].cap,
        state.run.resources[res] + amt
      )
    }

    addCap('money', lootMoney)
    addCap('iron', lootIron)
    addCap('copper', lootCopper)
    if (lootSteel > 0) addCap('steel', lootSteel)

    if (mode === 'siege') {
      target.military = Math.max(0, target.military - Math.round(18 + preview.squadPower * 0.15))
      if (target.military === 0) {
        target.annexed = true
        state.run.eraScore += 30
        addLog(state, 'military', {
          zh: `全面征服！你的军团攻陷了【${target.name.zh}】，时代辉煌度 +30 并缴获大批物资。`,
          en: `Conquest! Your forces overwhelmed ${target.name.en} (+30 Era Score).`,
        })
      }
    }

    const modeZh = mode === 'ambush' ? '突袭' : mode === 'raid' ? '掠夺' : '围攻'
    const steelStr = lootSteel > 0 ? `、${lootSteel} 钢` : ''
    addLog(state, 'military', {
      zh: `对【${target.name.zh}】的${modeZh}凯旋！缴获 ${lootMoney} 资金、${lootIron} 铁、${lootCopper} 铜${steelStr}（阵亡 ${killed}，伤 ${newlyWounded}）。`,
      en: `Victory in ${mode} against ${target.name.en}! Looted ${lootMoney} Funds, ${lootIron} Iron, ${lootCopper} Copper${lootSteel > 0 ? `, ${lootSteel} Steel` : ''} (${killed} KIA, ${newlyWounded} wounded).`,
    })
  } else {
    state.run.military.totalRaidsLost += 1
    addLog(state, 'military', {
      zh: `对【${target.name.zh}】的进攻受挫撤退（阵亡 ${killed}，伤 ${newlyWounded}）。`,
      en: `Attack on ${target.name.en} repelled (${killed} KIA, ${newlyWounded} wounded).`,
    })
  }

  return { ok: true }
}

// ==========================================
// CRISPR, PRESTIGE (MAD / ASCENSION) & RESETS
// ==========================================

export function buyCrispr(state: GameState, id: CrisprId): ActionResult {
  const canOpen = Boolean(state.run.techs.genetics) || state.meta.resets > 0
  if (!canOpen) return { ok: false, reason: 'locked' }
  if (state.meta.crispr[id]) return { ok: false, reason: 'owned' }
  const def = CRISPR_UPGRADES[id]
  if (def.requires?.some((r) => !state.meta.crispr[r])) {
    return { ok: false, reason: 'missing_prereq' }
  }
  if (state.meta.plasmids < def.cost) return { ok: false, reason: 'cannot_afford' }

  state.meta.plasmids -= def.cost
  state.meta.crispr[id] = true

  const ownedCount = Object.values(state.meta.crispr).filter(Boolean).length
  if (ownedCount >= 4) {
    awardAchievement(state, 'crispr_pioneer')
  }

  addLog(state, 'prestige', {
    zh: `基因编辑完成：永久解锁【${def.name.zh}】！`,
    en: `CRISPR upgrade unlocked permanently: ${def.name.en}!`,
  })
  return { ok: true }
}

export function triggerPrestigeReset(
  state: GameState,
  mode: PrestigeMode,
  now = Date.now()
): ActionResult {
  const derived = computeDerived(state)
  if (mode === 'mad' && !derived.canTriggerMad) return { ok: false, reason: 'not_ready' }
  if (mode === 'ascension' && !derived.canTriggerAscension) {
    return { ok: false, reason: 'not_ready' }
  }

  const reward =
    mode === 'ascension'
      ? computeAscensionReward(state)
      : computeMadReward(state)
  const species = state.run.species

  awardAchievement(state, 'mad_first')
  if (mode === 'ascension') {
    awardAchievement(state, 'peaceful_ascension')
  }
  if (species) {
    awardAchievement(state, `mad_${species}` as AchievementId)
    if (!state.meta.discoveredSpecies.includes(species)) {
      state.meta.discoveredSpecies.push(species)
    }
    state.meta.lastSpecies = species
  }
  if (state.meta.discoveredSpecies.length >= 3) {
    awardAchievement(state, 'species_collector_3')
  }
  if (state.meta.discoveredSpecies.length >= 6) {
    awardAchievement(state, 'species_collector_6')
  }
  if (!state.run.military.hasAttackedThisRun) {
    awardAchievement(state, 'pacifist_mad')
  }

  state.meta.plasmids += reward
  state.meta.totalPlasmidsEarned += reward
  state.meta.resets += 1

  const prevSpeciesName = species ? SPECIES[species].name : { zh: '先驱文明', en: 'Ancestors' }
  state.run = createInitialRunState(now, [])

  if (mode === 'ascension') {
    addLog(state, 'prestige', {
      zh: `【生命大一统飞升】${prevSpeciesName.zh}凭借不朽奇观与完备基因图谱超脱轮回，和平收获 +${reward} 质粒！一片全新的未知大陆正在原始海洋中诞生。`,
      en: `[Genesis Ascension] Through immortal Wonders and genetic mastery, the ${prevSpeciesName.en} transcend into a new age: +${reward} Plasmids earned!`,
    })
  } else {
    addLog(state, 'prestige', {
      zh: `【MAD 核威慑重启】刺目的核光吞没了${prevSpeciesName.zh}的都市，但文明的基因记忆跨越灰烬——你收获了 +${reward} 质粒！全新的原始海洋正在苏醒。`,
      en: `[MAD Reset] Blinding nuclear fire consumes the ${prevSpeciesName.en} cities, yet genetic memory endures: +${reward} Plasmids earned!`,
    })
  }

  return { ok: true }
}

export function triggerMadReset(state: GameState, now = Date.now()): ActionResult {
  return triggerPrestigeReset(state, 'mad', now)
}

export function softResetRun(state: GameState, now = Date.now()): ActionResult {
  state.run = createInitialRunState(now, [])
  addLog(state, 'prestige', {
    zh: '已执行本局软重置（所有质粒、CRISPR 升级与成就已完整保留，且已生成全新 5×5 大陆地图）。',
    en: 'Soft reset complete (Plasmids, CRISPR, and Achievements preserved; fresh 5×5 continent generated).',
  })
  return { ok: true }
}

export function hardResetGame(now = Date.now()): GameState {
  return createInitialGameState(now)
}

export function canAffordCost(state: GameState, cost: ResourceCost): boolean {
  const derived = computeDerived(state)
  return evaluateCost(state, derived, cost).affordable
}

export { CHALLENGE_GENES }
