import type {
  FrontierTile,
  LocalizedText,
  ResourceCost,
  TerrainId,
} from '../engine/types'

export const MAP_SIZE = 5
export const CAPITAL_POS = { x: 2, y: 2 }

export interface TerrainDef {
  id: TerrainId
  name: LocalizedText
  shortTag: LocalizedText
  desc: LocalizedText
  claimEffect: LocalizedText
  outpostName: LocalizedText
  outpostEffect: LocalizedText
  outpostCost: ResourceCost
  accentToken: string
}

export const TERRAINS: Record<TerrainId, TerrainDef> = {
  capital: {
    id: 'capital',
    name: { zh: '文明首都', en: 'Capital City' },
    shortTag: { zh: '首都', en: 'CAP' },
    desc: { zh: '文明的发源中心，向外派遣斥候探索并开拓整片大陆。', en: 'The cradle of your civilization. Send scouts outward to claim the continent.' },
    claimEffect: { zh: '初始主城领土', en: 'Starting heartland' },
    outpostName: { zh: '首都核心', en: 'Capital Core' },
    outpostEffect: { zh: '已建成', en: 'Established' },
    outpostCost: {},
    accentToken: 'var(--accent-primary)',
  },
  plains: {
    id: 'plains',
    name: { zh: '丰饶河谷', en: 'Fertile Valley' },
    shortTag: { zh: '河谷', en: 'VAL' },
    desc: { zh: '水源充沛的冲积平原，极适合农耕与聚落扩张。', en: 'Alluvial riverlands ideal for agriculture and rapid settlement.' },
    claimEffect: { zh: '人口上限 +2，食物产速 +12%', en: '+2 Pop cap, +12% Food output' },
    outpostName: { zh: '灌溉田庄', en: 'Irrigated Estate' },
    outpostEffect: { zh: '额外人口上限 +3，食物产速再 +18%', en: 'Extra +3 Pop cap, +18% Food output' },
    outpostCost: { lumber: 110, stone: 80, money: 160 },
    accentToken: 'var(--res-bio)',
  },
  forest: {
    id: 'forest',
    name: { zh: '古木林海', en: 'Ancient Forest' },
    shortTag: { zh: '林海', en: 'FOR' },
    desc: { zh: '参天古木与琥珀树胶密布的原始林区。', en: 'Dense primal woodland rich in timber and amber resin.' },
    claimEffect: { zh: '木材/琥珀产出 +18%', en: '+18% Lumber / Amber output' },
    outpostName: { zh: '林地营寨', en: 'Timber Outpost' },
    outpostEffect: { zh: '木材/琥珀再 +25%，士气 +2%', en: '+25% Lumber / Amber, +2% Morale' },
    outpostCost: { lumber: 95, stone: 90, money: 180 },
    accentToken: 'var(--res-wood)',
  },
  hills: {
    id: 'hills',
    name: { zh: '铁铜矿山', en: 'Ore Highlands' },
    shortTag: { zh: '矿山', en: 'ORE' },
    desc: { zh: '露头铜铁与深层岩脉交错的富矿丘陵。', en: 'Highland ridges bursting with copper, iron, and stone veins.' },
    claimEffect: { zh: '铜/铁/石材产出 +16%', en: '+16% Copper, Iron & Stone output' },
    outpostName: { zh: '深井矿区', en: 'Deep Mining Camp' },
    outpostEffect: { zh: '铜/铁/煤再 +22%，石材 +15%', en: '+22% Copper/Iron/Coal, +15% Stone' },
    outpostCost: { lumber: 120, stone: 130, iron: 50, money: 240 },
    accentToken: 'var(--res-copper)',
  },
  geothermal: {
    id: 'geothermal',
    name: { zh: '地热裂谷', en: 'Geothermal Rift' },
    shortTag: { zh: '地热', en: 'GEO' },
    desc: { zh: '涌动地下熔岩蒸汽的裂谷，蕴藏免费清洁热能与冶炼奇效。', en: 'Volcanic steam vents delivering free geothermal energy and forge heat.' },
    claimEffect: { zh: '免费供电 +3 MW，矿业/冶炼 +10%', en: '+3 MW free Power, +10% Smelting' },
    outpostName: { zh: '地热发电站', en: 'Geothermal Station' },
    outpostEffect: { zh: '额外免费供电 +6 MW，矿业/冶炼再 +15%', en: '+6 MW extra free Power, +15% Smelting' },
    outpostCost: { steel: 65, cement: 95, copper: 110, money: 520 },
    accentToken: 'var(--accent-neg)',
  },
  gene_spring: {
    id: 'gene_spring',
    name: { zh: '原初基因泉眼', en: 'Gene Spring' },
    shortTag: { zh: '基因泉', en: 'GEN' },
    desc: { zh: '富含活体演化因子的远古生物热泉，持续凝结【基因原液】！', en: 'Primordial bio-spring rich in mutagenic essence—continuously yields Mutagen!' },
    claimEffect: { zh: '稳定产出 +0.45 基因原液/s', en: 'Generates +0.45 Mutagen/s' },
    outpostName: { zh: '基因萃取塔', en: 'Mutagen Extractor' },
    outpostEffect: { zh: '额外 +1.05 基因原液/s，知识产出 +10%', en: '+1.05 extra Mutagen/s, +10% Knowledge' },
    outpostCost: { stone: 140, copper: 85, iron: 75, money: 340 },
    accentToken: 'var(--res-mutagen)',
  },
  ruins: {
    id: 'ruins',
    name: { zh: '远古文明遗迹', en: 'Ancient Ruins' },
    shortTag: { zh: '遗迹', en: 'RUIN' },
    desc: { zh: '前纪元遗留的巨石碑林。占领后可执行【遗迹考古】，触发历史抉择并必定获得珍稀圣物或基因原液！', en: 'Monoliths from a bygone age. Claim & excavate to trigger a Historical Dilemma and unearth Relics!' },
    claimEffect: { zh: '知识产速 +12%，解锁遗迹发掘', en: '+12% Knowledge, unlocks Ruin Excavation' },
    outpostName: { zh: '考古学院', en: 'Archaeology Institute' },
    outpostEffect: { zh: '知识产速再 +15%，知识上限 +1,200', en: '+15% Knowledge, +1,200 Knowledge cap' },
    outpostCost: { stone: 150, brick: 8, money: 420 },
    accentToken: 'var(--res-science)',
  },
  beast_lair: {
    id: 'beast_lair',
    name: { zh: '荒野巨兽巢穴', en: 'Alpha Beast Lair' },
    shortTag: { zh: '兽巢', en: 'LAIR' },
    desc: { zh: '盘踞着凶猛远古巨兽的险地。需派军团【清剿】方能占领，但胜利会掉落海量基因原液与资源！', en: 'Guarded by fierce apex beasts. Clear with your army for huge Mutagen & resource bursts!' },
    claimEffect: { zh: '清剿占领后：战力 +15%，+0.35 基因原液/s', en: 'Once cleared: +15% Army rating, +0.35 Mutagen/s' },
    outpostName: { zh: '狩猎要塞', en: 'Hunter Bastion' },
    outpostEffect: { zh: '额外战力 +18%，+0.65 基因原液/s，食物 +10%', en: '+18% Army, +0.65 Mutagen/s, +10% Food' },
    outpostCost: { lumber: 130, iron: 90, steel: 35, money: 360 },
    accentToken: 'var(--accent-warn)',
  },
  coast: {
    id: 'coast',
    name: { zh: '黄金港湾', en: 'Golden Cove' },
    shortTag: { zh: '港湾', en: 'PORT' },
    desc: { zh: '天然深水良港，汇聚四方商船与海产资源。', en: 'Natural deepwater harbor welcoming merchant fleets and coastal wealth.' },
    claimEffect: { zh: '自动贸易路线 +1，资金收益 +15%', en: '+1 Trade Route, +15% Funds income' },
    outpostName: { zh: '自由商港', en: 'Free Trade Port' },
    outpostEffect: { zh: '额外贸易路线 +2，资金收益再 +22%', en: '+2 extra Trade Routes, +22% Funds income' },
    outpostCost: { lumber: 150, stone: 110, plywood: 8, money: 350 },
    accentToken: 'var(--res-gold)',
  },
}

function seededRand(seed: number): () => number {
  let s = (seed >>> 0) || 1337
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

/**
 * Generates a balanced 5x5 continental frontier map seeded per run.
 */
export function generateFrontierMap(seed: number): FrontierTile[] {
  const rng = seededRand(seed)

  // Curated pool of 24 non-capital tiles so every run has exciting variety & guaranteed key features
  const innerRingPool: TerrainId[] = [
    'plains',
    'forest',
    'hills',
    'gene_spring',
    'ruins',
    'plains',
    'hills',
    'coast',
  ]

  const outerRingPool: TerrainId[] = [
    'beast_lair',
    'beast_lair',
    'beast_lair',
    'ruins',
    'ruins',
    'gene_spring',
    'gene_spring',
    'geothermal',
    'geothermal',
    'hills',
    'hills',
    'forest',
    'forest',
    'plains',
    'coast',
    'coast',
  ]

  const shuffle = <T,>(arr: T[]): T[] => {
    const copy = [...arr]
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1))
      const tmp = copy[i]
      copy[i] = copy[j]
      copy[j] = tmp
    }
    return copy
  }

  const innerShuffled = shuffle(innerRingPool)
  const outerShuffled = shuffle(outerRingPool)

  const tiles: FrontierTile[] = []
  let innerIdx = 0
  let outerIdx = 0

  for (let y = 0; y < MAP_SIZE; y++) {
    for (let x = 0; x < MAP_SIZE; x++) {
      const dist = Math.abs(x - CAPITAL_POS.x) + Math.abs(y - CAPITAL_POS.y)
      if (x === CAPITAL_POS.x && y === CAPITAL_POS.y) {
        tiles.push({
          x,
          y,
          terrain: 'capital',
          status: 'claimed',
          beastStrength: 0,
          ruinExcavated: false,
        })
        continue
      }

      const isInner = Math.max(Math.abs(x - CAPITAL_POS.x), Math.abs(y - CAPITAL_POS.y)) === 1
      const terrain = isInner
        ? innerShuffled[innerIdx++ % innerShuffled.length]
        : outerShuffled[outerIdx++ % outerShuffled.length]

      const beastStrength =
        terrain === 'beast_lair' ? Math.round(35 + dist * 28 + rng() * 20) : 0

      // Reveal the 4 orthogonal neighbors of the capital at start so the player immediately sees what to claim!
      const status = dist === 1 ? 'revealed' : 'fog'

      tiles.push({
        x,
        y,
        terrain,
        status,
        beastStrength,
        ruinExcavated: false,
      })
    }
  }

  return tiles
}

export function getTileAt(
  tiles: FrontierTile[],
  x: number,
  y: number
): FrontierTile | undefined {
  return tiles.find((t) => t.x === x && t.y === y)
}

export function isTileAdjacentToExplored(
  tiles: FrontierTile[],
  x: number,
  y: number
): boolean {
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]
  return dirs.some(([dx, dy]) => {
    const nb = getTileAt(tiles, x + dx, y + dy)
    return nb !== undefined && nb.status !== 'fog'
  })
}
