import { BUILDINGS, isBuildingAvailableForSpecies } from '../data/buildings'
import { CHALLENGE_GENES, CRISPR_UPGRADES } from '../data/crispr'
import { EVOLUTION_UPGRADES } from '../data/evolution'
import { GOVERNMENTS } from '../data/governments'
import { isJobAvailableForSpecies } from '../data/jobs'
import {
  getCraftRecipeForSpecies,
  isResourceDisabledForSpecies,
  RESOURCES,
} from '../data/resources'
import { SPECIES, TRAITS } from '../data/species'
import { TECHS } from '../data/tech'
import {
  computeDerived,
  computeMadReward,
  evaluateCost,
  getBuildingCost,
  getContainerCost,
  getCrateCost,
  getEvolutionCost,
  getTechCost,
  isResourceUnlocked,
} from './economy'
import {
  addLog,
  createInitialGameState,
  createInitialRunState,
  hasChallenge,
  hasTrait,
} from './state'
import type {
  AchievementId,
  BuildingId,
  ChallengeGeneId,
  CraftResourceId,
  CrisprId,
  EvolutionUpgradeId,
  GameState,
  GovId,
  JobId,
  RawResourceId,
  ResourceCost,
  ResourceId,
  SmelterFuel,
  SpeciesId,
  TechId,
  TradeDirection,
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

export function awardAchievement(state: GameState, id: AchievementId): boolean {
  const rank = 1 + state.run.activeChallenges.length
  const prev = state.meta.achievements[id] ?? 0
  if (rank > prev) {
    state.meta.achievements[id] = rank
    return true
  }
  return false
}

// ==========================================
// STAGE 0: PRIMORDIAL EVOLUTION ACTIONS
// ==========================================

export function gatherRna(state: GameState): ActionResult {
  if (state.run.stage !== 'primordial') return { ok: false, reason: 'wrong_stage' }
  const derived = computeDerived(state)
  const cap = derived.resources.rna.cap
  const mult = state.meta.crispr.rapid_genesis ? 2 : 1
  const gain = 2 * mult
  state.run.resources.rna = Math.min(cap, state.run.resources.rna + gain)
  return { ok: true }
}

export function transcribeDna(state: GameState): ActionResult {
  if (state.run.stage !== 'primordial') return { ok: false, reason: 'wrong_stage' }
  if (state.run.resources.rna < 2) return { ok: false, reason: 'insufficient_rna' }
  const derived = computeDerived(state)
  const cap = derived.resources.dna.cap
  if (state.run.resources.dna >= cap) return { ok: false, reason: 'dna_full' }
  const mult = state.meta.crispr.rapid_genesis ? 2 : 1
  state.run.resources.rna -= 2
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

  // Clear primordial values and set starter resources
  state.run.resources.rna = 0
  state.run.resources.dna = 0
  state.run.resources.food = 35
  state.run.resources.stone = species === 'dryad' ? 45 : 22
  state.run.resources.lumber = species === 'dryad' ? 0 : 28
  state.run.resources.knowledge = 8

  // Configure species-aware defaults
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
    zh: `【智慧觉醒】${sp.name.zh}点燃了文明之火！初始定居点建立，新的纪元正式启航。`,
    en: `[Sentience] The ${sp.name.en} ignite the spark of civilization! Your first settlement rises.`,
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
  const amount = resId === 'knowledge' ? 1.5 : 3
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
      zh: '战略核导弹发射井竣工！导弹已装填就绪，随时可在顶部或终局面板启动 MAD 声望转生。',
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

  state.run.techs[id] = true
  state.run.totalKnowledgeSpent += cost.knowledge ?? 0

  const def = TECHS[id]
  addLog(state, 'research', {
    zh: `科研突破：【${def.name.zh}】研发完成。`,
    en: `Research complete: ${def.name.en}.`,
  })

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
  const slippage = state.meta.crispr.trade_federation ? 0.0015 : 0.003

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
  if (!state.run.techs.trade_routes) return { ok: false, reason: 'locked' }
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

  // Compute wounded & casualties
  const baseCasualties = Math.floor(
    preview.readySoldiers * riskFactor * (won ? 0.45 : 1.15) * (0.6 + rng() * 0.8)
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
    const clawsMult = hasTrait(state, 'claws') ? 1.15 : 1
    const modeLoot = mode === 'ambush' ? 0.65 : mode === 'raid' ? 1.15 : 1.9
    const tierScale = target.lootTier * modeLoot * clawsMult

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
        addLog(state, 'military', {
          zh: `全面征服！你的军团攻陷了【${target.name.zh}】，缴获大批战略物资。`,
          en: `Conquest! Your forces overwhelmed ${target.name.en} and seized their treasury.`,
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
// CRISPR, PRESTIGE (MAD) & RESETS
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

export function triggerMadReset(state: GameState, now = Date.now()): ActionResult {
  const derived = computeDerived(state)
  if (!derived.canTriggerMad) return { ok: false, reason: 'not_ready' }

  const reward = computeMadReward(state)
  const species = state.run.species

  // Award MAD achievements BEFORE resetting activeChallenges
  awardAchievement(state, 'mad_first')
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

  addLog(state, 'prestige', {
    zh: `【MAD 核威慑重启】刺目的核光吞没了${prevSpeciesName.zh}的都市，但文明的基因记忆跨越灰烬——你收获了 +${reward} 质粒！全新的原始海洋正在苏醒。`,
    en: `[MAD Reset] Blinding nuclear fire consumes the ${prevSpeciesName.en} cities, yet genetic memory endures: +${reward} Plasmids earned! A new primordial ocean awakens.`,
  })

  return { ok: true }
}

export function softResetRun(state: GameState, now = Date.now()): ActionResult {
  state.run = createInitialRunState(now, [])
  addLog(state, 'prestige', {
    zh: '已执行本局软重置（所有质粒、CRISPR 升级与成就已完整保留）。',
    en: 'Soft reset complete (Plasmids, CRISPR upgrades, and Achievements preserved).',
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
