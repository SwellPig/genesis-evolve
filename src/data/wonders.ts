import type {
  DedicationId,
  EraId,
  LocalizedText,
  ResourceCost,
  TechId,
  WonderId,
} from '../engine/types'

export interface WonderDef {
  id: WonderId
  era: EraId
  name: LocalizedText
  desc: LocalizedText
  flavor: LocalizedText
  baseCost: ResourceCost
  requiresTech?: TechId
  eraScore: number
}

export const WONDER_ORDER: WonderId[] = [
  'stonehenge',
  'pyramids',
  'great_library',
  'grand_forge',
  'grand_lighthouse',
  'crystal_palace',
  'global_nexus',
  'genesis_monument',
]

export const WONDERS: Record<WonderId, WonderDef> = {
  stonehenge: {
    id: 'stonehenge',
    era: 'tribal',
    name: { zh: '远古巨石阵', en: 'Stonehenge' },
    desc: {
      zh: '士气上限 +10%，信仰增幅 +25%，并觉醒天地共振稳定产出 +0.4 基因原液/s。',
      en: '+10% Morale cap, +25% Faith bonus, and +0.4 Mutagen/s from ancient resonance.',
    },
    flavor: {
      zh: '巨石环阵精准对准冬至晨光，先民第一次将历法、星辰与血脉刻入大地。',
      en: 'Monoliths align with the winter solstice, carving calendar and bloodline into earth.',
    },
    baseCost: { stone: 210, lumber: 150, knowledge: 90 },
    requiresTech: 'storage',
    eraScore: 35,
  },
  pyramids: {
    id: 'pyramids',
    era: 'bronze',
    name: { zh: '永恒大金字塔', en: 'Great Pyramids' },
    desc: {
      zh: '所有建筑成本递增系数永久 -0.008，所有基础资源仓储上限 +20%！',
      en: 'Reduces all building Cost Creep by -0.008 and boosts all base storage caps by +20%!',
    },
    flavor: {
      zh: '百万块巨石垒成直指苍穹的几何奇迹，奠定了帝国世代工程学之巅。',
      en: 'A million hewn blocks rise toward heaven, defining architectural mastery for ages.',
    },
    baseCost: { stone: 420, money: 380, brick: 14, copper: 110 },
    requiresTech: 'masonry',
    eraScore: 45,
  },
  great_library: {
    id: 'great_library',
    era: 'iron',
    name: { zh: '万卷大图书馆', en: 'Great Library' },
    desc: {
      zh: '知识产速 +30%、知识上限 +2,500，并额外解锁 +1 个国家法令政策槽位！',
      en: '+30% Knowledge rate, +2,500 Knowledge cap, and +1 extra National Policy Slot!',
    },
    flavor: {
      zh: '天下竹简、羊皮卷与石板尽聚于此，让思想得以跨越生老病死永存。',
      en: 'Scrolls, tablets, and treatises from across the continent converge in immortal halls.',
    },
    baseCost: { money: 950, stone: 480, brick: 22, knowledge: 950 },
    requiresTech: 'universities',
    eraScore: 55,
  },
  grand_forge: {
    id: 'grand_forge',
    era: 'medieval',
    name: { zh: '王室大熔炉锻造院', en: 'Grand Forge' },
    desc: {
      zh: '高炉冶炼与金属矿井产出 +35%，工匠自动合成产率 +40%。',
      en: '+35% Smelter & Mining output and +40% Artisan passive crafting speed.',
    },
    flavor: {
      zh: '百座风箱昼夜轰鸣，炽热钢水锻造出贯穿中世纪的铁甲与巨轮。',
      en: 'A hundred bellows roar night and day, forging the iron spine of an empire.',
    },
    baseCost: { money: 1600, iron: 360, coal: 240, steel: 130, wrought_iron: 24 },
    requiresTech: 'steel_smelting',
    eraScore: 60,
  },
  grand_lighthouse: {
    id: 'grand_lighthouse',
    era: 'renaissance',
    name: { zh: '大航海巨塔灯塔', en: 'Grand Lighthouse' },
    desc: {
      zh: '世界领土探索与占领成本 -40%，自动贸易路线 +3，全资金收益 +30%！',
      en: '-40% Frontier exploration/claim cost, +3 Trade Routes, and +30% Funds income!',
    },
    flavor: {
      zh: '百米青铜巨镜折射出的火光划破海雾，指引着商船与探险队的远航。',
      en: 'Reflected fire pierces coastal fog, beckoning merchant fleets and explorers alike.',
    },
    baseCost: { money: 2400, cement: 320, steel: 180, plywood: 32, brick: 28 },
    requiresTech: 'trade_routes',
    eraScore: 65,
  },
  crystal_palace: {
    id: 'crystal_palace',
    era: 'industrial',
    name: { zh: '万国博览水晶宫', en: 'Crystal Palace' },
    desc: {
      zh: '士气 +12%，领土前哨全部产出与电网效果放大 +50%，全工业产出 +18%。',
      en: '+12% Morale, amplifies all Frontier Outpost bonuses by +50%, +18% industry.',
    },
    flavor: {
      zh: '钢铁骨架撑起晶莹玻璃穹顶，向整片大陆展示蒸汽与电气交织的工业盛景。',
      en: 'Iron ribs uphold shimmering glass vaults, celebrating the apex of industrial invention.',
    },
    baseCost: { money: 4800, steel: 360, aluminium: 240, cement: 360, sheet_metal: 22 },
    requiresTech: 'metal_refining',
    eraScore: 75,
  },
  global_nexus: {
    id: 'global_nexus',
    era: 'modern',
    name: { zh: '环球无线电中枢', en: 'Global Broadcast Nexus' },
    desc: {
      zh: '沃登克里夫塔与实验室效率 +40%，全局知识与工业产速双增 +20%。',
      en: '+40% Wardenclyffe & Bio Lab output, +20% global Knowledge and industry.',
    },
    flavor: {
      zh: '跨越山川海洋的无线电波将整颗星球的智识连成实时脉动的神经网络。',
      en: 'Radio waves bridge oceans and mountains, uniting planetary intellect in real time.',
    },
    baseCost: { money: 8600, copper: 680, titanium: 210, oil: 240, sheet_metal: 36 },
    requiresTech: 'wardenclyffe_tech',
    eraScore: 85,
  },
  genesis_monument: {
    id: 'genesis_monument',
    era: 'atomic',
    name: { zh: '生命大一统丰碑', en: 'Genesis Monument' },
    desc: {
      zh: '终局和平奇观！建成后直接解锁【纪元文化与基因飞升】转生路线（收获 +20% 额外质粒，无需核爆 MAD）。',
      en: 'Peaceful Endgame Wonder! Unlocks Genesis Ascension Prestige (+20% bonus Plasmids without nuclear MAD).',
    },
    flavor: {
      zh: '铭刻着从第一段 RNA 到万千人兽血脉演化的永恒纪念碑，文明由此超脱轮回。',
      en: 'Inscribed with every leap from primal RNA to sapient glory—civilization transcends its cradle.',
    },
    baseCost: {
      money: 15000,
      steel: 580,
      titanium: 260,
      sheet_metal: 42,
      knowledge: 22000,
      mutagen: 90,
    },
    requiresTech: 'genetics',
    eraScore: 120,
  },
}

export interface DedicationDef {
  id: DedicationId
  name: LocalizedText
  desc: LocalizedText
}

export const DEDICATIONS: DedicationDef[] = [
  {
    id: 'free_inquiry',
    name: { zh: '自由思辨（科研纪元）', en: 'Free Inquiry' },
    desc: {
      zh: '知识产速 +25%，每占领 1 格领土额外产出 +0.25 知识/s。',
      en: '+25% Knowledge rate, plus +0.25 Knowledge/s per claimed Frontier tile.',
    },
  },
  {
    id: 'monumentality',
    name: { zh: '宏伟基建（奇观纪元）', en: 'Monumentality' },
    desc: {
      zh: '建筑成本递增 -0.005，人口增长 +40%，全局仓储上限 +15%，奇观成本 -10%。',
      en: '-0.005 Cost Creep, +40% pop growth, +15% storage caps, and -10% Wonder costs.',
    },
  },
  {
    id: 'pen_brush_voice',
    name: { zh: '启蒙人文（思潮纪元）', en: 'Pen, Brush & Voice' },
    desc: {
      zh: '士气 +12%，税收与资金收益 +20%，并额外增加 +1 个国家法令政策槽位！',
      en: '+12% Morale, +20% Funds income, and +1 extra National Policy Slot!',
    },
  },
  {
    id: 'apex_evolution',
    name: { zh: '血脉觉醒（进化纪元）', en: 'Apex Evolution' },
    desc: {
      zh: '基因原液产速 +60%，军队战力 +25%，清剿巨兽巢穴奖励 +40%！',
      en: '+60% Mutagen rate, +25% Army rating, and +40% Beast Lair hunting rewards!',
    },
  },
]
