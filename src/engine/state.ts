import { BUILDING_ORDER } from '../data/buildings'
import { EVOLUTION_ORDER } from '../data/evolution'
import { generateFrontierMap } from '../data/frontier'
import { JOB_ORDER } from '../data/jobs'
import { MUTATIONS } from '../data/mutations'
import { ALL_RESOURCE_IDS, RAW_RESOURCE_IDS, RESOURCES } from '../data/resources'
import { SPECIES } from '../data/species'
import type {
  BuildingId,
  ChallengeGeneId,
  EvolutionUpgradeId,
  ForeignPower,
  GameState,
  JobId,
  LocalizedText,
  LogCategory,
  MetaState,
  MutationId,
  PolicyId,
  RawResourceId,
  RelicId,
  ResourceId,
  RunState,
  SettingsState,
  TraitId,
  WonderId,
} from './types'

export const SAVE_VERSION = 2
export const MAX_LOGS = 140
export const MAX_ACCEL_BANK_SECONDS = 8 * 3600

export function createInitialForeignPowers(): ForeignPower[] {
  return [
    {
      id: 'anvil_city',
      name: { zh: '铁砧城邦', en: 'Anvil Citadel' },
      military: 60,
      maxMilitary: 60,
      relation: 45,
      unrest: 10,
      annexed: false,
      lootTier: 1,
    },
    {
      id: 'emerald_league',
      name: { zh: '翠风同盟', en: 'Emerald League' },
      military: 120,
      maxMilitary: 120,
      relation: 55,
      unrest: 15,
      annexed: false,
      lootTier: 2,
    },
    {
      id: 'silver_guild',
      name: { zh: '银帆商会', en: 'Silver Guild' },
      military: 210,
      maxMilitary: 210,
      relation: 50,
      unrest: 20,
      annexed: false,
      lootTier: 3,
    },
  ]
}

export function createInitialRunState(
  now: number,
  activeChallenges: ChallengeGeneId[] = []
): RunState {
  const resources = Object.fromEntries(
    ALL_RESOURCE_IDS.map((id) => [id, 0])
  ) as Record<ResourceId, number>

  const evolution = Object.fromEntries(
    EVOLUTION_ORDER.map((id) => [id, 0])
  ) as Record<EvolutionUpgradeId, number>

  const buildings = Object.fromEntries(
    BUILDING_ORDER.map((id) => [id, 0])
  ) as Record<BuildingId, number>

  const jobs = Object.fromEntries(
    JOB_ORDER.map((id) => [id, 0])
  ) as Record<JobId, number>

  const marketPrices: Partial<Record<RawResourceId, number>> = {}
  for (const id of RAW_RESOURCE_IDS) {
    const def = RESOURCES[id]
    if (def.tradeable && def.basePrice) {
      marketPrices[id] = def.basePrice
    }
  }

  const mapSeed = (now ^ 0x5f3759df) >>> 0

  return {
    stage: 'primordial',
    species: null,
    inheritedTrait: null,
    activeChallenges: [...activeChallenges],
    startedAt: now,
    runSeconds: 0,
    calendar: {
      day: 1,
      season: 'spring',
      year: 1,
      dayProgress: 0,
      weather: 'sunny',
      weatherDaysLeft: 3,
    },

    resources,
    evolution,
    buildings,
    buildingPoweredOff: {},
    techs: {},

    population: 0,
    popProgress: 0,
    starvationSeconds: 0,
    jobs,
    defaultJob: 'farmer',
    artisanWeights: {
      plywood: 1,
      brick: 1,
      wrought_iron: 1,
      sheet_metal: 0,
    },

    taxRate: 20,
    government: 'tribalism',
    govCooldownDays: 0,

    cratesOwned: 0,
    containersOwned: 0,
    crateAlloc: {},
    containerAlloc: {},

    smelter: {
      fuel: 'lumber',
      ironRatio: 60,
    },
    marketPrices,
    marketBuyMultiplier: 10,
    tradeRoutes: [],

    military: {
      soldiers: 0,
      wounded: 0,
      trainingProgress: 0,
      garrisonAssigned: 0,
      raidSize: 3,
      mercCostMultiplier: 1,
      totalRaidsWon: 0,
      totalRaidsLost: 0,
      hasAttackedThisRun: false,
    },
    foreignPowers: createInitialForeignPowers(),

    mapSeed,
    frontier: generateFrontierMap(mapSeed),
    wonders: {},
    eraScore: 0,
    activeDedication: null,
    ideology: {
      orderLiberty: 0,
      harmonyDominion: 0,
    },
    activePolicies: [],
    policyCooldownDays: 0,
    relics: [],
    mutations: {},
    pendingDilemma: null,
    seenDilemmas: [],
    dilemmaCooldownSeconds: 95,

    queue: [],
    queuePaused: false,

    totalKnowledgeSpent: 0,
    madArmed: false,
    eventCooldownSeconds: 150,
    activeEventBuff: null,
  }
}

export function createInitialMetaState(): MetaState {
  return {
    plasmids: 0,
    totalPlasmidsEarned: 0,
    resets: 0,
    lastSpecies: null,
    discoveredSpecies: [],
    crispr: {},
    achievements: {},
    totalPlaySeconds: 0,
  }
}

export function createInitialSettings(): SettingsState {
  return {
    lang: 'zh',
    theme: 'obsidian',
    largeNumbers: false,
    paused: false,
    accelerateEnabled: false,
    acceleratedTimeSeconds: 0,
    logFilter: 'all',
  }
}

export function createInitialGameState(now = Date.now()): GameState {
  const state: GameState = {
    version: SAVE_VERSION,
    lastTickAt: now,
    nextLogId: 1,
    nextQueueId: 1,
    run: createInitialRunState(now),
    meta: createInitialMetaState(),
    settings: createInitialSettings(),
    logs: [],
  }

  addLog(state, 'evolution', {
    zh: '温暖的原始海洋在年轻行星表面翻涌，第一段自发聚合的 RNA 链在热泉旁诞生。',
    en: 'Warm primordial oceans churn across a young world; the first RNA strands emerge near thermal vents.',
  })

  return state
}

export function addLog(
  state: GameState,
  category: LogCategory,
  text: LocalizedText
): void {
  state.logs.unshift({
    id: state.nextLogId++,
    timestamp: Date.now(),
    day: state.run.calendar.day,
    year: state.run.calendar.year,
    category,
    text,
  })
  if (state.logs.length > MAX_LOGS) {
    state.logs.length = MAX_LOGS
  }
}

export function getActiveTraits(state: GameState): TraitId[] {
  const traits: TraitId[] = []
  if (state.run.species) {
    traits.push(...SPECIES[state.run.species].traits)
  }
  if (state.run.inheritedTrait && !traits.includes(state.run.inheritedTrait)) {
    traits.push(state.run.inheritedTrait)
  }
  // Chimera live mutations dynamically grant their spliced traits!
  for (const [mid, active] of Object.entries(state.run.mutations) as [MutationId, boolean][]) {
    if (!active) continue
    const granted = MUTATIONS[mid]?.grantsTrait
    if (granted && !traits.includes(granted)) {
      traits.push(granted)
    }
  }
  return traits
}

export function hasTrait(state: GameState, trait: TraitId): boolean {
  return getActiveTraits(state).includes(trait)
}

export function hasChallenge(state: GameState, gene: ChallengeGeneId): boolean {
  return state.run.activeChallenges.includes(gene)
}

export function hasPolicy(state: GameState, id: PolicyId): boolean {
  return state.run.activePolicies.includes(id)
}

export function hasWonder(state: GameState, id: WonderId): boolean {
  return Boolean(state.run.wonders[id])
}

export function hasRelic(state: GameState, id: RelicId): boolean {
  return state.run.relics.includes(id)
}

export function hasMutation(state: GameState, id: MutationId): boolean {
  return Boolean(state.run.mutations[id])
}

export function cloneState(state: GameState): GameState {
  return structuredClone(state)
}
