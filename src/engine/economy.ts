import {
  BUILDING_ORDER,
  BUILDINGS,
  remapCostForSpecies,
} from '../data/buildings'
import { EVOLUTION_UPGRADES } from '../data/evolution'
import { CAPITAL_POS, TERRAINS } from '../data/frontier'
import { GOVERNMENTS } from '../data/governments'
import { JOB_ORDER } from '../data/jobs'
import { MUTATIONS } from '../data/mutations'
import { getMaxPolicySlotsForEra } from '../data/policies'
import {
  ALL_RESOURCE_IDS,
  CRAFT_RESOURCE_IDS,
  getCraftRecipeForSpecies,
  isResourceDisabledForSpecies,
  RESOURCES,
} from '../data/resources'
import { TECHS } from '../data/tech'
import { WONDERS } from '../data/wonders'
import {
  getActiveTraits,
  hasChallenge,
  hasMutation,
  hasPolicy,
  hasRelic,
  hasWonder,
} from './state'
import type {
  BreakdownItem,
  BuildingId,
  CostCheck,
  CostItemCheck,
  CraftResourceId,
  DerivedSnapshot,
  EraId,
  EvolutionUpgradeId,
  FrontierSummary,
  FrontierTile,
  GameState,
  JobId,
  MoraleDerived,
  MutationId,
  PowerDerived,
  RawResourceId,
  ResourceCost,
  ResourceDerived,
  ResourceId,
  TechId,
  TraitId,
  WonderId,
} from './types'

export const PLASMID_SOFTCAP = 250
export const MUTATION_DIVERGENCE_BASE = 1.35

export function computePlasmidBonus(state: GameState): number {
  const p = state.meta.plasmids
  if (p <= 0) return 0
  if (p <= PLASMID_SOFTCAP) {
    return (p / PLASMID_SOFTCAP) * 0.5
  }
  return 0.5 + Math.log10(p / PLASMID_SOFTCAP) * 0.45
}

export function computeMasteryPercent(state: GameState): number {
  if (!state.meta.crispr.unlocked_mastery) return 0
  let totalStars = 0
  for (const rank of Object.values(state.meta.achievements)) {
    if (rank && rank > 0) {
      totalStars += rank === 1 ? 0.5 : rank - 1
    }
  }
  return totalStars * 1.25
}

export function computeEra(state: GameState): EraId {
  if (state.run.stage === 'primordial') return 'primordial'
  const t = state.run.techs
  if (t.uranium_mining || t.nuclear_fission || t.genetics || t.mad_protocol || state.run.wonders.genesis_monument) {
    return 'atomic'
  }
  if (t.oil_drilling || t.wardenclyffe_tech || t.factories || t.urbanization) return 'modern'
  if (t.industrialization || t.electricity || t.metal_refining) return 'industrial'
  if (t.steel_smelting || t.trade_routes || t.containerization || state.run.wonders.grand_lighthouse) {
    return 'renaissance'
  }
  if (t.universities || t.theology || t.governance || t.coal_mining || state.run.wonders.grand_forge) {
    return 'medieval'
  }
  if (t.metallurgy || t.diplomacy || t.banking || t.cement_tech) return 'iron'
  if (t.mining || t.foundry_tech || t.trade || t.theatre) return 'bronze'
  return 'tribal'
}

export function computeFrontierSummary(state: GameState): FrontierSummary {
  const tiles = state.run.frontier ?? []
  const outpostAmp = hasWonder(state, 'crystal_palace') ? 1.4 : 1

  let claimedCount = 0
  let improvedCount = 0
  let exploredCount = 0
  let popCapBonus = 0
  let foodMultBonus = 0
  let lumberMultBonus = 0
  let metalMultBonus = 0
  let moneyMultBonus = 0
  let scienceMultBonus = 0
  let scienceCapBonus = 0
  let powerBonus = 0
  let mutagenPerSec = 0
  let tradeRoutesBonus = 0
  let armyMultBonus = 0
  let moraleBonus = 0

  for (const tile of tiles) {
    if (tile.status !== 'fog') exploredCount++
    if (tile.status !== 'claimed' && tile.status !== 'improved') continue

    claimedCount++
    const imp = tile.status === 'improved'
    if (imp) improvedCount++

    switch (tile.terrain) {
      case 'plains':
        popCapBonus += 1 + (imp ? Math.round(2 * outpostAmp) : 0)
        foodMultBonus += 0.08 + (imp ? 0.12 * outpostAmp : 0)
        break
      case 'forest':
        lumberMultBonus += 0.12 + (imp ? 0.16 * outpostAmp : 0)
        if (imp) moraleBonus += Math.round(2 * outpostAmp)
        break
      case 'hills':
        metalMultBonus += 0.1 + (imp ? 0.15 * outpostAmp : 0)
        break
      case 'geothermal':
        powerBonus += 2 + (imp ? Math.round(5 * outpostAmp) : 0)
        metalMultBonus += 0.08 + (imp ? 0.12 * outpostAmp : 0)
        break
      case 'gene_spring':
        mutagenPerSec += 0.25 + (imp ? 0.65 * outpostAmp : 0)
        if (imp) scienceMultBonus += 0.08 * outpostAmp
        break
      case 'ruins':
        scienceMultBonus += 0.08 + (imp ? 0.12 * outpostAmp : 0)
        if (imp) scienceCapBonus += Math.round(850 * outpostAmp)
        break
      case 'beast_lair':
        armyMultBonus += 0.12 + (imp ? 0.14 * outpostAmp : 0)
        mutagenPerSec += 0.2 + (imp ? 0.4 * outpostAmp : 0)
        if (imp) foodMultBonus += 0.08 * outpostAmp
        break
      case 'coast':
        tradeRoutesBonus += 1 + (imp ? 2 : 0)
        moneyMultBonus += 0.1 + (imp ? 0.16 * outpostAmp : 0)
        break
      default:
        break
    }
  }

  const nonCapClaimed = Math.max(0, claimedCount - 1)
  return {
    claimedCount,
    improvedCount,
    exploredCount,
    totalTiles: tiles.length,
    popCapBonus,
    storageMultBonus: nonCapClaimed * 0.03,
    foodMultBonus,
    lumberMultBonus,
    metalMultBonus,
    moneyMultBonus,
    scienceMultBonus,
    scienceCapBonus,
    powerBonus,
    mutagenPerSec,
    tradeRoutesBonus,
    armyMultBonus,
    moraleBonus,
  }
}

export function getCostCreepReduction(state: GameState, activeTraits: TraitId[]): number {
  let red = 0
  if (activeTraits.includes('creative')) red += 0.005
  if (state.meta.crispr.creep_1) red += 0.01
  if (state.meta.crispr.creep_2) red += 0.01
  if (state.meta.crispr.creep_3) red += 0.01
  if (hasWonder(state, 'pyramids')) red += 0.008
  if (state.run.activeDedication === 'monumentality') red += 0.005
  if (hasPolicy(state, 'central_granaries')) red += 0.004
  if (hasRelic(state, 'titan_anvil')) red += 0.004
  if (hasMutation(state, 'armored_carapace')) red += 0.004
  if (hasChallenge(state, 'junk_gene')) red -= 0.01
  return red
}

export function getBuildingCost(
  state: GameState,
  buildingId: BuildingId,
  countOffset = 0
): ResourceCost {
  const def = BUILDINGS[buildingId]
  const activeTraits = getActiveTraits(state)
  const creepRed = getCostCreepReduction(state, activeTraits)
  const effCreep = Math.max(1.06, def.creep - creepRed)
  const count = (state.run.buildings[buildingId] ?? 0) + countOffset
  const scale = Math.pow(effCreep, count)
  const remapped = remapCostForSpecies(def.baseCost, state.run.species)

  const result: ResourceCost = {}
  for (const [k, v] of Object.entries(remapped) as [ResourceId, number][]) {
    if (v > 0) {
      result[k] = Math.max(1, Math.round(v * scale))
    }
  }
  return result
}

export function getEvolutionCost(
  state: GameState,
  upgradeId: EvolutionUpgradeId
): ResourceCost {
  const def = EVOLUTION_UPGRADES[upgradeId]
  const count = state.run.evolution[upgradeId] ?? 0
  const scale = def.repeatable && def.creep ? Math.pow(def.creep, count) : 1
  const out: ResourceCost = {}
  for (const [k, v] of Object.entries(def.baseCost) as [ResourceId, number][]) {
    if (v > 0) {
      out[k] = Math.max(1, Math.round(v * scale))
    }
  }
  return out
}

export function getTechCost(state: GameState, techId: TechId): ResourceCost {
  const def = TECHS[techId]
  return remapCostForSpecies(def.cost, state.run.species)
}

export function getWonderCost(state: GameState, wonderId: WonderId): ResourceCost {
  const def = WONDERS[wonderId]
  const activeTraits = getActiveTraits(state)
  let mult = 1
  if (activeTraits.includes('titan_frame')) mult *= 0.88
  if (state.run.activeDedication === 'monumentality') mult *= 0.9
  if (hasPolicy(state, 'wonder_patronage')) mult *= 0.82
  if (hasRelic(state, 'obsidian_lens')) mult *= 0.9
  if (hasMutation(state, 'architect_instinct')) mult *= 0.85

  const remapped = remapCostForSpecies(def.baseCost, state.run.species)
  const out: ResourceCost = {}
  for (const [k, v] of Object.entries(remapped) as [ResourceId, number][]) {
    if (v > 0) {
      out[k] = Math.max(1, Math.round(v * mult))
    }
  }
  return out
}

export function getMutationDivergenceMultiplier(state: GameState): number {
  const ownedCount = Object.values(state.run.mutations).filter(Boolean).length
  return Math.round(Math.pow(MUTATION_DIVERGENCE_BASE, ownedCount) * 100) / 100
}

export function getMutationCost(state: GameState, id: MutationId): number {
  const ownedCount = Object.values(state.run.mutations).filter(Boolean).length
  const divergenceMult = state.run.mutations[id]
    ? 1
    : Math.pow(MUTATION_DIVERGENCE_BASE, ownedCount)
  let cost = MUTATIONS[id].mutagenCost * divergenceMult
  if (hasPolicy(state, 'eugenics_program')) cost *= 0.82
  if (hasRelic(state, 'helix_tablet')) cost *= 0.8
  return Math.max(10, Math.round(cost))
}

function getFrontierDiscountMult(state: GameState): number {
  const activeTraits = getActiveTraits(state)
  let mult = 1
  if (activeTraits.includes('nomadic_scouts')) mult *= 0.65
  if (hasWonder(state, 'grand_lighthouse')) mult *= 0.65
  if (hasPolicy(state, 'frontier_charter')) mult *= 0.7
  if (hasRelic(state, 'astrolabe_star')) mult *= 0.8
  if (hasMutation(state, 'feral_senses')) mult *= 0.75
  return Math.max(0.25, mult)
}

export function getScoutTileCost(state: GameState, tile: FrontierTile): ResourceCost {
  const explored = state.run.frontier.filter((t) => t.status !== 'fog').length
  const dist = Math.abs(tile.x - CAPITAL_POS.x) + Math.abs(tile.y - CAPITAL_POS.y)
  const mult = getFrontierDiscountMult(state)
  const food = Math.max(16, Math.round((28 + explored * 10 + dist * 14) * mult))
  const stoneOrWood = Math.max(10, Math.round((18 + explored * 7) * mult))
  return remapCostForSpecies({ food, lumber: stoneOrWood }, state.run.species)
}

export function getClaimTileCost(state: GameState, tile: FrontierTile): ResourceCost {
  const claimed = state.run.frontier.filter(
    (t) => t.status === 'claimed' || t.status === 'improved'
  ).length
  const dist = Math.abs(tile.x - CAPITAL_POS.x) + Math.abs(tile.y - CAPITAL_POS.y)
  const mult = getFrontierDiscountMult(state)
  const scale = Math.pow(1.22, Math.max(0, claimed - 1)) * (1 + (dist - 1) * 0.18) * mult

  const base: ResourceCost = {
    food: Math.max(28, Math.round(45 * scale)),
    lumber: Math.max(24, Math.round(38 * scale)),
    stone: Math.max(20, Math.round(32 * scale)),
  }
  if (state.run.techs.currency && claimed >= 2) {
    base.money = Math.max(55, Math.round(80 * scale))
  }
  return remapCostForSpecies(base, state.run.species)
}

export function getOutpostCost(state: GameState, tile: FrontierTile): ResourceCost {
  const def = TERRAINS[tile.terrain]
  return remapCostForSpecies(def.outpostCost, state.run.species)
}

export function getCrateCost(state: GameState): ResourceCost {
  const owned = state.run.cratesOwned
  const scale = Math.pow(1.09, owned)
  const base: ResourceCost =
    state.run.species === 'dryad'
      ? { stone: 150, brick: 4 }
      : { plywood: 5, lumber: 50 }
  const out: ResourceCost = {}
  for (const [k, v] of Object.entries(base) as [ResourceId, number][]) {
    out[k] = Math.max(1, Math.round(v * scale))
  }
  return out
}

export function getContainerCost(state: GameState): ResourceCost {
  const owned = state.run.containersOwned
  const scale = Math.pow(1.1, owned)
  return {
    steel: Math.max(1, Math.round(75 * scale)),
    wrought_iron: Math.max(1, Math.round(5 * scale)),
  }
}

export function getBuildingPowerDraw(state: GameState, id: BuildingId): number {
  const raw = BUILDINGS[id].powerDraw ?? 0
  if (raw <= 0) return 0
  let mult = 1
  if (state.meta.crispr.efficiency_grid) mult *= 0.8
  return Math.round(raw * mult * 10) / 10
}

export function computePowerGrid(state: GameState, frontier: FrontierSummary): PowerDerived {
  const b = state.run.buildings
  const res = state.run.resources
  const weather = state.run.calendar.weather

  let generated = frontier.powerBonus + (hasRelic(state, 'ember_heart') ? 3 : 0)
  const poweredCounts: Partial<Record<BuildingId, number>> = {}
  const brownoutBuildings: BuildingId[] = []

  const windmills = Math.max(0, (b.windmill ?? 0) - (state.run.buildingPoweredOff.windmill ?? 0))
  const windPer = weather === 'windy' ? 3 : 2
  generated += windmills * windPer
  poweredCounts.windmill = windmills

  const coalPlants = Math.max(0, (b.coal_power ?? 0) - (state.run.buildingPoweredOff.coal_power ?? 0))
  const activeCoalPlants = res.coal > 0.05 ? coalPlants : 0
  generated += activeCoalPlants * (BUILDINGS.coal_power.powerGen ?? 6)
  poweredCounts.coal_power = activeCoalPlants
  if (coalPlants > activeCoalPlants) brownoutBuildings.push('coal_power')

  const oilPlants = Math.max(0, (b.oil_power ?? 0) - (state.run.buildingPoweredOff.oil_power ?? 0))
  const activeOilPlants = res.oil > 0.05 ? oilPlants : 0
  generated += activeOilPlants * (BUILDINGS.oil_power.powerGen ?? 9)
  poweredCounts.oil_power = activeOilPlants
  if (oilPlants > activeOilPlants) brownoutBuildings.push('oil_power')

  const fission = Math.max(0, (b.fission_reactor ?? 0) - (state.run.buildingPoweredOff.fission_reactor ?? 0))
  const activeFission = res.uranium > 0.01 ? fission : 0
  generated += activeFission * (BUILDINGS.fission_reactor.powerGen ?? 18)
  poweredCounts.fission_reactor = activeFission
  if (fission > activeFission) brownoutBuildings.push('fission_reactor')

  // Ideology Dominion + Total Mobilization power boost
  let genMult = 1
  if (hasPolicy(state, 'total_mobilization')) genMult += 0.2
  if (state.run.ideology.harmonyDominion > 0) {
    genMult += (state.run.ideology.harmonyDominion / 100) * 0.12
  }
  generated *= genMult

  const consumers = BUILDING_ORDER.filter((id) => (BUILDINGS[id].powerDraw ?? 0) > 0).sort(
    (a, c) => (BUILDINGS[a].powerPriority ?? 5) - (BUILDINGS[c].powerPriority ?? 5)
  )

  let remaining = generated
  let consumed = 0

  for (const id of consumers) {
    const owned = b[id] ?? 0
    const turnedOff = Math.min(owned, state.run.buildingPoweredOff[id] ?? 0)
    const desired = Math.max(0, owned - turnedOff)
    if (desired === 0) {
      poweredCounts[id] = 0
      continue
    }
    const drawEach = getBuildingPowerDraw(state, id)
    const canPower = Math.min(desired, Math.floor((remaining + 1e-9) / drawEach))
    poweredCounts[id] = canPower
    remaining -= canPower * drawEach
    consumed += desired * drawEach
    if (canPower < desired) {
      brownoutBuildings.push(id)
    }
  }

  return {
    generated: Math.round(generated * 10) / 10,
    consumed: Math.round(consumed * 10) / 10,
    net: Math.round((generated - consumed) * 10) / 10,
    poweredCounts,
    brownoutBuildings,
  }
}

export function isResourceUnlocked(state: GameState, resId: ResourceId): boolean {
  if (isResourceDisabledForSpecies(resId, state.run.species)) return false
  if (state.run.stage === 'primordial') {
    return resId === 'rna' || resId === 'dna'
  }
  if (resId === 'rna' || resId === 'dna') return false

  const t = state.run.techs
  const b = state.run.buildings
  const cur = state.run.resources[resId] ?? 0

  switch (resId) {
    case 'food':
    case 'stone':
    case 'knowledge':
    case 'mutagen':
      return true
    case 'lumber':
      return state.run.species !== 'dryad'
    case 'money':
      return Boolean(t.currency) || cur > 0
    case 'copper':
    case 'iron':
      return Boolean(t.mining) || (b.mine ?? 0) > 0 || cur > 0
    case 'cement':
      return state.run.species !== 'avian' && (Boolean(t.cement_tech) || cur > 0)
    case 'coal':
      return Boolean(t.coal_mining) || cur > 0
    case 'steel':
      return Boolean(t.steel_smelting) || cur > 0
    case 'aluminium':
      return Boolean(t.metal_refining) || cur > 0
    case 'titanium':
      return Boolean(t.steel_smelting) || Boolean(t.factories) || cur > 0
    case 'oil':
      return Boolean(t.oil_drilling) || cur > 0
    case 'uranium':
      return Boolean(t.uranium_mining) || cur > 0
    case 'plywood':
      return state.run.species !== 'dryad' && (Boolean(t.foundry_tech) || cur > 0)
    case 'brick':
    case 'wrought_iron':
      return Boolean(t.foundry_tech) || cur > 0
    case 'sheet_metal':
      return Boolean(t.metal_refining) || cur > 0
    default:
      return false
  }
}

export function computeCraftRatio(state: GameState, activeFactories: number): number {
  const foundries = state.run.buildings.foundry ?? 0
  const gov = GOVERNMENTS[state.run.government]
  let mul = 1 + foundries * 0.12 + activeFactories * 0.1 + gov.craftMod
  if (hasPolicy(state, 'artisan_guild')) mul += 0.22
  if (hasWonder(state, 'grand_forge')) mul += 0.25
  if (hasRelic(state, 'obsidian_lens')) mul += 0.18
  if (state.meta.crispr.artificer) mul *= 1.25
  if (state.run.techs.masonry) mul *= 1.15
  return Math.max(1, Math.round(mul * 100) / 100)
}

export function computeCraftBatchSize(
  state: GameState,
  activeTraits: TraitId[],
  craftRatio?: number
): Record<CraftResourceId, number> {
  const baseRatio =
    craftRatio ??
    computeCraftRatio(
      state,
      Math.max(0, (state.run.buildings.factory ?? 0) - (state.run.buildingPoweredOff.factory ?? 0))
    )

  const out = {} as Record<CraftResourceId, number>
  for (const cid of CRAFT_RESOURCE_IDS) {
    let specific = baseRatio
    if (cid === 'brick' && state.run.species === 'avian' && state.run.techs.cement_tech) {
      specific *= 1.35
    }
    if (cid === 'brick' && activeTraits.includes('clay_crafter')) {
      specific *= 1.2
    }
    out[cid] = Math.max(1, Math.round(specific * 100) / 100)
  }
  return out
}

export function computeJobMax(state: GameState): Record<JobId, number> {
  const b = state.run.buildings
  const t = state.run.techs
  const species = state.run.species
  const unlimited = 9999

  return {
    unemployed: unlimited,
    farmer: species === 'feline' || species === 'mycelian' ? 0 : (b.farm ?? 0) * 2 + 2,
    lumberjack: species === 'dryad' ? 0 : unlimited,
    quarry_worker: unlimited,
    miner: (b.mine ?? 0) * 2,
    coal_miner: (b.coal_mine ?? 0) * 2,
    cement_worker: species === 'avian' ? 0 : (b.cement_plant ?? 0) * 2,
    artisan: (b.foundry ?? 0) * 2,
    banker: b.bank ?? 0,
    entertainer: b.amphitheatre ?? 0,
    professor: (b.university ?? 0) * 1 + ((b.library ?? 0) >= 2 ? 1 : 0),
    scientist: t.industrialization ? (b.university ?? 0) * 1 + (b.wardenclyffe ?? 0) * 1 : 0,
    priest: t.theology ? b.temple ?? 0 : 0,
  }
}

export function computeMadReward(state: GameState): number {
  const pop = state.run.population
  const aliveSoldiers = Math.max(0, state.run.military.soldiers - state.run.military.wounded)
  const knowledgeFactor = Math.sqrt(Math.max(0, state.run.totalKnowledgeSpent) / 18)
  const eraFactor = Math.floor(state.run.eraScore / 25)
  const base = Math.floor(pop * 0.9 + aliveSoldiers * 0.8 + knowledgeFactor + eraFactor)
  const challengeMul = 1 + state.run.activeChallenges.length * 0.15
  const firstSpeciesBonus =
    state.run.species && !state.meta.discoveredSpecies.includes(state.run.species) ? 1.15 : 1
  return Math.max(25, Math.floor(base * challengeMul * firstSpeciesBonus))
}

export function computeAscensionReward(state: GameState): number {
  const baseMad = computeMadReward(state)
  const wonderCount = Object.values(state.run.wonders).filter(Boolean).length
  return Math.floor(baseMad * 1.2 + wonderCount * 8)
}

export function computeDerived(state: GameState): DerivedSnapshot {
  const run = state.run
  const b = run.buildings
  const t = run.techs
  const activeTraits = getActiveTraits(state)
  const gov = GOVERNMENTS[run.government]
  const era = computeEra(state)
  const frontier = computeFrontierSummary(state)
  const power = computePowerGrid(state, frontier)

  const wonderCount = Object.values(run.wonders).filter(Boolean).length
  const mutationCount = Object.values(run.mutations).filter(Boolean).length

  // Ideology continuous axes (-1 .. +1)
  const orderAxis = Math.max(0, -run.ideology.orderLiberty / 100)
  const libertyAxis = Math.max(0, run.ideology.orderLiberty / 100)
  const harmonyAxis = Math.max(0, -run.ideology.harmonyDominion / 100)
  const dominionAxis = Math.max(0, run.ideology.harmonyDominion / 100)

  const rawPlasmidBonus = computePlasmidBonus(state)
  const plasmidProdBonus = hasChallenge(state, 'no_plasmid_boost') ? 0 : rawPlasmidBonus
  const masteryPercent = computeMasteryPercent(state)
  const costCreepReduction = getCostCreepReduction(state, activeTraits)

  // Faith bonus
  let rawFaith = (b.temple ?? 0) * 0.025 + (run.jobs.priest ?? 0) * 0.02
  if (hasWonder(state, 'stonehenge')) rawFaith *= 1.25
  const faithBonus = rawFaith * (1 + gov.faithMod)

  // Pop cap & soldiers cap
  const activeApartments = power.poweredCounts.apartment ?? 0
  const basicHousingPer =
    (BUILDINGS.basic_housing.popCap ?? 2) + (hasMutation(state, 'rapid_metabolism') ? 1 : 0)
  let popCap =
    2 +
    (b.basic_housing ?? 0) * basicHousingPer +
    (b.cottage ?? 0) * (BUILDINGS.cottage.popCap ?? 3) +
    activeApartments * (BUILDINGS.apartment.popCap ?? 6) +
    frontier.popCapBonus
  if (run.stage === 'primordial') popCap = 0

  const maxSoldiers = (b.barracks ?? 0) * (BUILDINGS.barracks.soldierCap ?? 3)

  // Army rating
  const aliveSoldiers = Math.max(0, run.military.soldiers - run.military.wounded)
  let armyMult = 1 + gov.armyMod + frontier.armyMultBonus + orderAxis * 0.18
  if (activeTraits.includes('claws')) armyMult += 0.25
  if (activeTraits.includes('pack_hunters')) armyMult += 0.2
  if (t.military_drills) armyMult += 0.2
  if (t.fanaticism && !run.inheritedTrait) armyMult += 0.12
  if (hasPolicy(state, 'conscription_act')) armyMult += 0.35
  if (hasPolicy(state, 'mercantile_guild')) armyMult -= 0.12
  if (run.activeDedication === 'apex_evolution') armyMult += 0.2
  if (hasRelic(state, 'totem_primal')) armyMult += 0.18
  if (hasMutation(state, 'apex_musculature')) armyMult += 0.2
  if (hasMutation(state, 'armored_carapace')) armyMult += 0.3
  armyMult += (b.boot_camp ?? 0) * 0.08
  const armyRating = Math.max(0, Math.round(aliveSoldiers * 10 * Math.max(0.25, armyMult)))

  // Morale & Kittens-style Crowding Penalty
  const moraleBreakdown: BreakdownItem[] = [
    { label: { zh: '基础士气', en: 'Base Morale' }, value: 100, kind: 'base' },
  ]
  let moraleCap =
    110 +
    (b.amphitheatre ?? 0) * 4 +
    (power.poweredCounts.casino ?? 0) * 6 +
    Math.round(libertyAxis * 12)
  if (t.broadcasting) moraleCap += 12
  if (hasWonder(state, 'stonehenge')) moraleCap += 8
  if (hasPolicy(state, 'bread_and_circuses')) moraleCap += 10
  if (hasRelic(state, 'amber_crown')) moraleCap += 10

  let moraleVal = 100

  // Crowding penalty for pop > 4, multiplicatively reduced by Amphitheatres (-15% each)
  const rawCrowding = Math.max(0, run.population - 4) * 3
  const crowdingMitigation = Math.pow(0.85, b.amphitheatre ?? 0)
  const crowdingPenalty =
    run.stage === 'civilization'
      ? Math.round(rawCrowding * crowdingMitigation * 10) / 10
      : 0
  if (crowdingPenalty > 0.05) {
    moraleVal -= crowdingPenalty
    const mitPct = Math.round((1 - crowdingMitigation) * 100)
    moraleBreakdown.push({
      label: {
        zh:
          mitPct > 0
            ? `人口拥挤 (${run.population}人，剧场减免 ${mitPct}%)`
            : `人口拥挤 (${run.population}人，>4人每名 -3%)`,
        en:
          mitPct > 0
            ? `Crowding (${run.population} pop, -${mitPct}% via Theatres)`
            : `Crowding (${run.population} pop, -3% per pop >4)`,
      },
      value: -crowdingPenalty,
      kind: 'add',
    })
  }

  const taxSlope = activeTraits.includes('restless_urban') && run.taxRate > 20 ? 1.4 : 1.15
  const taxDelta = (20 - run.taxRate) * taxSlope
  if (Math.abs(taxDelta) > 0.01) {
    moraleVal += taxDelta
    moraleBreakdown.push({
      label: { zh: `税率 (${run.taxRate}%)`, en: `Tax Rate (${run.taxRate}%)` },
      value: taxDelta,
      kind: 'add',
    })
  }
  const ampMorale = (b.amphitheatre ?? 0) * 2
  if (ampMorale > 0) {
    moraleVal += ampMorale
    moraleBreakdown.push({ label: { zh: '露天剧场', en: 'Amphitheatres' }, value: ampMorale, kind: 'add' })
  }
  const casinoMorale = (power.poweredCounts.casino ?? 0) * 5
  if (casinoMorale > 0) {
    moraleVal += casinoMorale
    moraleBreakdown.push({ label: { zh: '娱乐城', en: 'Casinos' }, value: casinoMorale, kind: 'add' })
  }
  const entertainerEach = run.government === 'democracy' ? 4.2 : 3.0
  const entMorale = (run.jobs.entertainer ?? 0) * entertainerEach
  if (entMorale > 0) {
    moraleVal += entMorale
    moraleBreakdown.push({ label: { zh: '艺人演出', en: 'Entertainers' }, value: entMorale, kind: 'add' })
  }
  if (t.broadcasting) {
    moraleVal += 12
    moraleBreakdown.push({ label: { zh: '大众广播电视', en: 'Broadcasting' }, value: 12, kind: 'add' })
  }
  if (gov.moraleMod !== 0) {
    moraleVal += gov.moraleMod
    moraleBreakdown.push({ label: { zh: `政体：${gov.name.zh}`, en: `Gov: ${gov.name.en}` }, value: gov.moraleMod, kind: 'add' })
  }
  if (hasWonder(state, 'crystal_palace')) {
    moraleVal += 10
    moraleBreakdown.push({ label: { zh: '水晶宫', en: 'Crystal Palace' }, value: 10, kind: 'add' })
  }
  if (run.activeDedication === 'pen_brush_voice') {
    moraleVal += 8
    moraleBreakdown.push({ label: { zh: '启蒙人文着力点', en: 'Pen, Brush & Voice' }, value: 8, kind: 'add' })
  }
  if (frontier.moraleBonus > 0) {
    moraleVal += frontier.moraleBonus
    moraleBreakdown.push({ label: { zh: '领土林地营寨', en: 'Frontier Outposts' }, value: frontier.moraleBonus, kind: 'add' })
  }
  if (hasPolicy(state, 'bread_and_circuses')) {
    moraleVal += 14
    moraleBreakdown.push({ label: { zh: '法令：面包与竞技场', en: 'Bread & Circuses' }, value: 14, kind: 'add' })
  }
  if (hasPolicy(state, 'ecological_harmony')) {
    moraleVal += 6
    moraleBreakdown.push({ label: { zh: '法令：自然共生', en: 'Ecological Harmony' }, value: 6, kind: 'add' })
  }
  if (hasPolicy(state, 'central_granaries')) {
    moraleVal -= 4
    moraleBreakdown.push({ label: { zh: '法令：储备统筹', en: 'Central Reserve' }, value: -4, kind: 'add' })
  }
  if (hasPolicy(state, 'eugenics_program')) {
    moraleVal -= 6
    moraleBreakdown.push({ label: { zh: '法令：定向催化', en: 'Directed Evolution' }, value: -6, kind: 'add' })
  }
  if (hasPolicy(state, 'overclock_furnace')) {
    moraleVal -= 8
    moraleBreakdown.push({ label: { zh: '法令：超频高炉', en: 'Overclocked Furnaces' }, value: -8, kind: 'add' })
  }
  if (hasPolicy(state, 'conscription_act')) {
    moraleVal -= 10
    moraleBreakdown.push({ label: { zh: '法令：战时征发', en: 'Conscription' }, value: -10, kind: 'add' })
  }
  if (hasPolicy(state, 'total_mobilization')) {
    moraleVal -= 12
    moraleBreakdown.push({ label: { zh: '法令：工业总动员', en: 'Total Mobilization' }, value: -12, kind: 'add' })
  }
  if (hasMutation(state, 'symbiotic_flora')) {
    moraleVal += 8
    moraleBreakdown.push({ label: { zh: '突变：共生叶绿体', en: 'Symbiotic Flora' }, value: 8, kind: 'add' })
  }

  const season = run.calendar.season
  const weather = run.calendar.weather
  const immuneFamine = activeTraits.includes('hibernation') && (season === 'winter' || weather === 'blizzard')
  if (run.stage === 'civilization' && run.resources.food <= 0.01 && run.population > 0 && !immuneFamine) {
    moraleVal -= 35
    moraleBreakdown.push({ label: { zh: '饥荒恐慌', en: 'Famine Penalty' }, value: -35, kind: 'add' })
  }
  const clampedMorale = Math.max(25, Math.min(moraleCap, moraleVal))
  const morale: MoraleDerived = {
    current: Math.round(clampedMorale),
    cap: moraleCap,
    productionMultiplier: clampedMorale / 100,
    breakdown: moraleBreakdown,
  }

  // Weather + Trait global modifier
  let weatherTraitMod = 1
  const immuneWeather = hasMutation(state, 'thermal_homeostasis')
  if (immuneWeather) weatherTraitMod *= 1.08
  if (!immuneWeather) {
    if (activeTraits.includes('heat_lazy') && (season === 'summer' || weather === 'heatwave')) {
      weatherTraitMod *= 0.9
    }
    if (activeTraits.includes('photosynthetic') && season === 'winter') {
      weatherTraitMod *= 0.9
    }
    if (activeTraits.includes('photophobic') && weather === 'sunny') {
      weatherTraitMod *= 0.94
    }
    if (activeTraits.includes('cold_blooded') && (season === 'winter' || weather === 'blizzard')) {
      weatherTraitMod *= 0.84
    }
    if (activeTraits.includes('hibernation') && season === 'winter') {
      weatherTraitMod *= 0.88
    }
  }
  if (activeTraits.includes('photosynthetic') && weather === 'sunny') weatherTraitMod *= 1.15
  if (activeTraits.includes('photophobic') && (weather === 'rainy' || weather === 'cloudy')) weatherTraitMod *= 1.12
  if (activeTraits.includes('windborne') && weather === 'windy') weatherTraitMod *= 1.18
  if (activeTraits.includes('asbestos_scales') && weather === 'heatwave') weatherTraitMod *= 1.1

  // Global production multiplier
  let civGlobalBonus = 1
  const nonCapTiles = Math.max(0, frontier.claimedCount - 1)
  if (activeTraits.includes('nomadic_scouts') && nonCapTiles > 0) {
    civGlobalBonus += nonCapTiles * 0.015
  }
  if (hasPolicy(state, 'frontier_charter') && nonCapTiles > 0) {
    civGlobalBonus += nonCapTiles * 0.01
  }
  if (hasPolicy(state, 'wonder_patronage') && wonderCount > 0) {
    civGlobalBonus += wonderCount * 0.05
  }
  if (hasPolicy(state, 'eugenics_program') && mutationCount > 0) {
    civGlobalBonus += mutationCount * 0.025
  }
  if (hasRelic(state, 'chronicle_quill')) {
    civGlobalBonus += 0.08
  }

  let globalMultiplier =
    morale.productionMultiplier *
    (1 + faithBonus) *
    (1 + plasmidProdBonus) *
    (1 + masteryPercent / 100) *
    (1 + gov.prodMod) *
    weatherTraitMod *
    civGlobalBonus

  if (t.fanaticism && !run.inheritedTrait) {
    globalMultiplier *= 1.08
  }
  if (run.activeEventBuff && run.activeEventBuff.target === 'all') {
    globalMultiplier *= run.activeEventBuff.multiplier
  }

  // Trade routes
  const maxTradeRoutes =
    (b.trade_post ?? 0) * 2 +
    (b.wharf ?? 0) * 3 +
    frontier.tradeRoutesBonus +
    (hasWonder(state, 'grand_lighthouse') ? 3 : 0) +
    (hasPolicy(state, 'mercantile_guild') ? 2 : 0) +
    (t.trade_routes && state.meta.crispr.trade_federation ? 3 : 0)
  const usedTradeRoutes = run.tradeRoutes.reduce((acc, r) => acc + r.count, 0)

  // Policy slots
  const maxPolicySlots =
    getMaxPolicySlotsForEra(era) +
    (hasWonder(state, 'great_library') ? 1 : 0) +
    (run.activeDedication === 'pen_brush_voice' ? 1 : 0)

  // Crates & Containers
  const usedCrates = Object.values(run.crateAlloc).reduce((a, v) => a + (v ?? 0), 0)
  const usedContainers = Object.values(run.containerAlloc).reduce((a, v) => a + (v ?? 0), 0)
  const totalCrates = run.cratesOwned + (b.storage_yard ?? 0) * 3
  const totalContainers = run.containersOwned + (b.warehouse ?? 0) * 3
  const freeCrates = Math.max(0, totalCrates - usedCrates)
  const freeContainers = Math.max(0, totalContainers - usedContainers)
  const crateBonusMult = 1 + (b.storage_yard ?? 0) * 0.1
  const containerBonusMult = 1 + (b.warehouse ?? 0) * 0.12

  // Storage cap multiplier
  let storageMult = 1 + frontier.storageMultBonus + orderAxis * 0.14
  if (state.meta.crispr.spatial_reasoning) {
    storageMult *= 1 + rawPlasmidBonus * 1.1
  }
  if (activeTraits.includes('hollow_bones')) storageMult *= 0.9
  if (activeTraits.includes('titan_frame')) storageMult *= 1.3
  if (hasWonder(state, 'pyramids')) storageMult *= 1.18
  if (run.activeDedication === 'monumentality') storageMult *= 1.12
  if (hasPolicy(state, 'central_granaries')) storageMult *= 1.22
  if (hasMutation(state, 'architect_instinct')) storageMult *= 1.22

  // Compute caps
  const caps = {} as Record<ResourceId, number>
  for (const id of ALL_RESOURCE_IDS) {
    const def = RESOURCES[id]
    if (def.group === 'craft' || id === 'mutagen') {
      caps[id] = Infinity
      continue
    }
    if (id === 'rna') {
      caps[id] =
        def.baseCap +
        (run.evolution.membrane ?? 0) * 40 +
        (run.evolution.multicellular ? 60 : 0)
      continue
    }
    if (id === 'dna') {
      caps[id] =
        def.baseCap +
        (run.evolution.membrane ?? 0) * 10 +
        (run.evolution.nucleus ?? 0) * 32 +
        (run.evolution.multicellular ? 60 : 0)
      continue
    }

    let cap = def.baseCap
    for (const bid of BUILDING_ORDER) {
      const bdef = BUILDINGS[bid]
      const count = b[bid] ?? 0
      if (count > 0 && bdef.storage) {
        const add = bdef.storage[id as RawResourceId]
        if (add) cap += add * count
      }
    }
    if (id === 'knowledge') {
      if (hasWonder(state, 'great_library')) cap += 1800
      cap += frontier.scienceCapBonus
    }
    const allocCrates = run.crateAlloc[id as RawResourceId] ?? 0
    const allocConts = run.containerAlloc[id as RawResourceId] ?? 0
    if (allocCrates > 0 && def.crateBonus) {
      cap += allocCrates * def.crateBonus * crateBonusMult
    }
    if (allocConts > 0 && def.containerBonus) {
      cap += allocConts * def.containerBonus * containerBonusMult
    }

    let finalMult = storageMult
    if (id === 'knowledge') {
      if (hasRelic(state, 'codex_lost')) finalMult *= 1.15
      if (hasMutation(state, 'synaptic_density')) finalMult *= 1.2
    }

    caps[id] = Math.round(cap * finalMult)
  }

  // Active powered building counts
  const activeSawmills = power.poweredCounts.sawmill ?? 0
  const activeCementPlants = power.poweredCounts.cement_plant ?? 0
  const activeRefineries = power.poweredCounts.metal_refinery ?? 0
  const activeOilDerricks = power.poweredCounts.oil_derrick ?? 0
  const activeUraniumMines = power.poweredCounts.uranium_mine ?? 0
  const activeFactories = power.poweredCounts.factory ?? 0
  const activeWardenclyffes = power.poweredCounts.wardenclyffe ?? 0
  const activeBiolabs = power.poweredCounts.biolab ?? 0
  const activeCasinos = power.poweredCounts.casino ?? 0
  const activeCoalPower = power.poweredCounts.coal_power ?? 0
  const activeOilPower = power.poweredCounts.oil_power ?? 0
  const activeFission = power.poweredCounts.fission_reactor ?? 0

  // Real-input Artisan crafting pre-pass (deducts real raw inputs; pauses below 5% raw cap safety floor!)
  const craftRatio = computeCraftRatio(state, activeFactories)
  const craftBatchSize = computeCraftBatchSize(state, activeTraits, craftRatio)
  const artisans = run.jobs.artisan ?? 0
  const artisanSpeedMult =
    (hasPolicy(state, 'artisan_guild') ? 1.35 : 1) *
    (hasMutation(state, 'collective_memory') ? 1.3 : 1) *
    (state.meta.crispr.artificer ? 1.25 : 1) *
    globalMultiplier

  let totalArtisanWeight = 0
  for (const cid of CRAFT_RESOURCE_IDS) {
    if (isResourceUnlocked(state, cid)) {
      totalArtisanWeight += Math.max(0, run.artisanWeights[cid] ?? 0)
    }
  }

  const artisanRawConsume: Partial<Record<RawResourceId, number>> = {}
  const artisanCraftOutput = {} as Record<CraftResourceId, number>
  const artisanCraftShare = {} as Record<CraftResourceId, number>
  const artisanPausedByFloor = {} as Record<CraftResourceId, boolean>

  for (const cid of CRAFT_RESOURCE_IDS) {
    artisanCraftOutput[cid] = 0
    artisanCraftShare[cid] = 0
    artisanPausedByFloor[cid] = false

    if (run.stage !== 'civilization' || artisans <= 0 || totalArtisanWeight <= 0 || !isResourceUnlocked(state, cid)) {
      continue
    }
    const share = Math.max(0, run.artisanWeights[cid] ?? 0) / totalArtisanWeight
    artisanCraftShare[cid] = share
    if (share <= 0) continue

    const recipe = getCraftRecipeForSpecies(cid, run.species)
    const entries = Object.entries(recipe) as [RawResourceId, number][]
    let inputsReady = entries.length > 0
    for (const [rawId] of entries) {
      const cap = caps[rawId]
      const floor = Number.isFinite(cap) ? Math.max(5, cap * 0.05) : 5
      if ((run.resources[rawId] ?? 0) <= floor) {
        inputsReady = false
        break
      }
    }

    if (!inputsReady) {
      artisanPausedByFloor[cid] = true
      continue
    }

    const baseBatchesPerArtisan = cid === 'sheet_metal' ? 0.022 : 0.028
    const batchesPerSec = artisans * share * baseBatchesPerArtisan * artisanSpeedMult
    for (const [rawId, reqQty] of entries) {
      artisanRawConsume[rawId] = (artisanRawConsume[rawId] ?? 0) + batchesPerSec * reqQty
    }
    artisanCraftOutput[cid] = batchesPerSec * craftBatchSize[cid]
  }

  // Build resource rates and breakdowns
  const resDerived = {} as Record<ResourceId, ResourceDerived>

  const makeDerived = (
    id: ResourceId,
    grossIncome: number,
    grossConsume: number,
    breakdown: BreakdownItem[]
  ): ResourceDerived => {
    const disabled = isResourceDisabledForSpecies(id, run.species)
    const unlocked = isResourceUnlocked(state, id)
    const cap = caps[id]
    const rate = disabled || !unlocked ? 0 : grossIncome - grossConsume
    const cur = run.resources[id] ?? 0

    let timeToCapSeconds: number | null = null
    if (Number.isFinite(cap) && rate > 0.0001 && cur < cap) {
      timeToCapSeconds = (cap - cur) / rate
    }
    let timeToEmptySeconds: number | null = null
    if (rate < -0.0001 && cur > 0) {
      timeToEmptySeconds = cur / Math.abs(rate)
    }

    return {
      id,
      unlocked,
      disabled,
      cap,
      rate,
      grossIncome,
      grossConsume,
      breakdown,
      timeToCapSeconds,
      timeToEmptySeconds,
    }
  }

  // --- Stage 0: Primordial RNA & DNA ---
  let primMult = 1
  if (run.evolution.eukaryotic) primMult *= 1.25
  if (run.evolution.mitosis) primMult *= 1.3
  if (run.evolution.multicellular) primMult *= 1.25
  if (state.meta.crispr.rapid_genesis) primMult *= 1.8

  const orgCount = run.evolution.organelles ?? 0
  const nucCount = run.evolution.nucleus ?? 0
  const rnaGen = orgCount * 0.85 * primMult
  const nucCanRun = nucCount > 0 && (run.resources.rna > 0.1 || rnaGen > 0.1)
  const rnaConsumeByNuc = nucCanRun ? nucCount * 1.1 * primMult : 0
  const dnaGen = nucCanRun ? nucCount * 0.48 * primMult : 0

  const rnaBd: BreakdownItem[] = []
  if (orgCount > 0) rnaBd.push({ label: { zh: `细胞器 ×${orgCount}`, en: `Organelles ×${orgCount}` }, value: rnaGen, kind: 'base' })
  if (rnaConsumeByNuc > 0) rnaBd.push({ label: { zh: `细胞核转录 ×${nucCount}`, en: `Nucleus ×${nucCount}` }, value: -rnaConsumeByNuc, kind: 'consume' })
  resDerived.rna = makeDerived('rna', rnaGen, rnaConsumeByNuc, rnaBd)

  const dnaBd: BreakdownItem[] = []
  if (dnaGen > 0) dnaBd.push({ label: { zh: `细胞核转录 ×${nucCount}`, en: `Nucleus ×${nucCount}` }, value: dnaGen, kind: 'base' })
  resDerived.dna = makeDerived('dna', dnaGen, 0, dnaBd)

  // --- Stage 1-3: Civilization Resources ---
  const frontierUpkeepFood = run.stage === 'civilization' ? nonCapTiles * 0.2 : 0
  const frontierUpkeepMoney = run.stage === 'civilization' && t.currency ? nonCapTiles * 0.25 : 0

  const tradeEfficiency =
    (1 + (b.wharf ?? 0) * 0.1 + libertyAxis * 0.15) *
    (activeTraits.includes('windborne') ? 1.2 : 1) *
    (hasPolicy(state, 'mercantile_guild') ? 1.2 : 1) *
    (hasRelic(state, 'astrolabe_star') ? 1.2 : 1)

  const tradeIn: Partial<Record<RawResourceId, number>> = {}
  const tradeOut: Partial<Record<RawResourceId, number>> = {}
  let tradeMoneyNet = 0
  for (const route of run.tradeRoutes) {
    if (route.count <= 0) continue
    if (isResourceDisabledForSpecies(route.resource, run.species)) continue
    const rdef = RESOURCES[route.resource]
    const price = run.marketPrices[route.resource] ?? rdef.basePrice ?? 5
    const baseVol = Math.max(0.2, 3.6 / Math.sqrt(price))
    const vol = baseVol * route.count * tradeEfficiency
    if (route.direction === 'buy') {
      tradeIn[route.resource] = (tradeIn[route.resource] ?? 0) + vol
      tradeMoneyNet -= vol * price * 1.1
    } else {
      tradeOut[route.resource] = (tradeOut[route.resource] ?? 0) + vol
      tradeMoneyNet += vol * price * 0.84
    }
  }

  // Toggleable Smelter active check
  const smelterOwned = b.smelter ?? 0
  const smelterOff = Math.min(smelterOwned, run.buildingPoweredOff.smelter ?? 0)
  const activeSmelters = Math.max(0, smelterOwned - smelterOff)
  const fuelFree = activeTraits.includes('forge_breath')
  let smelterFuelType = run.smelter.fuel
  if (run.species === 'dryad' && smelterFuelType === 'lumber') {
    smelterFuelType = 'coal'
  }
  const overclockFuelMult = hasPolicy(state, 'overclock_furnace') ? 1.45 : 1
  let smelterCanRun = activeSmelters > 0
  let smelterFuelDraw = 0
  if (activeSmelters > 0 && !fuelFree) {
    const perUnit = smelterFuelType === 'lumber' ? 1.6 : smelterFuelType === 'coal' ? 0.35 : 0.22
    smelterFuelDraw = activeSmelters * perUnit * overclockFuelMult
    if ((run.resources[smelterFuelType] ?? 0) <= 0.05) {
      smelterCanRun = false
    }
  }
  const ironShare = t.steel_smelting ? run.smelter.ironRatio / 100 : 1
  const steelShare = t.steel_smelting ? 1 - ironShare : 0

  let heavyIndMult =
    (t.industrialization ? 1.15 : 1) *
    (activeTraits.includes('toxic_resilient') ? 1.25 : 1) *
    (1 + orderAxis * 0.12 + dominionAxis * 0.16)
  if (hasWonder(state, 'grand_forge')) heavyIndMult *= 1.25
  if (hasWonder(state, 'crystal_palace')) heavyIndMult *= 1.15
  if (hasWonder(state, 'global_nexus')) heavyIndMult *= 1.15
  if (hasPolicy(state, 'overclock_furnace')) heavyIndMult *= 1.35
  if (hasPolicy(state, 'ecological_harmony')) heavyIndMult *= 0.85
  if (hasPolicy(state, 'total_mobilization')) heavyIndMult *= 1.25

  const extractionMuscleMult = hasMutation(state, 'apex_musculature') ? 1.22 : 1
  const metalRelicMult = hasRelic(state, 'titan_anvil') ? 1.16 : 1
  const titanMineMult = activeTraits.includes('titan_frame') ? 1.25 : 1
  const rawExtractPolicyMult =
    (hasPolicy(state, 'enlightenment_act') ? 0.9 : 1) *
    (hasPolicy(state, 'artisan_guild') ? 0.9 : 1)

  const canSmeltSteel =
    smelterCanRun &&
    steelShare > 0 &&
    run.resources.iron > 0.1 &&
    (fuelFree || run.resources.coal > 0.1)

  const pushGlobalBd = (bd: BreakdownItem[]) => {
    bd.push({
      label: { zh: `士气 (${morale.current}%)`, en: `Morale (${morale.current}%)` },
      value: morale.productionMultiplier,
      kind: 'mul',
    })
    if (faithBonus > 0.001) bd.push({ label: { zh: '神殿信仰', en: 'Faith' }, value: 1 + faithBonus, kind: 'mul' })
    if (civGlobalBonus > 1.005) bd.push({ label: { zh: '领土/法令/奇观/圣物', en: 'Civ & Relics' }, value: civGlobalBonus, kind: 'mul' })
    if (plasmidProdBonus > 0.001) bd.push({ label: { zh: '质粒增幅', en: 'Plasmids' }, value: 1 + plasmidProdBonus, kind: 'mul' })
    if (masteryPercent > 0.01) bd.push({ label: { zh: '成就精通', en: 'Mastery' }, value: 1 + masteryPercent / 100, kind: 'mul' })
    if (Math.abs(weatherTraitMod - 1) > 0.005) {
      bd.push({ label: { zh: '天气与血脉特质', en: 'Weather & Traits' }, value: weatherTraitMod, kind: 'mul' })
    }
  }

  // 1. MONEY
  {
    const bd: BreakdownItem[] = []
    let inc = 0
    let cons = 0
    if (t.currency) {
      let taxMult =
        1 +
        (run.jobs.banker ?? 0) * 0.08 +
        gov.taxMod +
        frontier.moneyMultBonus +
        libertyAxis * 0.1
      if (t.anthropology) taxMult += 0.15
      if (t.fanaticism && state.meta.crispr.ancestral_memory) taxMult += 0.075
      if (activeTraits.includes('restless_urban')) taxMult -= 0.1
      if (hasWonder(state, 'grand_lighthouse')) taxMult += 0.22
      if (run.activeDedication === 'pen_brush_voice') taxMult += 0.15
      if (hasPolicy(state, 'mercantile_guild')) taxMult += 0.25
      if (hasPolicy(state, 'enlightenment_act')) taxMult -= 0.3
      if (hasPolicy(state, 'wonder_patronage')) taxMult -= 0.15
      if (hasPolicy(state, 'central_granaries')) taxMult -= 0.1
      if (hasRelic(state, 'amber_crown')) taxMult += 0.15
      if (run.activeEventBuff?.target === 'money') taxMult *= run.activeEventBuff.multiplier

      const taxBase =
        run.population * (run.taxRate / 20) * 0.35 * Math.max(0.2, taxMult) * globalMultiplier
      if (taxBase > 0) {
        inc += taxBase
        bd.push({ label: { zh: `公民税收 (${run.taxRate}%)`, en: `Taxes (${run.taxRate}%)` }, value: taxBase, kind: 'base' })
      }
      const bankerDirect = (run.jobs.banker ?? 0) * 0.5 * globalMultiplier
      if (bankerDirect > 0) {
        inc += bankerDirect
        bd.push({ label: { zh: '银行金融', en: 'Bankers' }, value: bankerDirect, kind: 'add' })
      }
      const casinoIncome = activeCasinos * 7.5 * globalMultiplier
      if (casinoIncome > 0) {
        inc += casinoIncome
        bd.push({ label: { zh: '娱乐城营收', en: 'Casinos' }, value: casinoIncome, kind: 'add' })
      }
      if (tradeMoneyNet > 0) {
        inc += tradeMoneyNet
        bd.push({ label: { zh: '贸易出口收入', en: 'Trade Exports' }, value: tradeMoneyNet, kind: 'add' })
      } else if (tradeMoneyNet < 0) {
        cons += Math.abs(tradeMoneyNet)
        bd.push({ label: { zh: '贸易进口支出', en: 'Trade Imports' }, value: tradeMoneyNet, kind: 'consume' })
      }
      if (frontierUpkeepMoney > 0) {
        cons += frontierUpkeepMoney
        bd.push({
          label: { zh: `边疆领土维护 (${nonCapTiles}格)`, en: `Frontier Upkeep (${nonCapTiles} tiles)` },
          value: -frontierUpkeepMoney,
          kind: 'consume',
        })
      }
    }
    resDerived.money = makeDerived('money', inc, cons, bd)
  }

  // 2. FOOD (Real Kittens-style Winter -60%, Blizzard -75%, plus projected winterFoodNet!)
  let winterFoodNet = 0
  {
    const bd: BreakdownItem[] = []
    let seasonFoodMult = 1
    if (season === 'spring') seasonFoodMult = 1.35
    else if (season === 'summer') seasonFoodMult = 1.05
    else if (season === 'autumn') seasonFoodMult = 1.15
    else if (season === 'winter') seasonFoodMult = 0.4
    if (weather === 'rainy') seasonFoodMult *= 1.06
    if (weather === 'blizzard') seasonFoodMult *= 0.625 // Winter + Blizzard => 0.40 * 0.625 = 0.25 (-75%)

    let foodTechMult =
      (t.agriculture ? 1.2 : 1) *
      (1 + frontier.foodMultBonus + harmonyAxis * 0.16)
    if (hasPolicy(state, 'ecological_harmony')) foodTechMult *= 1.25
    if (hasRelic(state, 'seed_vault')) foodTechMult *= 1.22
    if (hasMutation(state, 'feral_senses')) foodTechMult *= 1.18
    if (run.activeEventBuff?.target === 'food') foodTechMult *= run.activeEventBuff.multiplier

    let rawFood = 0
    let projectedWinterRawFood = 0
    if (run.species === 'feline') {
      const hunters = run.jobs.unemployed ?? 0
      const smokeBonus = 1 + (b.smokehouse ?? 0) * 0.12
      const huntOut = hunters * 1.4 * smokeBonus * foodTechMult * globalMultiplier
      rawFood += huntOut
      projectedWinterRawFood = huntOut
      if (huntOut > 0) bd.push({ label: { zh: `猎手狩猎 ×${hunters}`, en: `Hunters ×${hunters}` }, value: huntOut, kind: 'base' })
    } else if (run.species === 'mycelian') {
      const heaps = b.compost_heap ?? 0
      const compOut = (0.9 + heaps * 1.65) * foodTechMult * globalMultiplier
      rawFood += compOut
      projectedWinterRawFood = compOut
      bd.push({ label: { zh: `菌丝堆肥池 ×${heaps}`, en: `Compost Heaps ×${heaps}` }, value: compOut, kind: 'base' })
    } else {
      const farmers = run.jobs.farmer ?? 0
      const farms = b.farm ?? 0
      const baseProd = (farmers * 1.25 + farms * 0.35) * foodTechMult * globalMultiplier
      const farmBase = baseProd * seasonFoodMult
      rawFood += farmBase
      projectedWinterRawFood = baseProd * 0.4
      if (farmBase > 0) {
        const sTag = season === 'winter' ? (weather === 'blizzard' ? ' [暴雪-75%]' : ' [严冬-60%]') : ''
        bd.push({
          label: {
            zh: `农业产出 (${farmers}农夫 / ${farms}农田)${sTag}`,
            en: `Farming (${farmers} / ${farms} Farms)${season === 'winter' ? ' [Winter]' : ''}`,
          },
          value: farmBase,
          kind: 'base',
        })
      }
    }

    const tIn = tradeIn.food ?? 0
    const tOut = tradeOut.food ?? 0
    if (tIn > 0) {
      rawFood += tIn
      projectedWinterRawFood += tIn
      bd.push({ label: { zh: '贸易进口', en: 'Trade Import' }, value: tIn, kind: 'add' })
    }

    const computeFoodUpkeepMult = (isWinter: boolean): number => {
      let m = 1
      if (activeTraits.includes('hibernation') && isWinter) {
        m *= 0.5
      } else if (activeTraits.includes('heavy_appetite')) {
        m *= 1.25
      }
      if (hasPolicy(state, 'bread_and_circuses')) m *= 1.22
      if (hasPolicy(state, 'eugenics_program')) m *= 1.1
      if (hasMutation(state, 'symbiotic_flora')) m *= 0.65
      return m
    }

    const isWinterNow = season === 'winter' || weather === 'blizzard'
    const foodUpkeepMult = computeFoodUpkeepMult(isWinterNow)
    const popArmyCons = (run.population * 0.85 + run.military.soldiers * 0.4) * foodUpkeepMult
    const winterPopArmyCons =
      (run.population * 0.85 + run.military.soldiers * 0.4) * computeFoodUpkeepMult(true)

    let cons = popArmyCons
    if (popArmyCons > 0) {
      bd.push({ label: { zh: '公民与军粮消耗', en: 'Pop & Army Upkeep' }, value: -popArmyCons, kind: 'consume' })
    }
    if (frontierUpkeepFood > 0) {
      cons += frontierUpkeepFood
      bd.push({
        label: { zh: `边疆驻防粮耗 (${nonCapTiles}格)`, en: `Frontier Food Upkeep (${nonCapTiles})` },
        value: -frontierUpkeepFood,
        kind: 'consume',
      })
    }
    let spoil = 0
    if (run.species === 'feline' && run.resources.food > 0) {
      const decayReduction = Math.pow(0.75, b.smokehouse ?? 0)
      spoil = run.resources.food * 0.012 * decayReduction
      cons += spoil
      bd.push({ label: { zh: '生肉腐败', en: 'Food Spoilage' }, value: -spoil, kind: 'consume' })
    }
    if (tOut > 0) {
      cons += tOut
      bd.push({ label: { zh: '贸易出口', en: 'Trade Export' }, value: -tOut, kind: 'consume' })
    }
    pushGlobalBd(bd)
    resDerived.food = makeDerived('food', rawFood, cons, bd)
    winterFoodNet =
      run.stage === 'civilization'
        ? Math.round((projectedWinterRawFood - (winterPopArmyCons + frontierUpkeepFood + tOut)) * 100) / 100
        : 0
  }

  // 3. LUMBER
  {
    const bd: BreakdownItem[] = []
    let inc = 0
    let cons = 0
    if (run.species !== 'dryad') {
      const workers = run.jobs.lumberjack ?? 0
      const toolMult =
        (t.primitive_tools ? 1.2 : 1) *
        (1 + frontier.lumberMultBonus) *
        extractionMuscleMult *
        rawExtractPolicyMult
      const yardMult = 1 + (b.lumber_yard ?? 0) * 0.12
      const sawMult = 1 + activeSawmills * 0.18
      inc = workers * 0.55 * toolMult * yardMult * sawMult * globalMultiplier
      if (inc > 0) bd.push({ label: { zh: `伐木工 ×${workers}`, en: `Lumberjacks ×${workers}` }, value: inc, kind: 'base' })
      if (tradeIn.lumber) {
        inc += tradeIn.lumber
        bd.push({ label: { zh: '贸易进口', en: 'Trade Import' }, value: tradeIn.lumber, kind: 'add' })
      }
      if (smelterCanRun && !fuelFree && smelterFuelType === 'lumber') {
        cons += smelterFuelDraw
        bd.push({
          label: { zh: `高炉燃料 (${activeSmelters}座运行)`, en: `Smelter Fuel (${activeSmelters} active)` },
          value: -smelterFuelDraw,
          kind: 'consume',
        })
      }
      if ((artisanRawConsume.lumber ?? 0) > 0) {
        const aL = artisanRawConsume.lumber!
        cons += aL
        bd.push({ label: { zh: '工匠压制胶合板', en: 'Artisans (Plywood)' }, value: -aL, kind: 'consume' })
      }
      if (tradeOut.lumber) {
        cons += tradeOut.lumber
        bd.push({ label: { zh: '贸易出口', en: 'Trade Export' }, value: -tradeOut.lumber, kind: 'consume' })
      }
      pushGlobalBd(bd)
    }
    resDerived.lumber = makeDerived('lumber', inc, cons, bd)
  }

  // 4. STONE (Amber for Dryad, Clay for Avian)
  {
    const bd: BreakdownItem[] = []
    const workers = run.jobs.quarry_worker ?? 0
    const toolMult =
      (t.primitive_tools ? 1.2 : 1) *
      (t.masonry ? 1.18 : 1) *
      (1 + frontier.metalMultBonus * 0.7 + (run.species === 'dryad' ? frontier.lumberMultBonus : 0)) *
      extractionMuscleMult *
      titanMineMult *
      rawExtractPolicyMult
    const quarryMult = 1 + (b.rock_quarry ?? 0) * 0.12
    const dryadBonus = run.species === 'dryad' ? 1.25 : 1
    let inc = workers * 0.48 * toolMult * quarryMult * dryadBonus * globalMultiplier
    if (inc > 0) bd.push({ label: { zh: `采石工 ×${workers}`, en: `Quarry Workers ×${workers}` }, value: inc, kind: 'base' })
    if (tradeIn.stone) {
      inc += tradeIn.stone
      bd.push({ label: { zh: '贸易进口', en: 'Trade Import' }, value: tradeIn.stone, kind: 'add' })
    }

    let cons = 0
    const cemWorkers = run.jobs.cement_worker ?? 0
    if (cemWorkers > 0) {
      const cemStone = cemWorkers * 0.85
      cons += cemStone
      bd.push({ label: { zh: '水泥烧制耗石', en: 'Cement Kilns' }, value: -cemStone, kind: 'consume' })
    }
    if (activeRefineries > 0) {
      const refStone = activeRefineries * 1.4
      cons += refStone
      bd.push({ label: { zh: '铝业精炼耗石', en: 'Refinery Feedstock' }, value: -refStone, kind: 'consume' })
    }
    if ((artisanRawConsume.stone ?? 0) > 0) {
      const aS = artisanRawConsume.stone!
      cons += aS
      bd.push({ label: { zh: '工匠烧制砖块', en: 'Artisans (Bricks)' }, value: -aS, kind: 'consume' })
    }
    if (tradeOut.stone) {
      cons += tradeOut.stone
      bd.push({ label: { zh: '贸易出口', en: 'Trade Export' }, value: -tradeOut.stone, kind: 'consume' })
    }
    pushGlobalBd(bd)
    resDerived.stone = makeDerived('stone', inc, cons, bd)
  }

  // 5. COPPER
  {
    const bd: BreakdownItem[] = []
    const miners = run.jobs.miner ?? 0
    const indMult =
      (t.industrialization ? 1.15 : 1) *
      (1 + frontier.metalMultBonus) *
      extractionMuscleMult *
      titanMineMult *
      metalRelicMult *
      (hasWonder(state, 'grand_forge') ? 1.25 : 1) *
      (hasPolicy(state, 'total_mobilization') ? 1.25 : 1)
    let inc = miners * 0.22 * indMult * globalMultiplier
    if (inc > 0) bd.push({ label: { zh: `矿工 ×${miners}`, en: `Miners ×${miners}` }, value: inc, kind: 'base' })
    if (tradeIn.copper) {
      inc += tradeIn.copper
      bd.push({ label: { zh: '贸易进口', en: 'Trade Import' }, value: tradeIn.copper, kind: 'add' })
    }
    const cons = tradeOut.copper ?? 0
    if (cons > 0) bd.push({ label: { zh: '贸易出口', en: 'Trade Export' }, value: -cons, kind: 'consume' })
    pushGlobalBd(bd)
    resDerived.copper = makeDerived('copper', inc, cons, bd)
  }

  // 6. IRON
  {
    const bd: BreakdownItem[] = []
    const miners = run.jobs.miner ?? 0
    const indMult =
      (t.industrialization ? 1.15 : 1) *
      (1 + frontier.metalMultBonus) *
      extractionMuscleMult *
      titanMineMult *
      metalRelicMult *
      (hasWonder(state, 'grand_forge') ? 1.25 : 1) *
      (hasPolicy(state, 'total_mobilization') ? 1.25 : 1)
    let inc = miners * 0.26 * indMult * globalMultiplier
    if (inc > 0) bd.push({ label: { zh: `矿工 ×${miners}`, en: `Miners ×${miners}` }, value: inc, kind: 'base' })
    if (smelterCanRun && ironShare > 0) {
      const emberBonus = hasRelic(state, 'ember_heart') ? 1.22 : 1
      const smelterIron = activeSmelters * ironShare * 0.42 * heavyIndMult * emberBonus * globalMultiplier
      inc += smelterIron
      bd.push({ label: { zh: `高炉富铁增产 (${activeSmelters}座)`, en: `Smelter Iron (${activeSmelters})` }, value: smelterIron, kind: 'add' })
    }
    if (tradeIn.iron) {
      inc += tradeIn.iron
      bd.push({ label: { zh: '贸易进口', en: 'Trade Import' }, value: tradeIn.iron, kind: 'add' })
    }
    let cons = 0
    if (canSmeltSteel) {
      const ironForSteel = activeSmelters * steelShare * 0.55
      cons += ironForSteel
      bd.push({ label: { zh: '高炉炼钢消耗', en: 'Steel Smelting' }, value: -ironForSteel, kind: 'consume' })
    }
    if ((artisanRawConsume.iron ?? 0) > 0) {
      const aI = artisanRawConsume.iron!
      cons += aI
      bd.push({ label: { zh: '工匠打造锻铁', en: 'Artisans (Wrought Iron)' }, value: -aI, kind: 'consume' })
    }
    if (tradeOut.iron) {
      cons += tradeOut.iron
      bd.push({ label: { zh: '贸易出口', en: 'Trade Export' }, value: -tradeOut.iron, kind: 'consume' })
    }
    pushGlobalBd(bd)
    resDerived.iron = makeDerived('iron', inc, cons, bd)
  }

  // 7. CEMENT
  {
    const bd: BreakdownItem[] = []
    let inc = 0
    let cons = 0
    if (run.species !== 'avian') {
      const cemWorkers = run.jobs.cement_worker ?? 0
      const hasStone = run.resources.stone > 0.1 || resDerived.stone.grossIncome > 0
      if (cemWorkers > 0 && hasStone) {
        const powerBonus = 1 + Math.min(cemWorkers / 2, activeCementPlants) * 0.25
        const toxicBonus = activeTraits.includes('toxic_resilient') ? 1.25 : 1
        inc = cemWorkers * 0.36 * powerBonus * toxicBonus * globalMultiplier
        bd.push({ label: { zh: `水泥工 ×${cemWorkers}`, en: `Cement Workers ×${cemWorkers}` }, value: inc, kind: 'base' })
      }
      if (tradeIn.cement) {
        inc += tradeIn.cement
        bd.push({ label: { zh: '贸易进口', en: 'Trade Import' }, value: tradeIn.cement, kind: 'add' })
      }
      cons = tradeOut.cement ?? 0
      if (cons > 0) bd.push({ label: { zh: '贸易出口', en: 'Trade Export' }, value: -cons, kind: 'consume' })
      pushGlobalBd(bd)
    }
    resDerived.cement = makeDerived('cement', inc, cons, bd)
  }

  // 8. COAL
  {
    const bd: BreakdownItem[] = []
    const coalMiners = run.jobs.coal_miner ?? 0
    const indMult =
      (t.industrialization ? 1.15 : 1) *
      (1 + frontier.metalMultBonus * 0.6) *
      extractionMuscleMult *
      (hasPolicy(state, 'total_mobilization') ? 1.25 : 1)
    let inc = coalMiners * 0.28 * indMult * globalMultiplier
    if (inc > 0) bd.push({ label: { zh: `煤矿工 ×${coalMiners}`, en: `Coal Miners ×${coalMiners}` }, value: inc, kind: 'base' })
    if (tradeIn.coal) {
      inc += tradeIn.coal
      bd.push({ label: { zh: '贸易进口', en: 'Trade Import' }, value: tradeIn.coal, kind: 'add' })
    }
    let cons = 0
    if (smelterCanRun && !fuelFree && smelterFuelType === 'coal') {
      cons += smelterFuelDraw
      bd.push({ label: { zh: `高炉燃料 (${activeSmelters}座)`, en: `Smelter Fuel (${activeSmelters})` }, value: -smelterFuelDraw, kind: 'consume' })
    }
    if (canSmeltSteel && !fuelFree) {
      const steelCoal = activeSmelters * steelShare * 0.28 * overclockFuelMult
      cons += steelCoal
      bd.push({ label: { zh: '炼钢焦炭消耗', en: 'Steel Coking' }, value: -steelCoal, kind: 'consume' })
    }
    if (activeCoalPower > 0) {
      const powerCoal = activeCoalPower * 0.45 * overclockFuelMult
      cons += powerCoal
      bd.push({ label: { zh: `燃煤电厂 ×${activeCoalPower}`, en: `Coal Power ×${activeCoalPower}` }, value: -powerCoal, kind: 'consume' })
    }
    if (tradeOut.coal) {
      cons += tradeOut.coal
      bd.push({ label: { zh: '贸易出口', en: 'Trade Export' }, value: -tradeOut.coal, kind: 'consume' })
    }
    pushGlobalBd(bd)
    resDerived.coal = makeDerived('coal', inc, cons, bd)
  }

  // 9. STEEL
  {
    const bd: BreakdownItem[] = []
    let inc = 0
    if (canSmeltSteel) {
      const forgeBonus = fuelFree ? 1.25 : 1
      const krollBonus = t.kroll_process ? 1.25 : 1
      const emberBonus = hasRelic(state, 'ember_heart') ? 1.22 : 1
      inc =
        activeSmelters *
        steelShare *
        0.22 *
        heavyIndMult *
        forgeBonus *
        krollBonus *
        emberBonus *
        metalRelicMult *
        globalMultiplier
      bd.push({
        label: {
          zh: `高炉炼钢 (${activeSmelters}座 · ${Math.round(steelShare * 100)}%)`,
          en: `Smelter Steel (${activeSmelters} · ${Math.round(steelShare * 100)}%)`,
        },
        value: inc,
        kind: 'base',
      })
    }
    if (tradeIn.steel) {
      inc += tradeIn.steel
      bd.push({ label: { zh: '贸易进口', en: 'Trade Import' }, value: tradeIn.steel, kind: 'add' })
    }
    const cons = tradeOut.steel ?? 0
    if (cons > 0) bd.push({ label: { zh: '贸易出口', en: 'Trade Export' }, value: -cons, kind: 'consume' })
    pushGlobalBd(bd)
    resDerived.steel = makeDerived('steel', inc, cons, bd)
  }

  // 10. ALUMINIUM
  {
    const bd: BreakdownItem[] = []
    let inc = 0
    if (activeRefineries > 0 && run.resources.stone > 0.1) {
      const oc = hasPolicy(state, 'overclock_furnace') ? 1.35 : 1
      inc = activeRefineries * 0.8 * oc * globalMultiplier
      bd.push({ label: { zh: `铝业精炼厂 ×${activeRefineries}`, en: `Refineries ×${activeRefineries}` }, value: inc, kind: 'base' })
    }
    if (tradeIn.aluminium) {
      inc += tradeIn.aluminium
      bd.push({ label: { zh: '贸易进口', en: 'Trade Import' }, value: tradeIn.aluminium, kind: 'add' })
    }
    let cons = 0
    if ((artisanRawConsume.aluminium ?? 0) > 0) {
      const aA = artisanRawConsume.aluminium!
      cons += aA
      bd.push({ label: { zh: '工匠轧制金属板', en: 'Artisans (Sheet Metal)' }, value: -aA, kind: 'consume' })
    }
    if (tradeOut.aluminium) {
      cons += tradeOut.aluminium
      bd.push({ label: { zh: '贸易出口', en: 'Trade Export' }, value: -tradeOut.aluminium, kind: 'consume' })
    }
    pushGlobalBd(bd)
    resDerived.aluminium = makeDerived('aluminium', inc, cons, bd)
  }

  // 11. TITANIUM
  {
    const bd: BreakdownItem[] = []
    let inc = 0
    if (canSmeltSteel) {
      const ratio = t.kroll_process ? 0.35 : 0.12
      const byproduct = resDerived.steel.grossIncome * ratio
      if (byproduct > 0) {
        inc += byproduct
        bd.push({ label: { zh: '炼钢副产钛', en: 'Steel Byproduct' }, value: byproduct, kind: 'base' })
      }
    }
    if (activeFactories > 0) {
      const facOut = activeFactories * 0.55 * heavyIndMult * metalRelicMult * globalMultiplier
      inc += facOut
      bd.push({ label: { zh: `综合制造厂 ×${activeFactories}`, en: `Factories ×${activeFactories}` }, value: facOut, kind: 'add' })
    }
    if (tradeIn.titanium) {
      inc += tradeIn.titanium
      bd.push({ label: { zh: '贸易进口', en: 'Trade Import' }, value: tradeIn.titanium, kind: 'add' })
    }
    const cons = tradeOut.titanium ?? 0
    if (cons > 0) bd.push({ label: { zh: '贸易出口', en: 'Trade Export' }, value: -cons, kind: 'consume' })
    pushGlobalBd(bd)
    resDerived.titanium = makeDerived('titanium', inc, cons, bd)
  }

  // 12. OIL
  {
    const bd: BreakdownItem[] = []
    let inc = 0
    if (activeOilDerricks > 0) {
      inc = activeOilDerricks * 0.55 * globalMultiplier
      bd.push({ label: { zh: `抽油井 ×${activeOilDerricks}`, en: `Oil Derricks ×${activeOilDerricks}` }, value: inc, kind: 'base' })
    }
    if (tradeIn.oil) {
      inc += tradeIn.oil
      bd.push({ label: { zh: '贸易进口', en: 'Trade Import' }, value: tradeIn.oil, kind: 'add' })
    }
    let cons = 0
    if (activeOilPower > 0) {
      const pOil = activeOilPower * 0.35 * overclockFuelMult
      cons += pOil
      bd.push({ label: { zh: `燃油电厂 ×${activeOilPower}`, en: `Oil Power ×${activeOilPower}` }, value: -pOil, kind: 'consume' })
    }
    if (smelterCanRun && !fuelFree && smelterFuelType === 'oil') {
      cons += smelterFuelDraw
      bd.push({ label: { zh: '高炉燃油', en: 'Smelter Oil' }, value: -smelterFuelDraw, kind: 'consume' })
    }
    if (tradeOut.oil) {
      cons += tradeOut.oil
      bd.push({ label: { zh: '贸易出口', en: 'Trade Export' }, value: -tradeOut.oil, kind: 'consume' })
    }
    pushGlobalBd(bd)
    resDerived.oil = makeDerived('oil', inc, cons, bd)
  }

  // 13. URANIUM
  {
    const bd: BreakdownItem[] = []
    let inc = 0
    if (activeUraniumMines > 0) {
      inc = activeUraniumMines * 0.18 * globalMultiplier
      bd.push({ label: { zh: `铀矿勘探站 ×${activeUraniumMines}`, en: `Uranium Mines ×${activeUraniumMines}` }, value: inc, kind: 'base' })
    }
    if (tradeIn.uranium) {
      inc += tradeIn.uranium
      bd.push({ label: { zh: '贸易进口', en: 'Trade Import' }, value: tradeIn.uranium, kind: 'add' })
    }
    let cons = 0
    if (activeFission > 0) {
      const fU = activeFission * 0.12
      cons += fU
      bd.push({ label: { zh: `核裂变反应堆 ×${activeFission}`, en: `Fission Reactors ×${activeFission}` }, value: -fU, kind: 'consume' })
    }
    if (tradeOut.uranium) {
      cons += tradeOut.uranium
      bd.push({ label: { zh: '贸易出口', en: 'Trade Export' }, value: -tradeOut.uranium, kind: 'consume' })
    }
    pushGlobalBd(bd)
    resDerived.uranium = makeDerived('uranium', inc, cons, bd)
  }

  // 14. KNOWLEDGE (Minimal innate drift—requires Libraries & Scholars!)
  {
    const bd: BreakdownItem[] = []
    let sciMult =
      1 +
      gov.scienceMod +
      (b.library ?? 0) * 0.05 +
      (b.university ?? 0) * 0.08 +
      frontier.scienceMultBonus +
      libertyAxis * 0.16
    if (activeTraits.includes('adaptable')) sciMult += 0.12
    if (t.anthropology) sciMult += 0.18
    if (t.fanaticism && state.meta.crispr.ancestral_memory) sciMult += 0.09
    if (hasWonder(state, 'great_library')) sciMult += 0.22
    if (hasWonder(state, 'global_nexus')) sciMult += 0.15
    if (run.activeDedication === 'free_inquiry') sciMult += 0.18
    if (hasPolicy(state, 'frontier_charter')) sciMult -= 0.12
    if (hasPolicy(state, 'total_mobilization')) sciMult -= 0.15
    if (hasRelic(state, 'codex_lost')) sciMult += 0.15
    if (hasMutation(state, 'synaptic_density')) sciMult += 0.22
    if (run.activeEventBuff?.target === 'science') sciMult *= run.activeEventBuff.multiplier

    const scholarBoost = hasMutation(state, 'collective_memory') ? 1.3 : 1
    const nexusBoost = hasWonder(state, 'global_nexus') ? 1.3 : 1

    const baseInsight = 0.02
    const libPass = (b.library ?? 0) * 0.18
    const profOut = (run.jobs.professor ?? 0) * 0.58 * scholarBoost
    const sciOut = (run.jobs.scientist ?? 0) * 1.45 * (1 + activeWardenclyffes * 0.1) * scholarBoost
    const wardenOut = activeWardenclyffes * 3.0 * nexusBoost
    const biolabOut = activeBiolabs * 6.8 * nexusBoost
    const enlightenOut = hasPolicy(state, 'enlightenment_act') ? run.population * 0.16 : 0
    const inquiryOut = run.activeDedication === 'free_inquiry' ? frontier.claimedCount * 0.15 : 0

    const totalRaw =
      baseInsight + libPass + profOut + sciOut + wardenOut + biolabOut + enlightenOut + inquiryOut
    const effSciMult = Math.max(0.25, sciMult)
    const total = totalRaw * effSciMult * globalMultiplier

    bd.push({ label: { zh: '藏书馆与基础思辨', en: 'Libraries & Inquiry' }, value: (baseInsight + libPass) * effSciMult * globalMultiplier, kind: 'base' })
    if (profOut + sciOut > 0) bd.push({ label: { zh: '教授与科学家', en: 'Professors & Scientists' }, value: (profOut + sciOut) * effSciMult * globalMultiplier, kind: 'add' })
    if (enlightenOut > 0) bd.push({ label: { zh: '法令：全民启蒙律', en: 'Enlightenment Act' }, value: enlightenOut * effSciMult * globalMultiplier, kind: 'add' })
    if (inquiryOut > 0) bd.push({ label: { zh: '自由思辨领土学术', en: 'Free Inquiry' }, value: inquiryOut * effSciMult * globalMultiplier, kind: 'add' })
    if (wardenOut > 0) bd.push({ label: { zh: `沃登克里夫塔 ×${activeWardenclyffes}`, en: `Wardenclyffes ×${activeWardenclyffes}` }, value: wardenOut * effSciMult * globalMultiplier, kind: 'add' })
    if (biolabOut > 0) bd.push({ label: { zh: `基因生物实验室 ×${activeBiolabs}`, en: `Bio Labs ×${activeBiolabs}` }, value: biolabOut * effSciMult * globalMultiplier, kind: 'add' })
    pushGlobalBd(bd)
    resDerived.knowledge = makeDerived('knowledge', total, 0, bd)
  }

  // 15. MUTAGEN (Zero free drift! Earned strictly via Frontier, Wonders, Bio Labs, Ruins & Dilemmas)
  {
    const bd: BreakdownItem[] = []
    let mutBase = 0
    if (frontier.mutagenPerSec > 0) mutBase += frontier.mutagenPerSec
    if (hasWonder(state, 'stonehenge')) mutBase += 0.25
    const bioLabMut = activeBiolabs * 0.45
    if (bioLabMut > 0) mutBase += bioLabMut

    let mutMult = 1 + harmonyAxis * 0.16
    if (run.activeDedication === 'apex_evolution') mutMult *= 1.4
    if (hasPolicy(state, 'ecological_harmony')) mutMult *= 1.25
    if (hasPolicy(state, 'eugenics_program')) mutMult *= 1.35
    if (hasRelic(state, 'totem_primal')) mutMult *= 1.2
    if (hasRelic(state, 'helix_tablet')) mutMult *= 1.3

    const total = mutBase * mutMult
    if (frontier.mutagenPerSec > 0) {
      bd.push({ label: { zh: '领土基因泉眼与兽巢', en: 'Frontier Gene Springs & Lairs' }, value: frontier.mutagenPerSec * mutMult, kind: 'base' })
    }
    if (hasWonder(state, 'stonehenge')) {
      bd.push({ label: { zh: '奇观：远古巨石阵', en: 'Stonehenge' }, value: 0.25 * mutMult, kind: 'add' })
    }
    if (bioLabMut > 0) {
      bd.push({ label: { zh: `基因生物实验室 ×${activeBiolabs}`, en: `Bio Labs ×${activeBiolabs}` }, value: bioLabMut * mutMult, kind: 'add' })
    }
    resDerived.mutagen = makeDerived('mutagen', total, 0, bd)
  }

  // 16. CRAFTED MATERIALS (Real-input Artisans + Craft Ratio)
  for (const cid of CRAFT_RESOURCE_IDS) {
    const bd: BreakdownItem[] = []
    const inc = artisanCraftOutput[cid]
    const share = artisanCraftShare[cid]
    if (inc > 0) {
      bd.push({
        label: {
          zh: `工匠实耗打造 (${Math.round(share * 100)}% · 转化 ×${craftBatchSize[cid].toFixed(2)})`,
          en: `Artisans (${Math.round(share * 100)}% · ×${craftBatchSize[cid].toFixed(2)})`,
        },
        value: inc,
        kind: 'base',
      })
      pushGlobalBd(bd)
    } else if (artisanPausedByFloor[cid]) {
      bd.push({
        label: { zh: '原料低于 5% 安全线（自动暂停）', en: 'Paused (<5% raw stock safety floor)' },
        value: 0,
        kind: 'base',
      })
    }
    resDerived[cid] = makeDerived(cid, inc, 0, bd)
  }

  // Pop growth rate
  let popGrowthPerSec = 0
  if (run.stage === 'civilization' && run.population < popCap && run.resources.food > 0.5) {
    let growMult = 1 + (b.hospital ?? 0) * 0.1
    if (run.activeDedication === 'monumentality') growMult *= 1.3
    if (hasRelic(state, 'seed_vault')) growMult *= 1.25
    if (hasMutation(state, 'rapid_metabolism')) growMult *= 1.6
    if (hasPolicy(state, 'conscription_act')) growMult *= 0.75
    popGrowthPerSec = 0.055 * growMult * Math.max(0.4, morale.productionMultiplier)
  }

  const maxQueueLength = state.meta.crispr.architect_queue ? 10 : 3
  const canTriggerMad =
    run.stage === 'civilization' &&
    Boolean(t.mad_protocol) &&
    (b.missile_silo ?? 0) >= 1 &&
    (power.poweredCounts.missile_silo ?? 0) >= 1
  const canTriggerAscension =
    run.stage === 'civilization' && Boolean(run.wonders.genesis_monument)

  const jobMax = computeJobMax(state)
  for (const j of JOB_ORDER) {
    if (jobMax[j] === undefined) jobMax[j] = 0
  }

  return {
    era,
    resources: resDerived,
    popCap,
    popGrowthPerSec,
    maxSoldiers,
    armyRating,
    power,
    morale,
    globalMultiplier,
    plasmidBonus: plasmidProdBonus,
    masteryPercent,
    faithBonus,
    costCreepReduction,
    maxTradeRoutes,
    usedTradeRoutes,
    maxQueueLength,
    maxPolicySlots,
    freeCrates,
    freeContainers,
    jobMax,
    madRewardPreview: computeMadReward(state),
    ascensionRewardPreview: computeAscensionReward(state),
    canTriggerMad,
    canTriggerAscension,
    wonderCount,
    mutationCount,
    craftBatchSize,
    craftRatio,
    crowdingPenalty,
    winterFoodNet,
    frontierUpkeepFood,
    frontierUpkeepMoney,
    activeTraits,
    frontier,
  }
}

export function evaluateCost(
  state: GameState,
  derived: DerivedSnapshot,
  cost: ResourceCost
): CostCheck {
  const items: CostItemCheck[] = []
  let affordable = true
  let blockedByCap = false
  let maxEta: number | null = 0

  for (const [key, req] of Object.entries(cost) as [ResourceId, number][]) {
    if (!req || req <= 0) continue
    const have = state.run.resources[key] ?? 0
    const rDer = derived.resources[key]
    const cap = rDer ? rDer.cap : Infinity
    const missing = Math.max(0, req - have)
    const exceedsCap = Number.isFinite(cap) && req > cap + 1e-6

    let etaSeconds: number | null = 0
    if (missing > 0) {
      affordable = false
      if (exceedsCap) {
        blockedByCap = true
        etaSeconds = null
      } else if (rDer && rDer.rate > 0.0001) {
        etaSeconds = missing / rDer.rate
      } else {
        etaSeconds = null
      }
    }

    if (etaSeconds === null) {
      maxEta = null
    } else if (maxEta !== null && etaSeconds > maxEta) {
      maxEta = etaSeconds
    }

    items.push({
      resource: key,
      required: req,
      have,
      cap,
      missing,
      exceedsCap,
      etaSeconds,
    })
  }

  return {
    affordable,
    blockedByCap,
    maxEtaSeconds: affordable ? 0 : maxEta,
    items,
  }
}
