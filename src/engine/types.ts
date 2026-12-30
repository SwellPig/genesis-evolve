export type Lang = 'zh' | 'en'

export interface LocalizedText {
  zh: string
  en: string
}

export type ThemeId = 'obsidian' | 'parchment' | 'phosphor'

export type StageId = 'primordial' | 'civilization'

export type EraId =
  | 'primordial'
  | 'tribal'
  | 'bronze'
  | 'iron'
  | 'medieval'
  | 'renaissance'
  | 'industrial'
  | 'modern'
  | 'atomic'

export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter'

export type WeatherId =
  | 'sunny'
  | 'cloudy'
  | 'rainy'
  | 'windy'
  | 'heatwave'
  | 'blizzard'

export type RawResourceId =
  | 'money'
  | 'food'
  | 'lumber'
  | 'stone'
  | 'copper'
  | 'iron'
  | 'cement'
  | 'coal'
  | 'steel'
  | 'titanium'
  | 'aluminium'
  | 'oil'
  | 'uranium'
  | 'knowledge'
  | 'mutagen'

export type PrimordialResourceId = 'rna' | 'dna'

export type CraftResourceId =
  | 'plywood'
  | 'brick'
  | 'wrought_iron'
  | 'sheet_metal'

export type ResourceId = PrimordialResourceId | RawResourceId | CraftResourceId

export type ResourceCost = Partial<Record<ResourceId, number>>

export type SpeciesId =
  | 'human'
  | 'feline'
  | 'wolfkin'
  | 'ursine'
  | 'dryad'
  | 'mycelian'
  | 'avian'
  | 'salamander'

export type TraitId =
  | 'adaptable'
  | 'creative'
  | 'slow_training'
  | 'carnivore'
  | 'claws'
  | 'heat_lazy'
  | 'pack_hunters'
  | 'nomadic_scouts'
  | 'restless_urban'
  | 'titan_frame'
  | 'hibernation'
  | 'heavy_appetite'
  | 'kindling_kindred'
  | 'photosynthetic'
  | 'detritivore'
  | 'toxic_resilient'
  | 'photophobic'
  | 'hollow_bones'
  | 'clay_crafter'
  | 'windborne'
  | 'forge_breath'
  | 'asbestos_scales'
  | 'cold_blooded'

export type JobId =
  | 'unemployed'
  | 'farmer'
  | 'lumberjack'
  | 'quarry_worker'
  | 'miner'
  | 'coal_miner'
  | 'cement_worker'
  | 'artisan'
  | 'banker'
  | 'entertainer'
  | 'professor'
  | 'scientist'
  | 'priest'

export type BuildingCategory =
  | 'housing'
  | 'food_storage'
  | 'extraction'
  | 'industry'
  | 'science'
  | 'civic'
  | 'power'
  | 'military_trade'
  | 'nuclear'

export type BuildingId =
  | 'basic_housing'
  | 'cottage'
  | 'apartment'
  | 'farm'
  | 'smokehouse'
  | 'compost_heap'
  | 'grain_silo'
  | 'shed'
  | 'storage_yard'
  | 'warehouse'
  | 'bank'
  | 'lumber_yard'
  | 'sawmill'
  | 'rock_quarry'
  | 'mine'
  | 'coal_mine'
  | 'cement_plant'
  | 'metal_refinery'
  | 'oil_derrick'
  | 'uranium_mine'
  | 'foundry'
  | 'smelter'
  | 'factory'
  | 'library'
  | 'university'
  | 'wardenclyffe'
  | 'biolab'
  | 'amphitheatre'
  | 'casino'
  | 'temple'
  | 'windmill'
  | 'coal_power'
  | 'oil_power'
  | 'fission_reactor'
  | 'barracks'
  | 'hospital'
  | 'boot_camp'
  | 'trade_post'
  | 'wharf'
  | 'missile_silo'

export type EvolutionUpgradeId =
  | 'membrane'
  | 'organelles'
  | 'nucleus'
  | 'eukaryotic'
  | 'mitosis'
  | 'branch_phagocytosis'
  | 'branch_photosynthesis'
  | 'branch_saprotrophy'
  | 'multicellular'
  | 'nervous_system'
  | 'lineage_human'
  | 'lineage_feline'
  | 'lineage_wolfkin'
  | 'lineage_ursine'
  | 'lineage_avian'
  | 'lineage_dryad'
  | 'lineage_mycelian'
  | 'lineage_salamander'
  | 'sentience'

export type TechId =
  | 'primitive_tools'
  | 'agriculture'
  | 'housing'
  | 'storage'
  | 'currency'
  | 'theatre'
  | 'mining'
  | 'masonry'
  | 'foundry_tech'
  | 'metallurgy'
  | 'trade'
  | 'diplomacy'
  | 'banking'
  | 'cement_tech'
  | 'universities'
  | 'theology'
  | 'anthropology'
  | 'fanaticism'
  | 'governance'
  | 'trade_routes'
  | 'steel_smelting'
  | 'mercenaries'
  | 'containerization'
  | 'coal_mining'
  | 'industrialization'
  | 'electricity'
  | 'sawmills'
  | 'metal_refining'
  | 'warehouses'
  | 'urbanization'
  | 'medicine'
  | 'military_drills'
  | 'oil_drilling'
  | 'wardenclyffe_tech'
  | 'kroll_process'
  | 'factories'
  | 'broadcasting'
  | 'uranium_mining'
  | 'nuclear_fission'
  | 'genetics'
  | 'rocketry'
  | 'mad_protocol'

export type GovId =
  | 'tribalism'
  | 'autocracy'
  | 'democracy'
  | 'oligarchy'
  | 'theocracy'
  | 'technocracy'

export type CrisprId =
  | 'spatial_reasoning'
  | 'creep_1'
  | 'creep_2'
  | 'creep_3'
  | 'architect_queue'
  | 'artificer'
  | 'hardened_genes'
  | 'unlocked_mastery'
  | 'ancestral_memory'
  | 'rapid_genesis'
  | 'trade_federation'
  | 'efficiency_grid'

export type ChallengeGeneId =
  | 'no_free_trade'
  | 'no_manual_craft'
  | 'no_plasmid_boost'
  | 'junk_gene'

export type AchievementId =
  | 'first_sentience'
  | 'first_steel'
  | 'first_power'
  | 'first_raid'
  | 'population_50'
  | 'population_120'
  | 'millionaire'
  | 'knowledge_50k'
  | 'mad_first'
  | 'mad_human'
  | 'mad_feline'
  | 'mad_wolfkin'
  | 'mad_ursine'
  | 'mad_dryad'
  | 'mad_mycelian'
  | 'mad_avian'
  | 'mad_salamander'
  | 'species_collector_3'
  | 'species_collector_6'
  | 'pacifist_mad'
  | 'warmonger'
  | 'crispr_pioneer'
  | 'frontier_empire'
  | 'wonder_builder'
  | 'apex_mutant'
  | 'peaceful_ascension'

// === NEW ORIGINAL SYSTEMS ===

export type TerrainId =
  | 'capital'
  | 'plains'
  | 'forest'
  | 'hills'
  | 'geothermal'
  | 'gene_spring'
  | 'ruins'
  | 'beast_lair'
  | 'coast'

export type TileStatus = 'fog' | 'revealed' | 'claimed' | 'improved'

export interface FrontierTile {
  x: number
  y: number
  terrain: TerrainId
  status: TileStatus
  beastStrength: number // > 0 on uncleared beast_lair tiles
  ruinExcavated: boolean
}

export type WonderId =
  | 'stonehenge'
  | 'pyramids'
  | 'great_library'
  | 'grand_forge'
  | 'grand_lighthouse'
  | 'crystal_palace'
  | 'global_nexus'
  | 'genesis_monument'

export type DedicationId =
  | 'free_inquiry'
  | 'monumentality'
  | 'pen_brush_voice'
  | 'apex_evolution'

export type PolicyId =
  | 'enlightenment_act'
  | 'conscription_act'
  | 'frontier_charter'
  | 'mercantile_guild'
  | 'overclock_furnace'
  | 'ecological_harmony'
  | 'artisan_guild'
  | 'central_granaries'
  | 'bread_and_circuses'
  | 'eugenics_program'
  | 'total_mobilization'
  | 'wonder_patronage'

export type RelicId =
  | 'totem_primal'
  | 'astrolabe_star'
  | 'codex_lost'
  | 'ember_heart'
  | 'amber_crown'
  | 'seed_vault'
  | 'obsidian_lens'
  | 'helix_tablet'
  | 'titan_anvil'
  | 'chronicle_quill'

export type MutationId =
  | 'feral_senses'
  | 'apex_musculature'
  | 'armored_carapace'
  | 'synaptic_density'
  | 'collective_memory'
  | 'architect_instinct'
  | 'thermal_homeostasis'
  | 'rapid_metabolism'
  | 'symbiotic_flora'
  | 'splice_forge_breath'
  | 'splice_windborne'
  | 'splice_toxic_resilient'

export interface IdeologyState {
  orderLiberty: number // -100 (Order) .. +100 (Liberty)
  harmonyDominion: number // -100 (Harmony) .. +100 (Dominion)
}

export type DilemmaId =
  | 'ancient_obelisk'
  | 'foreign_caravan'
  | 'deep_mine_vein'
  | 'plague_outbreak'
  | 'beast_stampede'
  | 'prophets_vs_scholars'
  | 'alchemist_manuscript'
  | 'geothermal_surge'
  | 'artisan_petition'
  | 'meteor_night'

export type PrestigeMode = 'mad' | 'ascension'

export type LogCategory = 'evolution' | 'research' | 'civic' | 'military' | 'event' | 'prestige'

export interface LogEntry {
  id: number
  timestamp: number
  day: number
  year: number
  category: LogCategory
  text: LocalizedText
}

export type SmelterFuel = 'lumber' | 'coal' | 'oil'

export type TradeDirection = 'buy' | 'sell'

export interface TradeRoute {
  id: string
  resource: RawResourceId
  direction: TradeDirection
  count: number
}

export interface ForeignPower {
  id: string
  name: LocalizedText
  military: number
  maxMilitary: number
  relation: number
  unrest: number
  annexed: boolean
  lootTier: number
}

export interface QueueItem {
  id: string
  kind: 'building' | 'tech'
  targetId: BuildingId | TechId
}

export interface MilitaryState {
  soldiers: number
  wounded: number
  trainingProgress: number
  garrisonAssigned: number
  raidSize: number
  mercCostMultiplier: number
  totalRaidsWon: number
  totalRaidsLost: number
  hasAttackedThisRun: boolean
}

export interface SmelterState {
  fuel: SmelterFuel
  ironRatio: number // 0 to 100 (% allocated to iron boost, remainder to steel smelting)
}

export interface CalendarState {
  day: number // 1..14 within season
  season: SeasonId
  year: number
  dayProgress: number // 0..1
  weather: WeatherId
  weatherDaysLeft: number
}

export interface RunState {
  stage: StageId
  species: SpeciesId | null
  inheritedTrait: TraitId | null
  activeChallenges: ChallengeGeneId[]
  startedAt: number
  runSeconds: number
  calendar: CalendarState

  resources: Record<ResourceId, number>
  evolution: Record<EvolutionUpgradeId, number>
  buildings: Record<BuildingId, number>
  buildingPoweredOff: Partial<Record<BuildingId, number>>
  techs: Partial<Record<TechId, boolean>>

  population: number
  popProgress: number
  starvationSeconds: number
  jobs: Record<JobId, number>
  defaultJob: JobId
  artisanWeights: Record<CraftResourceId, number>

  taxRate: number // 0..50
  government: GovId
  govCooldownDays: number

  cratesOwned: number
  containersOwned: number
  crateAlloc: Partial<Record<RawResourceId, number>>
  containerAlloc: Partial<Record<RawResourceId, number>>

  smelter: SmelterState
  marketPrices: Partial<Record<RawResourceId, number>>
  marketBuyMultiplier: 1 | 10 | 100
  tradeRoutes: TradeRoute[]

  military: MilitaryState
  foreignPowers: ForeignPower[]

  // === New Civilization & Live Evolution Systems ===
  mapSeed: number
  frontier: FrontierTile[]
  wonders: Partial<Record<WonderId, boolean>>
  eraScore: number
  activeDedication: DedicationId | null
  ideology: IdeologyState
  activePolicies: PolicyId[]
  policyCooldownDays: number
  relics: RelicId[]
  mutations: Partial<Record<MutationId, boolean>>
  pendingDilemma: DilemmaId | null
  seenDilemmas: DilemmaId[]
  dilemmaCooldownSeconds: number

  queue: QueueItem[]
  queuePaused: boolean

  totalKnowledgeSpent: number
  madArmed: boolean
  eventCooldownSeconds: number
  activeEventBuff: {
    id: string
    name: LocalizedText
    multiplier: number
    target: 'all' | 'food' | 'science' | 'money'
    secondsLeft: number
  } | null
}

export interface MetaState {
  plasmids: number
  totalPlasmidsEarned: number
  resets: number
  lastSpecies: SpeciesId | null
  discoveredSpecies: SpeciesId[]
  crispr: Partial<Record<CrisprId, boolean>>
  achievements: Partial<Record<AchievementId, number>> // 1..5 where 1 = 0★, 2 = 1★, ..., 5 = 4★
  totalPlaySeconds: number
}

export interface SettingsState {
  lang: Lang
  theme: ThemeId
  largeNumbers: boolean
  paused: boolean
  accelerateEnabled: boolean
  acceleratedTimeSeconds: number
  logFilter: LogCategory | 'all'
}

export interface GameState {
  version: number
  lastTickAt: number
  nextLogId: number
  nextQueueId: number
  run: RunState
  meta: MetaState
  settings: SettingsState
  logs: LogEntry[]
}

export interface BreakdownItem {
  label: LocalizedText
  value: number
  kind: 'base' | 'add' | 'mul' | 'consume'
}

export interface ResourceDerived {
  id: ResourceId
  unlocked: boolean
  disabled: boolean
  cap: number // Infinity for uncapped crafted materials / mutagen
  rate: number // net per second
  grossIncome: number
  grossConsume: number
  breakdown: BreakdownItem[]
  timeToCapSeconds: number | null
  timeToEmptySeconds: number | null
}

export interface PowerDerived {
  generated: number
  consumed: number
  net: number
  poweredCounts: Partial<Record<BuildingId, number>>
  brownoutBuildings: BuildingId[]
}

export interface MoraleDerived {
  current: number
  cap: number
  productionMultiplier: number
  breakdown: BreakdownItem[]
}

export interface CostItemCheck {
  resource: ResourceId
  required: number
  have: number
  cap: number
  missing: number
  exceedsCap: boolean
  etaSeconds: number | null
}

export interface CostCheck {
  affordable: boolean
  blockedByCap: boolean
  maxEtaSeconds: number | null
  items: CostItemCheck[]
}

export interface FrontierSummary {
  claimedCount: number
  improvedCount: number
  exploredCount: number
  totalTiles: number
  popCapBonus: number
  storageMultBonus: number
  foodMultBonus: number
  lumberMultBonus: number
  metalMultBonus: number
  moneyMultBonus: number
  scienceMultBonus: number
  scienceCapBonus: number
  powerBonus: number
  mutagenPerSec: number
  tradeRoutesBonus: number
  armyMultBonus: number
  moraleBonus: number
}

export interface DerivedSnapshot {
  era: EraId
  resources: Record<ResourceId, ResourceDerived>
  popCap: number
  popGrowthPerSec: number
  maxSoldiers: number
  armyRating: number
  power: PowerDerived
  morale: MoraleDerived
  globalMultiplier: number
  plasmidBonus: number
  masteryPercent: number
  faithBonus: number
  costCreepReduction: number
  maxTradeRoutes: number
  usedTradeRoutes: number
  maxQueueLength: number
  maxPolicySlots: number
  freeCrates: number
  freeContainers: number
  jobMax: Record<JobId, number>
  madRewardPreview: number
  ascensionRewardPreview: number
  canTriggerMad: boolean
  canTriggerAscension: boolean
  wonderCount: number
  mutationCount: number
  craftBatchSize: Record<CraftResourceId, number>
  craftRatio: number
  crowdingPenalty: number
  winterFoodNet: number
  frontierUpkeepFood: number
  frontierUpkeepMoney: number
  activeTraits: TraitId[]
  frontier: FrontierSummary
}
