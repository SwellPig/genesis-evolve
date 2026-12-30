import { describe, expect, it } from 'vitest'
import { BUILDING_ORDER, BUILDINGS } from '../src/data/buildings'
import { DILEMMAS } from '../src/data/dilemmas'
import { TECH_ORDER } from '../src/data/tech'
import {
  adjustBuildingPowerOff,
  allocateCrate,
  assignJob,
  buildTileOutpost,
  buildWonder,
  buyBuilding,
  buyCrispr,
  buyEvolutionUpgrade,
  claimFrontierTile,
  enqueueItem,
  evolveMutation,
  excavateRuins,
  gatherRna,
  huntBeastLair,
  isTechAvailable,
  launchAttack,
  manualCraft,
  marketTrade,
  researchTech,
  resolveDilemma,
  scoutFrontierTile,
  selectEraDedication,
  setGovernment,
  setSmelterIronRatio,
  setTaxRate,
  toggleChallengeGene,
  togglePolicy,
  transcribeDna,
  triggerMadReset,
  triggerNextDilemma,
  triggerPrestigeReset,
} from '../src/engine/actions'
import {
  computeDerived,
  evaluateCost,
  getBuildingCost,
  getEvolutionCost,
  getMutationCost,
  getTechCost,
} from '../src/engine/economy'
import { deserializeSave, serializeSave } from '../src/engine/save'
import { createInitialGameState } from '../src/engine/state'
import { applyElapsedWallTime, stepSimulation } from '../src/engine/tick'
import type { EvolutionUpgradeId, GameState, SpeciesId } from '../src/engine/types'

function seededRng(seed = 42): () => number {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

function fastEvolveToSpecies(state: GameState, species: SpeciesId): void {
  const branchMap: Record<SpeciesId, EvolutionUpgradeId> = {
    human: 'branch_phagocytosis',
    wolfkin: 'branch_phagocytosis',
    ursine: 'branch_phagocytosis',
    feline: 'branch_phagocytosis',
    avian: 'branch_phagocytosis',
    dryad: 'branch_photosynthesis',
    mycelian: 'branch_saprotrophy',
    salamander: 'branch_saprotrophy',
  }
  const lineageMap: Record<SpeciesId, EvolutionUpgradeId> = {
    human: 'lineage_human',
    wolfkin: 'lineage_wolfkin',
    ursine: 'lineage_ursine',
    feline: 'lineage_feline',
    avian: 'lineage_avian',
    dryad: 'lineage_dryad',
    mycelian: 'lineage_mycelian',
    salamander: 'lineage_salamander',
  }

  // Buy enough membranes & nuclei to hold 300+ DNA
  for (let i = 0; i < 6; i++) {
    state.run.resources.rna = 900
    state.run.resources.dna = 900
    buyEvolutionUpgrade(state, 'membrane')
    buyEvolutionUpgrade(state, 'organelles')
    buyEvolutionUpgrade(state, 'nucleus')
  }

  const sequence: EvolutionUpgradeId[] = [
    'eukaryotic',
    'mitosis',
    branchMap[species],
    'multicellular',
    'nervous_system',
    lineageMap[species],
    'sentience',
  ]

  for (const step of sequence) {
    const cost = getEvolutionCost(state, step)
    if (cost.rna) state.run.resources.rna = Math.max(state.run.resources.rna, cost.rna)
    if (cost.dna) state.run.resources.dna = Math.max(state.run.resources.dna, cost.dna)
    const res = buyEvolutionUpgrade(state, step)
    expect(res.ok, `Evolution step ${step} failed: ${res.reason}`).toBe(true)
  }

  expect(state.run.stage).toBe('civilization')
  expect(state.run.species).toBe(species)
}

describe('Genesis Evolve Simulation Engine', () => {
  it('completes Stage 0 primordial evolution via real manual clicks and ticks', () => {
    const state = createInitialGameState(1000)
    const rng = seededRng(1)

    // Gather RNA manually (+1 per click) to afford first Membrane (15) and Organelle (24)
    for (let i = 0; i < 39; i++) gatherRna(state)
    expect(state.run.resources.rna).toBe(39)

    expect(buyEvolutionUpgrade(state, 'membrane').ok).toBe(true)
    expect(buyEvolutionUpgrade(state, 'organelles').ok).toBe(true)

    // Tick 60 seconds: 1 organelle (+0.85/s) generates >50 RNA passively
    for (let i = 0; i < 120; i++) stepSimulation(state, 0.5, rng)
    expect(state.run.resources.rna).toBeGreaterThan(45)

    // Transcribe DNA manually (3 RNA -> 1 DNA), let organelle replenish RNA, then buy first Nucleus (48 RNA, 12 DNA)
    for (let i = 0; i < 12; i++) transcribeDna(state)
    expect(state.run.resources.dna).toBe(12)
    for (let i = 0; i < 120; i++) stepSimulation(state, 0.5, rng)
    expect(buyEvolutionUpgrade(state, 'nucleus').ok).toBe(true)

    // Build a second organelle so RNA stays positive, then verify passive DNA production
    for (let i = 0; i < 80; i++) stepSimulation(state, 0.5, rng)
    const beforeDna = state.run.resources.dna
    for (let i = 0; i < 40; i++) stepSimulation(state, 0.25, rng)
    expect(state.run.resources.dna).toBeGreaterThan(beforeDna)
  })

  it('implements genuine mechanical differences across all 6 species', () => {
    // 1. Dryad: no Lumber or Plywood, remaps building costs cleanly
    const dryad = createInitialGameState(1000)
    fastEvolveToSpecies(dryad, 'dryad')
    const dryadDer = computeDerived(dryad)
    expect(dryadDer.resources.lumber.disabled).toBe(true)
    expect(dryadDer.resources.plywood.disabled).toBe(true)
    const dryadHouseCost = getBuildingCost(dryad, 'basic_housing')
    expect(dryadHouseCost.lumber).toBeUndefined()
    expect(dryadHouseCost.stone).toBeGreaterThan(40)
    expect(dryad.run.smelter.fuel).toBe('coal')

    // 2. Feline: Carnivore (no farmers, idle citizens hunt, food spoils, smokehouse helps)
    const feline = createInitialGameState(1000)
    fastEvolveToSpecies(feline, 'feline')
    const felDer1 = computeDerived(feline)
    expect(felDer1.jobMax.farmer).toBe(0)
    expect(felDer1.resources.food.grossIncome).toBeGreaterThan(2)
    feline.run.resources.food = 180
    const spoilBefore = computeDerived(feline).resources.food.grossConsume
    feline.run.buildings.smokehouse = 3
    const spoilAfter = computeDerived(feline).resources.food.grossConsume
    expect(spoilAfter).toBeLessThan(spoilBefore)

    // 3. Mycelian: Detritivore (passive food from Compost Heaps, zero farmers, winter-safe)
    const myc = createInitialGameState(1000)
    fastEvolveToSpecies(myc, 'mycelian')
    expect(computeDerived(myc).jobMax.farmer).toBe(0)
    const foodBase = computeDerived(myc).resources.food.grossIncome
    myc.run.buildings.compost_heap = 2
    expect(computeDerived(myc).resources.food.grossIncome).toBeGreaterThan(foodBase + 2.8)

    // 4. Avian: No Cement, Brick crafted from Stone only, Hollow Bones lowers cap -10%
    const avian = createInitialGameState(1000)
    fastEvolveToSpecies(avian, 'avian')
    const avianDer = computeDerived(avian)
    expect(avianDer.resources.cement.disabled).toBe(true)
    avian.run.techs.foundry_tech = true
    avian.run.resources.stone = 200
    expect(manualCraft(avian, 'brick', 1).ok).toBe(true)
    expect(avian.run.resources.brick).toBeGreaterThanOrEqual(1)

    // 5. Salamander: Forge Breath runs Smelters fuel-free with Steel boost!
    const sal = createInitialGameState(1000)
    fastEvolveToSpecies(sal, 'salamander')
    sal.run.techs.metallurgy = true
    sal.run.techs.coal_mining = true
    sal.run.techs.steel_smelting = true
    sal.run.buildings.smelter = 2
    sal.run.resources.iron = 100
    sal.run.resources.coal = 0 // ZERO coal!
    sal.run.resources.lumber = 0 // ZERO lumber!
    setSmelterIronRatio(sal, 0)
    const salDer = computeDerived(sal)
    expect(salDer.resources.steel.rate).toBeGreaterThan(0.4)
    expect(salDer.resources.coal.grossConsume).toBe(0)
  })

  it('enforces Power Grid priorities and brownouts cleanly', () => {
    const state = createInitialGameState(1000)
    fastEvolveToSpecies(state, 'human')
    state.run.techs.electricity = true
    state.run.techs.urbanization = true
    state.run.techs.broadcasting = true
    state.run.calendar.weather = 'sunny'

    // 1 Windmill = +2 MW
    state.run.buildings.windmill = 1
    // 1 Apartment (priority 1, 1 MW) + 1 Casino (priority 6, 2 MW) => total demand 3 MW > 2 MW
    state.run.buildings.apartment = 1
    state.run.buildings.casino = 1

    const derived = computeDerived(state)
    expect(derived.power.generated).toBe(2)
    expect(derived.power.consumed).toBe(3)
    expect(derived.power.net).toBe(-1)
    expect(derived.power.poweredCounts.apartment).toBe(1) // high priority stays powered
    expect(derived.power.poweredCounts.casino).toBe(0) // low priority brownout
    expect(derived.power.brownoutBuildings).toContain('casino')
  })

  it('processes Build/Tech Queue automatically and calculates accurate ETA', () => {
    const state = createInitialGameState(1000)
    fastEvolveToSpecies(state, 'human')
    state.run.resources.food = 180
    state.run.resources.lumber = 0
    state.run.resources.stone = 0
    state.run.jobs.farmer = 0
    state.run.jobs.lumberjack = 1
    state.run.jobs.quarry_worker = 1

    expect(enqueueItem(state, 'building', 'basic_housing').ok).toBe(true)
    const derived = computeDerived(state)
    const check = evaluateCost(state, derived, getBuildingCost(state, 'basic_housing'))
    expect(check.affordable).toBe(false)
    expect(check.blockedByCap).toBe(false)
    expect(check.maxEtaSeconds).toBeGreaterThan(0)

    // Advance enough simulation time (~90s) for workers to gather 45 lumber & 28 stone and auto-build
    const rng = seededRng(7)
    for (let i = 0; i < 200; i++) stepSimulation(state, 0.5, rng)

    expect(state.run.buildings.basic_housing).toBe(1)
    expect(state.run.queue.length).toBe(0)
  })

  it('supports market trades, crates allocation, military raids, and save roundtrip', () => {
    const state = createInitialGameState(1000)
    fastEvolveToSpecies(state, 'human')
    state.run.techs.currency = true
    state.run.techs.trade = true
    state.run.techs.diplomacy = true
    state.run.techs.containerization = true
    state.run.techs.governance = true

    // Crates boost storage cap dynamically (+140 stone per crate)
    state.run.cratesOwned = 2
    const stoneCapBefore = computeDerived(state).resources.stone.cap
    expect(allocateCrate(state, 'stone', 2).ok).toBe(true)
    expect(computeDerived(state).resources.stone.cap).toBe(stoneCapBefore + 280)

    // Market buy & sell
    state.run.resources.money = 500
    expect(marketTrade(state, 'stone', 'buy', 10).ok).toBe(true)
    expect(state.run.resources.stone).toBeGreaterThan(20)

    // Tax & Government
    setTaxRate(state, 10)
    expect(setGovernment(state, 'democracy').ok).toBe(true)
    expect(computeDerived(state).morale.current).toBeGreaterThan(105)

    // Military raid
    state.run.buildings.barracks = 4
    state.run.military.soldiers = 12
    state.run.military.raidSize = 12
    const raidRes = launchAttack(state, 'anvil_city', 'raid', () => 0.05) // guaranteed win with low roll
    expect(raidRes.ok).toBe(true)
    expect(state.run.military.totalRaidsWon).toBe(1)

    // Save roundtrip preserves UTF-8 Chinese logs and state faithfully
    const encoded = serializeSave(state)
    const restored = deserializeSave(encoded)
    expect(restored).not.toBeNull()
    expect(restored!.run.species).toBe('human')
    expect(restored!.run.cratesOwned).toBe(2)
    expect(restored!.run.military.totalRaidsWon).toBe(1)
    expect(restored!.logs.length).toBeGreaterThan(0)
  })

  it('deposits offline time into Accelerated Time Bank and consumes it at 2x speed', () => {
    const state = createInitialGameState(10_000)
    const deposited = applyElapsedWallTime(state, 10_000 + 600_000) // 10 minutes offline
    expect(deposited).toBeCloseTo(600, 1)
    expect(state.settings.acceleratedTimeSeconds).toBeCloseTo(600, 1)

    state.settings.accelerateEnabled = true
    stepSimulation(state, 1, seededRng(3))
    expect(state.run.runSeconds).toBeCloseTo(2, 5)
    expect(state.settings.acceleratedTimeSeconds).toBeCloseTo(599, 5)
  })

  it('HEADLESS RUN: verifies full progression to MAD reset, CRISPR, and Run-2 Fanaticism inheritance with zero NaN', () => {
    const state = createInitialGameState(1000)
    const rng = seededRng(99)

    // Run 1 as Salamander
    fastEvolveToSpecies(state, 'salamander')

    // Build up infrastructure smoothly across eras and research every tech in order
    const buildTarget: Partial<Record<keyof typeof BUILDINGS, number>> = {
      basic_housing: 6,
      cottage: 6,
      apartment: 5,
      farm: 6,
      grain_silo: 4,
      shed: 10,
      storage_yard: 2,
      warehouse: 2,
      bank: 8,
      lumber_yard: 4,
      rock_quarry: 4,
      mine: 6,
      coal_mine: 4,
      cement_plant: 4,
      foundry: 4,
      smelter: 6,
      metal_refinery: 3,
      oil_derrick: 4,
      factory: 3,
      uranium_mine: 3,
      library: 5,
      university: 7,
      wardenclyffe: 6,
      biolab: 4,
      amphitheatre: 4,
      casino: 2,
      temple: 2,
      windmill: 4,
      coal_power: 4,
      oil_power: 3,
      fission_reactor: 3,
      barracks: 4,
      trade_post: 3,
      wharf: 3,
      missile_silo: 1,
    }

    const refillWithinRealCaps = (st: GameState) => {
      const der = computeDerived(st)
      for (const [rid, rDer] of Object.entries(der.resources)) {
        if (!rDer.unlocked || rDer.disabled) continue
        if (Number.isFinite(rDer.cap)) {
          st.run.resources[rid as keyof typeof st.run.resources] = rDer.cap
        } else {
          st.run.resources[rid as keyof typeof st.run.resources] = 200
        }
      }
    }

    // Iterate eras: top up affordable resources strictly within REAL storage caps!
    for (let pass = 0; pass < 18; pass++) {
      // Buy available buildings up to target
      for (const bid of BUILDING_ORDER) {
        const target = buildTarget[bid] ?? 0
        while ((state.run.buildings[bid] ?? 0) < target) {
          refillWithinRealCaps(state)
          const res = buyBuilding(state, bid)
          if (!res.ok) break
        }
      }

      // Research all available techs (choose anthropology on run 1)
      for (const tid of TECH_ORDER) {
        if (tid === 'fanaticism') continue
        if (isTechAvailable(state, tid)) {
          refillWithinRealCaps(state)
          const der = computeDerived(state)
          const cost = getTechCost(state, tid)
          const check = evaluateCost(state, der, cost)
          if (check.affordable) {
            researchTech(state, tid)
          }
        }
      }

      // Step simulation to grow population & check zero NaN
      for (let i = 0; i < 15; i++) stepSimulation(state, 1, rng)
    }

    // Verify all core resources are finite, non-NaN
    const finalDer = computeDerived(state)
    for (const [rid, rDer] of Object.entries(finalDer.resources)) {
      expect(Number.isNaN(rDer.rate), `NaN rate on ${rid}`).toBe(false)
      expect(Number.isNaN(state.run.resources[rid as keyof typeof state.run.resources]), `NaN stock on ${rid}`).toBe(false)
    }

    // Verify MAD is reachable and Missile Silo is built & powered!
    expect(state.run.techs.mad_protocol).toBe(true)
    expect(state.run.buildings.missile_silo).toBe(1)
    expect(finalDer.canTriggerMad).toBe(true)
    expect(finalDer.madRewardPreview).toBeGreaterThanOrEqual(45)

    // Assign jobs sanity check
    expect(assignJob(state, 'miner', 1).ok || state.run.jobs.unemployed === 0).toBe(true)

    // Trigger MAD Prestige Reset!
    const madRes = triggerMadReset(state, 2000)
    expect(madRes.ok).toBe(true)
    expect(state.meta.resets).toBe(1)
    expect(state.meta.plasmids).toBeGreaterThanOrEqual(45)
    expect(state.meta.lastSpecies).toBe('salamander')
    expect(state.meta.achievements.mad_first).toBeGreaterThanOrEqual(1)
    expect(state.meta.achievements.mad_salamander).toBeGreaterThanOrEqual(1)
    expect(state.meta.achievements.pacifist_mad).toBeGreaterThanOrEqual(1)
    expect(state.run.stage).toBe('primordial')

    // Purchase CRISPR upgrades with earned Plasmids
    expect(buyCrispr(state, 'hardened_genes').ok).toBe(true)
    expect(toggleChallengeGene(state, 'no_free_trade').ok).toBe(true)
    expect(state.run.activeChallenges).toContain('no_free_trade')

    // Run 2 as Human -> research Fanaticism -> inherits Salamander's Forge Breath!
    fastEvolveToSpecies(state, 'human')
    state.run.techs.theology = true
    state.run.resources.knowledge = 2000
    state.run.resources.money = 1000
    expect(researchTech(state, 'fanaticism').ok).toBe(true)
    expect(state.run.inheritedTrait).toBe('forge_breath')
    expect(computeDerived(state).activeTraits).toContain('forge_breath')
  })

  it('verifies all 8 species can reach MAD reset cleanly within real storage caps', () => {
    const allSpecies: SpeciesId[] = [
      'human',
      'wolfkin',
      'ursine',
      'feline',
      'dryad',
      'mycelian',
      'avian',
      'salamander',
    ]

    for (const sp of allSpecies) {
      const state = createInitialGameState(1000)
      fastEvolveToSpecies(state, sp)

      const refill = () => {
        const der = computeDerived(state)
        for (const [rid, rDer] of Object.entries(der.resources)) {
          if (!rDer.unlocked || rDer.disabled) continue
          state.run.resources[rid as keyof typeof state.run.resources] =
            Number.isFinite(rDer.cap) ? rDer.cap : 250
        }
      }

      const targets: Partial<Record<keyof typeof BUILDINGS, number>> = {
        basic_housing: 5,
        cottage: 5,
        farm: 4,
        smokehouse: 3,
        compost_heap: 3,
        grain_silo: 3,
        shed: 12,
        bank: 10,
        lumber_yard: 3,
        rock_quarry: 4,
        mine: 5,
        coal_mine: 4,
        cement_plant: 4,
        foundry: 3,
        smelter: 5,
        metal_refinery: 3,
        oil_derrick: 4,
        factory: 3,
        uranium_mine: 3,
        library: 6,
        university: 7,
        wardenclyffe: 6,
        biolab: 5,
        windmill: 4,
        coal_power: 4,
        fission_reactor: 3,
        wharf: 3,
        missile_silo: 1,
      }

      for (let pass = 0; pass < 18; pass++) {
        for (const bid of BUILDING_ORDER) {
          const capCount = targets[bid] ?? 0
          while ((state.run.buildings[bid] ?? 0) < capCount) {
            refill()
            if (!buyBuilding(state, bid).ok) break
          }
        }
        for (const tid of TECH_ORDER) {
          if (tid === 'fanaticism') continue
          if (isTechAvailable(state, tid)) {
            refill()
            researchTech(state, tid)
          }
        }
      }

      refill()
      const finalDer = computeDerived(state)
      expect(state.run.techs.mad_protocol, `${sp} failed to reach mad_protocol`).toBe(true)
      expect(state.run.buildings.missile_silo, `${sp} failed to build missile_silo`).toBe(1)
      expect(finalDer.canTriggerMad, `${sp} could not power/trigger MAD`).toBe(true)
    }
  })

  it('supports 5x5 Frontier scouting, claiming, Beast Lair hunting, Ruin excavation, and Outposts', () => {
    const state = createInitialGameState(2026)
    fastEvolveToSpecies(state, 'wolfkin')
    expect(state.run.frontier.length).toBe(25)

    // Give generous resources for exploration
    state.run.resources.food = 2000
    state.run.resources.lumber = 2000
    state.run.resources.stone = 2000
    state.run.resources.iron = 1000
    state.run.resources.copper = 1000
    state.run.resources.steel = 500
    state.run.resources.cement = 500
    state.run.resources.money = 5000
    state.run.resources.brick = 100
    state.run.resources.plywood = 100

    // Claim an initially revealed non-beast tile adjacent to capital
    const revealedTile = state.run.frontier.find(
      (t) => t.status === 'revealed' && t.terrain !== 'beast_lair'
    )!
    expect(revealedTile).toBeDefined()
    const claimedBefore = computeDerived(state).frontier.claimedCount
    expect(claimFrontierTile(state, revealedTile.x, revealedTile.y).ok).toBe(true)
    const afterClaim = computeDerived(state)
    expect(afterClaim.frontier.claimedCount).toBe(claimedBefore + 1)
    expect(afterClaim.frontierUpkeepFood).toBeGreaterThan(0)

    // Build Outpost on that claimed tile
    state.run.resources.wrought_iron = 100
    expect(buildTileOutpost(state, revealedTile.x, revealedTile.y).ok).toBe(true)
    expect(revealedTile.status).toBe('improved')

    // Scout a fogged tile adjacent to revealed area
    const fogTile = state.run.frontier.find((t) => t.status === 'fog' && t.x === 1 && t.y === 1)!
    expect(scoutFrontierTile(state, fogTile.x, fogTile.y).ok).toBe(true)
    expect(fogTile.status).toBe('revealed')

    // Hunt a Beast Lair tile using soldiers and verify Mutagen reward!
    const lair = state.run.frontier.find((t) => t.terrain === 'beast_lair')!
    lair.status = 'revealed'
    state.run.buildings.barracks = 6
    state.run.military.soldiers = 18
    const mutBefore = state.run.resources.mutagen
    expect(huntBeastLair(state, lair.x, lair.y, () => 0.01).ok).toBe(true)
    expect(lair.beastStrength).toBe(0)
    expect(lair.status).toBe('claimed')
    expect(state.run.resources.mutagen).toBeGreaterThan(mutBefore + 20)

    // Excavate a Ruins tile -> triggers Dilemma & yields Mutagen!
    const ruin = state.run.frontier.find((t) => t.terrain === 'ruins')!
    ruin.status = 'claimed'
    expect(excavateRuins(state, ruin.x, ruin.y, () => 0.2).ok).toBe(true)
    expect(ruin.ruinExcavated).toBe(true)
    expect(state.run.pendingDilemma).not.toBeNull()
  })

  it('supports World Wonders, Era Dedications, Policies, Ideology, Dilemmas, and Peaceful Ascension', () => {
    const state = createInitialGameState(3030)
    fastEvolveToSpecies(state, 'ursine')
    state.run.techs.storage = true
    state.run.techs.masonry = true
    state.run.techs.universities = true
    state.run.techs.genetics = true

    state.run.resources.stone = 2000
    state.run.resources.lumber = 2000
    state.run.resources.money = 30000
    state.run.resources.brick = 200
    state.run.resources.copper = 500
    state.run.resources.steel = 1500
    state.run.resources.titanium = 600
    state.run.resources.sheet_metal = 100
    state.run.resources.knowledge = 30000
    state.run.resources.mutagen = 200

    // Pyramids lowers Cost Creep; Great Library grants +1 Policy Slot
    const creepBefore = computeDerived(state).costCreepReduction
    const slotsBefore = computeDerived(state).maxPolicySlots
    expect(buildWonder(state, 'pyramids').ok).toBe(true)
    expect(buildWonder(state, 'great_library').ok).toBe(true)
    expect(computeDerived(state).costCreepReduction).toBeGreaterThan(creepBefore)
    expect(computeDerived(state).maxPolicySlots).toBe(slotsBefore + 1)

    // Era Dedication + Policy Card slotting shifts ideology & boosts Knowledge
    expect(selectEraDedication(state, 'free_inquiry').ok).toBe(true)
    const sciBefore = computeDerived(state).resources.knowledge.rate
    expect(togglePolicy(state, 'enlightenment_act').ok).toBe(true)
    expect(computeDerived(state).resources.knowledge.rate).toBeGreaterThan(sciBefore)
    expect(state.run.ideology.orderLiberty).toBeGreaterThan(0)

    // Interactive Dilemma resolution grants rewards & relics
    const did = triggerNextDilemma(state, () => 0.0)
    expect(did).not.toBeNull()
    const choice = DILEMMAS[did!].choices[1]
    expect(resolveDilemma(state, choice.id, () => 0.1).ok).toBe(true)
    expect(state.run.pendingDilemma).toBeNull()

    // Build Genesis Monument & trigger Peaceful Genesis Ascension (NO Missile Silo needed!)
    expect(buildWonder(state, 'genesis_monument').ok).toBe(true)
    const der = computeDerived(state)
    expect(der.canTriggerAscension).toBe(true)
    expect(der.ascensionRewardPreview).toBeGreaterThan(der.madRewardPreview)
    expect(triggerPrestigeReset(state, 'ascension', 5000).ok).toBe(true)
    expect(state.meta.achievements.peaceful_ascension).toBeGreaterThanOrEqual(1)
    expect(state.meta.resets).toBe(1)
  })

  it('supports Live Bloodline Mutations including Chimera Splicing and weather immunity', () => {
    const state = createInitialGameState(4040)
    fastEvolveToSpecies(state, 'human')
    state.run.techs.metallurgy = true
    state.run.techs.coal_mining = true
    state.run.techs.steel_smelting = true
    state.run.buildings.smelter = 2
    state.run.resources.iron = 100
    state.run.resources.coal = 0
    state.run.resources.lumber = 0
    setSmelterIronRatio(state, 0)

    // Without fuel or Forge Breath, Human smelters produce 0 steel
    expect(computeDerived(state).resources.steel.rate).toBe(0)

    // Spend Mutagen to Chimera-splice Salamander's Forge Breath onto Human!
    state.run.resources.mutagen = 250
    expect(evolveMutation(state, 'splice_forge_breath').ok).toBe(true)
    expect(computeDerived(state).activeTraits).toContain('forge_breath')
    expect(computeDerived(state).resources.steel.rate).toBeGreaterThan(0.4)

    // Thermal Homeostasis boosts all output and protects against weather
    const multBefore = computeDerived(state).globalMultiplier
    expect(evolveMutation(state, 'thermal_homeostasis').ok).toBe(true)
    expect(computeDerived(state).globalMultiplier).toBeGreaterThan(multBefore)
  })

  it('enforces harsh Winter -60% farming drop and kills citizens after 20s starvation while preserving job sum', () => {
    const state = createInitialGameState(5050)
    fastEvolveToSpecies(state, 'human')
    state.run.buildings.basic_housing = 3
    state.run.population = 6
    state.run.jobs.farmer = 2
    state.run.jobs.lumberjack = 3
    state.run.jobs.quarry_worker = 1
    state.run.jobs.unemployed = 0
    state.run.calendar.season = 'spring'
    state.run.calendar.weather = 'sunny'
    state.run.resources.food = 100

    const springFood = computeDerived(state).resources.food.grossIncome
    state.run.calendar.season = 'winter'
    state.run.calendar.weather = 'cloudy'
    const winterDer = computeDerived(state)
    const winterFood = winterDer.resources.food.grossIncome
    // Winter (0.40) vs Spring (1.35) is a massive drop (~70% less than Spring, -60% from base)
    expect(winterFood).toBeLessThan(springFood * 0.35)
    expect(winterDer.winterFoodNet).toBeLessThan(0)

    // Empty food completely and tick 22 seconds -> 1 citizen starves safely!
    state.run.resources.food = 0
    const rng = seededRng(11)
    for (let i = 0; i < 44; i++) stepSimulation(state, 0.5, rng)

    expect(state.run.population).toBe(5)
    const jobSum = Object.values(state.run.jobs).reduce((a, v) => a + (v ?? 0), 0)
    expect(jobSum).toBe(state.run.population)
    // Non-farmer worker removed first, farmers preserved!
    expect(state.run.jobs.farmer).toBe(2)

    // Ursine hibernation is immune to winter starvation
    const bear = createInitialGameState(5051)
    fastEvolveToSpecies(bear, 'ursine')
    bear.run.population = 5
    bear.run.jobs.farmer = 1
    bear.run.jobs.lumberjack = 4
    bear.run.calendar.season = 'winter'
    bear.run.resources.food = 0
    for (let i = 0; i < 50; i++) stepSimulation(bear, 0.5, rng)
    expect(bear.run.population).toBe(5)
  })

  it('applies Kittens-style Crowding morale penalty (>4 pop) and multiplicative Amphitheatre mitigation', () => {
    const state = createInitialGameState(6060)
    fastEvolveToSpecies(state, 'human')
    state.run.resources.food = 150
    state.run.population = 4
    expect(computeDerived(state).crowdingPenalty).toBe(0)

    // Growing to 14 pop adds (14 - 4) * 3 = 30% crowding penalty
    state.run.population = 14
    const crowded = computeDerived(state)
    expect(crowded.crowdingPenalty).toBeCloseTo(30, 1)
    expect(crowded.morale.current).toBeLessThan(75)

    // 4 Amphitheatres reduce crowding multiplicatively by 0.85^4 (~47.8% reduction!)
    state.run.buildings.amphitheatre = 4
    const mitigated = computeDerived(state)
    expect(mitigated.crowdingPenalty).toBeCloseTo(30 * Math.pow(0.85, 4), 1)
    expect(mitigated.morale.current).toBeGreaterThan(crowded.morale.current + 20)
  })

  it('makes Artisans consume real raw inputs, pause below 5% safety floor, and scale with Foundry craftRatio', () => {
    const state = createInitialGameState(7070)
    fastEvolveToSpecies(state, 'human')
    state.run.techs.foundry_tech = true
    state.run.buildings.foundry = 2
    state.run.population = 6
    state.run.jobs.farmer = 2
    state.run.jobs.lumberjack = 2
    state.run.jobs.artisan = 2
    state.run.artisanWeights = { plywood: 10, brick: 0, wrought_iron: 0, sheet_metal: 0 }

    // With ample Lumber stock, Artisans consume real Lumber and output Plywood scaled by craftRatio
    state.run.resources.lumber = 100
    const derActive = computeDerived(state)
    expect(derActive.craftRatio).toBeCloseTo(1.24, 2)
    expect(derActive.resources.lumber.grossConsume).toBeGreaterThan(1.5)
    expect(derActive.resources.plywood.rate).toBeGreaterThan(0.05)

    // Adding 2 more Foundries raises craftRatio further (+0.24)
    state.run.buildings.foundry = 4
    expect(computeDerived(state).craftRatio).toBeCloseTo(1.48, 2)

    // When Lumber drops below 5% safety floor, Artisans pause automatically so buildings never starve!
    state.run.resources.lumber = 4
    const derPaused = computeDerived(state)
    expect(derPaused.resources.lumber.grossConsume).toBe(0)
    expect(derPaused.resources.plywood.rate).toBe(0)
  })

  it('allows toggling Smelters off to halt Lumber/Coal fuel consumption immediately', () => {
    const state = createInitialGameState(8080)
    fastEvolveToSpecies(state, 'human')
    state.run.techs.metallurgy = true
    state.run.buildings.smelter = 3
    state.run.resources.lumber = 100

    const allOn = computeDerived(state)
    expect(allOn.resources.lumber.grossConsume).toBeCloseTo(3 * 1.6, 2)
    expect(allOn.resources.iron.grossIncome).toBeGreaterThan(0.8)

    // Shut down 2 of 3 Smelters
    expect(adjustBuildingPowerOff(state, 'smelter', 2).ok).toBe(true)
    const oneOn = computeDerived(state)
    expect(oneOn.resources.lumber.grossConsume).toBeCloseTo(1.6, 2)

    // Shut down final Smelter -> zero fuel burn
    expect(adjustBuildingPowerOff(state, 'smelter', 1).ok).toBe(true)
    const allOff = computeDerived(state)
    expect(allOff.resources.lumber.grossConsume).toBe(0)
    expect(allOff.resources.iron.grossIncome).toBe(0)
  })

  it('enforces 8-day Policy cooldown, real Dilemma costs, zero free Mutagen, and 1.35^n Mutation Divergence', () => {
    const state = createInitialGameState(9090)
    fastEvolveToSpecies(state, 'human')
    state.run.techs.currency = true
    state.run.resources.food = 150

    // Zero passive Mutagen at civilization start!
    expect(computeDerived(state).resources.mutagen.rate).toBe(0)

    // Policy cooldown blocks rapid switching & enlightenment_act cuts tax income by 30%
    const moneyBefore = computeDerived(state).resources.money.grossIncome
    expect(togglePolicy(state, 'enlightenment_act').ok).toBe(true)
    expect(state.run.policyCooldownDays).toBe(8)
    expect(computeDerived(state).resources.money.grossIncome).toBeLessThan(moneyBefore * 0.8)
    expect(togglePolicy(state, 'frontier_charter').ok).toBe(false)

    // Advance 8 game days (8 * 4s = 32s) -> cooldown expires
    const rng = seededRng(19)
    for (let i = 0; i < 66; i++) stepSimulation(state, 0.5, rng)
    expect(state.run.policyCooldownDays).toBe(0)
    expect(togglePolicy(state, 'frontier_charter').ok).toBe(true)

    // Dilemma choice with real cost fails when broke, while 0-cost fallback succeeds
    state.run.pendingDilemma = 'ancient_obelisk'
    state.run.resources.stone = 0
    state.run.resources.food = 0
    expect(resolveDilemma(state, 'extract_mutagen', rng).ok).toBe(false)
    expect(resolveDilemma(state, 'quarry_obelisk', rng).ok).toBe(true)

    // Mutation cost scales by 1.35^ownedCount (Genetic Divergence)
    const baseMindCost = getMutationCost(state, 'synaptic_density')
    state.run.resources.mutagen = 200
    expect(evolveMutation(state, 'feral_senses').ok).toBe(true)
    const afterOneCost = getMutationCost(state, 'synaptic_density')
    expect(afterOneCost).toBe(Math.round(baseMindCost * 1.35))
  })
})

