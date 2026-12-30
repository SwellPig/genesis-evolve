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
    desc: { zh: '文明发源中心。每多占领 1 格非首都领土将增加边疆维护费（-0.20 食物/s、货币化后 -0.25 资金/s），请按瓶颈精选开荒方向！', en: 'Your starting capital. Each extra claimed tile costs -0.20 Food/s & -0.25 Funds/s upkeep—expand strategically!' },
    claimEffect: { zh: '初始主城领土（零维护费）', en: 'Starting heartland (zero upkeep)' },
    outpostName: { zh: '首都核心', en: 'Capital Core' },
    outpostEffect: { zh: '已建成', en: 'Established' },
    outpostCost: {},
    accentToken: 'var(--accent-primary)',
  },
  plains: {
    id: 'plains',
    name: { zh: '丰饶河谷', en: 'Fertile Valley' },
    shortTag: { zh: '河谷', en: 'VAL' },
    desc: { zh: '水源充沛的冲积平原，能有效增强全族产粮抵御寒冬。', en: 'Alluvial riverlands helping sustain your empire through harsh winters.' },
    claimEffect: { zh: '人口上限 +1，食物产速 +8%', en: '+1 Pop cap, +8% Food output' },
    outpostName: { zh: '灌溉田庄', en: 'Irrigated Estate' },
    outpostEffect: { zh: '额外人口上限 +2，食物产速再 +12%', en: 'Extra +2 Pop cap, +12% Food output' },
    outpostCost: { lumber: 190, stone: 140, money: 280, plywood: 6 },
    accentToken: 'var(--res-bio)',
  },
  forest: {
    id: 'forest',
    name: { zh: '古木林海', en: 'Ancient Forest' },
    shortTag: { zh: '林海', en: 'FOR' },
    desc: { zh: '参天古木与琥珀树胶密布的原始林区，缓解木材与燃料紧张。', en: 'Primal woodland easing timber and fuel pressure.' },
    claimEffect: { zh: '木材/琥珀产出 +12%', en: '+12% Lumber / Amber output' },
    outpostName: { zh: '林地营寨', en: 'Timber Outpost' },
    outpostEffect: { zh: '木材/琥珀再 +16%，士气 +2%', en: '+16% Lumber / Amber, +2% Morale' },
    outpostCost: { lumber: 165, stone: 155, money: 300, plywood: 6 },
    accentToken: 'var(--res-wood)',
  },
  hills: {
    id: 'hills',
    name: { zh: '铁铜矿山', en: 'Ore Highlands' },
    shortTag: { zh: '矿山', en: 'ORE' },
    desc: { zh: '露头铜铁与深层岩脉交错的富矿丘陵。', en: 'Highland ridges bursting with copper, iron, and stone veins.' },
    claimEffect: { zh: '铜/铁/石材产出 +10%', en: '+10% Copper, Iron & Stone output' },
    outpostName: { zh: '深井矿区', en: 'Deep Mining Camp' },
    outpostEffect: { zh: '铜/铁/煤再 +15%，石材 +10%', en: '+15% Copper/Iron/Coal, +10% Stone' },
    outpostCost: { lumber: 200, stone: 210, iron: 90, money: 420, wrought_iron: 6 },
    accentToken: 'var(--res-copper)',
  },
  geothermal: {
    id: 'geothermal',
    name: { zh: '地热裂谷', en: 'Geothermal Rift' },
    shortTag: { zh: '地热', en: 'GEO' },
    desc: { zh: '涌动地下蒸汽的珍稀裂谷，免燃料供电与冶炼加速。', en: 'Rare volcanic steam vents delivering fuel-free power and forge heat.' },
    claimEffect: { zh: '免费供电 +2 MW，冶炼 +8%', en: '+2 MW free Power, +8% Smelting' },
    outpostName: { zh: '地热发电站', en: 'Geothermal Station' },
    outpostEffect: { zh: '额外免费供电 +5 MW，冶炼再 +12%', en: '+5 MW extra free Power, +12% Smelting' },
    outpostCost: { steel: 110, cement: 150, copper: 160, money: 820, wrought_iron: 12 },
    accentToken: 'var(--accent-neg)',
  },
  gene_spring: {
    id: 'gene_spring',
    name: { zh: '原初基因泉眼', en: 'Gene Spring' },
    shortTag: { zh: '基因泉', en: 'GEN' },
    desc: { zh: '富含活体演化因子的远古热泉——血脉演化工坊最核心的【基因原液】来源！', en: 'Primordial bio-spring—primary steady source of Mutagen for your Bloodline Lab!' },
    claimEffect: { zh: '稳定产出 +0.25 基因原液/s', en: 'Generates +0.25 Mutagen/s' },
    outpostName: { zh: '基因萃取塔', en: 'Mutagen Extractor' },
    outpostEffect: { zh: '额外 +0.65 基因原液/s，知识产出 +8%', en: '+0.65 extra Mutagen/s, +8% Knowledge' },
    outpostCost: { stone: 220, copper: 130, iron: 120, money: 560, brick: 10 },
    accentToken: 'var(--res-mutagen)',
  },
  ruins: {
    id: 'ruins',
    name: { zh: '远古文明遗迹', en: 'Ancient Ruins' },
    shortTag: { zh: '遗迹', en: 'RUIN' },
    desc: { zh: '前纪元遗留的巨石碑林。占领后可执行【遗迹考古】，触发历史抉择并获取基因原液！', en: 'Monoliths from a bygone age. Claim & excavate to trigger a Historical Dilemma and earn Mutagen!' },
    claimEffect: { zh: '知识产速 +8%，解锁遗迹发掘', en: '+8% Knowledge, unlocks Ruin Excavation' },
    outpostName: { zh: '考古学院', en: 'Archaeology Institute' },
    outpostEffect: { zh: '知识产速再 +12%，知识上限 +850', en: '+12% Knowledge, +850 Knowledge cap' },
    outpostCost: { stone: 230, brick: 14, money: 680 },
    accentToken: 'var(--res-science)',
  },
  beast_lair: {
    id: 'beast_lair',
    name: { zh: '荒野巨兽巢穴', en: 'Alpha Beast Lair' },
    shortTag: { zh: '兽巢', en: 'LAIR' },
    desc: { zh: '盘踞着凶猛远古巨兽的险地。需派军团【清剿】方能占领，胜利掉落大量基因原液与肉食！', en: 'Guarded by fierce apex beasts. Clear with your army for big Mutagen & food bursts!' },
    claimEffect: { zh: '清剿占领后：战力 +12%，+0.20 基因原液/s', en: 'Once cleared: +12% Army rating, +0.20 Mutagen/s' },
    outpostName: { zh: '狩猎要塞', en: 'Hunter Bastion' },
    outpostEffect: { zh: '额外战力 +14%，+0.40 基因原液/s，食物 +8%', en: '+14% Army, +0.40 Mutagen/s, +8% Food' },
    outpostCost: { lumber: 210, iron: 140, steel: 65, money: 580, wrought_iron: 10 },
    accentToken: 'var(--accent-warn)',
  },
  coast: {
    id: 'coast',
    name: { zh: '黄金港湾', en: 'Golden Cove' },
    shortTag: { zh: '港湾', en: 'PORT' },
    desc: { zh: '天然深水良港，提供自动贸易路线与商业税收。', en: 'Deepwater harbor granting Trade Routes and merchant income.' },
    claimEffect: { zh: '自动贸易路线 +1，资金收益 +10%', en: '+1 Trade Route, +10% Funds income' },
    outpostName: { zh: '自由商港', en: 'Free Trade Port' },
    outpostEffect: { zh: '额外贸易路线 +2，资金收益再 +16%', en: '+2 extra Trade Routes, +16% Funds income' },
    outpostCost: { lumber: 220, stone: 170, plywood: 14, money: 560 },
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

export function generateFrontierMap(seed: number): FrontierTile[] {
  const rng = seededRand(seed)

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
        terrain === 'beast_lair' ? Math.round(45 + dist * 32 + rng() * 24) : 0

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
