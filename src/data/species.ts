import type { LocalizedText, SpeciesId, TraitId } from '../engine/types'

export interface TraitDef {
  id: TraitId
  name: LocalizedText
  desc: LocalizedText
  kind: 'positive' | 'negative' | 'mechanic'
}

export const TRAITS: Record<TraitId, TraitDef> = {
  adaptable: {
    id: 'adaptable',
    name: { zh: '适应性强', en: 'Adaptable' },
    desc: { zh: '全局知识产出 +12%。', en: '+12% global Knowledge production.' },
    kind: 'positive',
  },
  creative: {
    id: 'creative',
    name: { zh: '巧匠传承', en: 'Creative' },
    desc: { zh: '所有建筑成本递增系数降低 0.005。', en: 'Reduces building cost creep by 0.005.' },
    kind: 'positive',
  },
  slow_training: {
    id: 'slow_training',
    name: { zh: '慢热兵役', en: 'Slow Training' },
    desc: { zh: '士兵训练速度 -15%。', en: '-15% soldier training speed.' },
    kind: 'negative',
  },
  carnivore: {
    id: 'carnivore',
    name: { zh: '纯粹肉食', en: 'Carnivore' },
    desc: {
      zh: '无农业与农夫；闲置公民自动成为猎手产粮。食物会缓慢腐败（可建熏肉房大幅缓解）。',
      en: 'No farms or farmers; idle citizens hunt for food. Food spoils over time (mitigated by Smokehouses).',
    },
    kind: 'mechanic',
  },
  claws: {
    id: 'claws',
    name: { zh: '利爪天性', en: 'Claws' },
    desc: { zh: '军队作战评分 +25%，战利品收益 +15%。', en: '+25% army combat rating and +15% raid loot.' },
    kind: 'positive',
  },
  heat_lazy: {
    id: 'heat_lazy',
    name: { zh: '慵懒畏热', en: 'Heat Lazy' },
    desc: { zh: '夏季与热浪天气全产能 -10%。', en: '-10% global production during Summer or Heatwaves.' },
    kind: 'negative',
  },
  pack_hunters: {
    id: 'pack_hunters',
    name: { zh: '狼群围猎', en: 'Pack Hunters' },
    desc: {
      zh: '军队战力 +20%，清剿领土巨兽巢穴额外收获 +35% 基因原液，且士兵训练速度 +25%。',
      en: '+20% army rating, +35% Mutagen from Beast Lairs, and +25% troop training speed.',
    },
    kind: 'mechanic',
  },
  nomadic_scouts: {
    id: 'nomadic_scouts',
    name: { zh: '奔袭斥候', en: 'Nomadic Scouts' },
    desc: {
      zh: '5×5 世界领土探索与占领费用 -35%，每占领 1 格领土额外提供 +1.5% 全局产速！',
      en: '-35% Frontier scouting & claiming cost; +1.5% global production per claimed tile!',
    },
    kind: 'positive',
  },
  restless_urban: {
    id: 'restless_urban',
    name: { zh: '野性难驯', en: 'Restless Wilds' },
    desc: { zh: '高税率下士气下降加快，且银行税收收入 -10%。', en: '-10% tax revenue; dislikes heavy bureaucracy.' },
    kind: 'negative',
  },
  titan_frame: {
    id: 'titan_frame',
    name: { zh: '巨熊磐躯', en: 'Titan Frame' },
    desc: {
      zh: '所有基础资源仓储上限 +30%，采石与金属矿工产出 +25%，奇观建造成本 -12%！',
      en: '+30% base storage caps, +25% stone/ore extraction, and -12% World Wonder costs.',
    },
    kind: 'mechanic',
  },
  hibernation: {
    id: 'hibernation',
    name: { zh: '冬眠蛰伏', en: 'Hibernation' },
    desc: {
      zh: '冬季与暴雪天气消耗粮食减半且免疫饥荒，但冬季全产能 -12%。',
      en: 'Halved food upkeep and famine immunity in Winter, at -12% Winter production.',
    },
    kind: 'positive',
  },
  heavy_appetite: {
    id: 'heavy_appetite',
    name: { zh: '庞大食量', en: 'Heavy Appetite' },
    desc: { zh: '非冬季时公民粮食消耗 +25%。', en: '+25% citizen food consumption outside Winter.' },
    kind: 'negative',
  },
  kindling_kindred: {
    id: 'kindling_kindred',
    name: { zh: '草木同源', en: 'Kindling Kindred' },
    desc: {
      zh: '彻底移除木材与胶合板，相关建材需求改由琥珀（石材）与砖石承担；冶炼厂需煤炭或石油方能点火。',
      en: 'Eliminates Lumber & Plywood completely; costs shift to Amber (Stone) & Brick. Smelters require Coal or Oil.',
    },
    kind: 'mechanic',
  },
  photosynthetic: {
    id: 'photosynthetic',
    name: { zh: '向阳而生', en: 'Photosynthetic' },
    desc: { zh: '晴天全产出 +15%，冬季 -10%。', en: '+15% global output in Sunny weather, -10% in Winter.' },
    kind: 'positive',
  },
  detritivore: {
    id: 'detritivore',
    name: { zh: '腐生菌丝', en: 'Detritivore' },
    desc: {
      zh: '无需农场与农夫，依靠堆肥池持续被动供粮，彻底解放农业劳动力。',
      en: 'No farms or farmers required; Compost Heaps passively supply food for the colony.',
    },
    kind: 'mechanic',
  },
  toxic_resilient: {
    id: 'toxic_resilient',
    name: { zh: '耐毒抗污', en: 'Toxic Resilient' },
    desc: { zh: '水泥厂、冶炼厂与工厂产出 +25%。', en: '+25% output from Cement Plants, Smelters, and Factories.' },
    kind: 'positive',
  },
  photophobic: {
    id: 'photophobic',
    name: { zh: '喜阴厌晴', en: 'Photophobic' },
    desc: { zh: '雨天与多云产出 +12%，晴朗天气 -6%。', en: '+12% production in Rainy/Cloudy weather, -6% when Sunny.' },
    kind: 'negative',
  },
  hollow_bones: {
    id: 'hollow_bones',
    name: { zh: '空骨轻筑', en: 'Hollow Bones' },
    desc: { zh: '建筑石材与砖块成本 -15%，但基础资源仓储上限 -10%。', en: '-15% Stone/Brick building costs, -10% base storage caps.' },
    kind: 'negative',
  },
  clay_crafter: {
    id: 'clay_crafter',
    name: { zh: '黏土烧砖', en: 'Clay Crafter' },
    desc: {
      zh: '无需水泥与水泥厂，直接以黏土（石材）烧制砖块，水泥需求自动折算为石材/砖块。',
      en: 'No Cement required; Bricks are fired directly from Clay (Stone) and cement costs remap cleanly.',
    },
    kind: 'mechanic',
  },
  windborne: {
    id: 'windborne',
    name: { zh: '乘风而行', en: 'Windborne' },
    desc: { zh: '大风天气全产出 +18%，所有贸易路线吞吐量 +20%。', en: '+18% output in Windy weather and +20% Trade Route efficiency.' },
    kind: 'positive',
  },
  forge_breath: {
    id: 'forge_breath',
    name: { zh: '龙炎吐息', en: 'Forge Breath' },
    desc: {
      zh: '冶炼厂无需消耗任何木/煤/油燃料即可全功率运行，且炼钢效率 +25%。',
      en: 'Smelters run fuel-free at full power with +25% Steel smelting output.',
    },
    kind: 'mechanic',
  },
  asbestos_scales: {
    id: 'asbestos_scales',
    name: { zh: '耐火岩纤', en: 'Fireproof Scales' },
    desc: { zh: '开采耐火岩纤替代木材，建筑岩纤消耗 -25%，热浪天气反增产 +10%。', en: 'Harvests Chrysotile instead of wood (-25% cost) and gains +10% output in Heatwaves.' },
    kind: 'positive',
  },
  cold_blooded: {
    id: 'cold_blooded',
    name: { zh: '畏寒蛰伏', en: 'Cold-Blooded' },
    desc: { zh: '冬季与暴雪天气全产能 -16%。', en: '-16% global production during Winter or Blizzards.' },
    kind: 'negative',
  },
}

export interface SpeciesDef {
  id: SpeciesId
  name: LocalizedText
  formBadge: LocalizedText
  lineage: 'phagocytosis' | 'photosynthesis' | 'saprotrophy'
  archetype: LocalizedText
  lore: LocalizedText
  traits: TraitId[]
  heritageTrait: TraitId
  housingName: LocalizedText
}

export const SPECIES_LIST: SpeciesId[] = [
  'human',
  'wolfkin',
  'ursine',
  'feline',
  'avian',
  'salamander',
  'dryad',
  'mycelian',
]

export const SPECIES: Record<SpeciesId, SpeciesDef> = {
  human: {
    id: 'human',
    name: { zh: '智人', en: 'Human' },
    formBadge: { zh: '人型文明', en: 'Humanoid' },
    lineage: 'phagocytosis',
    archetype: { zh: '均衡科研 · 巧匠基建', en: 'Balanced · Scholarly Builders' },
    lore: {
      zh: '直立行走的灵长后裔，以无与伦比的工具创造力与社会协作在荒野中点燃文明之火。',
      en: 'Bipedal primates whose toolcraft and cooperation ignite civilization across the plains.',
    },
    traits: ['adaptable', 'creative', 'slow_training'],
    heritageTrait: 'creative',
    housingName: { zh: '茅屋', en: 'Basic Housing' },
  },
  wolfkin: {
    id: 'wolfkin',
    name: { zh: '苍狼族', en: 'Wolfkin' },
    formBadge: { zh: '兽型 · 游牧', en: 'Beast · Pack' },
    lineage: 'phagocytosis',
    archetype: { zh: '开荒霸主 · 群猎战团', en: 'Frontier Raiders · Pack Hunters' },
    lore: {
      zh: '驰骋原野的狼首兽人部族，天生擅长大范围领土开拓、围猎荒野巨兽与铁骑奔袭。',
      en: 'Lupine nomads built for rapid frontier expansion, alpha beast hunts, and swift raids.',
    },
    traits: ['pack_hunters', 'nomadic_scouts', 'restless_urban'],
    heritageTrait: 'nomadic_scouts',
    housingName: { zh: '狼帐', en: 'Pack Lodge' },
  },
  ursine: {
    id: 'ursine',
    name: { zh: '磐熊族', en: 'Ursine' },
    formBadge: { zh: '兽型 · 巨力', en: 'Beast · Titan' },
    lineage: 'phagocytosis',
    archetype: { zh: '超大仓储 · 奇观巨匠', en: 'Massive Storage · Wonder Forgers' },
    lore: {
      zh: '身躯如山岳般的熊首巨兽民族，能徒手搬运巨石构筑奇观，寒冬中以冬眠安度荒年。',
      en: 'Towering ursine titans capable of hauling megaliths for wonders and hibernating through winter.',
    },
    traits: ['titan_frame', 'hibernation', 'heavy_appetite'],
    heritageTrait: 'titan_frame',
    housingName: { zh: '石窟厅', en: 'Stone Hall' },
  },
  feline: {
    id: 'feline',
    name: { zh: '绒爪族', en: 'Cath' },
    formBadge: { zh: '兽型 · 肉食', en: 'Beast · Feline' },
    lineage: 'phagocytosis',
    archetype: { zh: '肉食猎手 · 强悍军团', en: 'Carnivore · Martial Hunters' },
    lore: {
      zh: '敏捷优雅的猫科智慧生命，摒弃农耕，凭天生利爪在狩猎与征伐中称雄。',
      en: 'Agile feline sapients who eschew farming in favor of hunting and decisive raids.',
    },
    traits: ['carnivore', 'claws', 'heat_lazy'],
    heritageTrait: 'claws',
    housingName: { zh: '猎巢', en: 'Den' },
  },
  avian: {
    id: 'avian',
    name: { zh: '翼族', en: 'Avian' },
    formBadge: { zh: '羽兽 · 飞禽', en: 'Winged Beast' },
    lineage: 'phagocytosis',
    archetype: { zh: '无水泥链 · 商贸疾风', en: 'No Cement · Trade Winds' },
    lore: {
      zh: '翱翔峡谷与高崖的羽翼种族，以轻盈黏土烧砖营巢，凭借空中航线主宰大陆贸易。',
      en: 'Winged cliff-dwellers who fire clay bricks directly and dominate aerial trade routes.',
    },
    traits: ['clay_crafter', 'windborne', 'hollow_bones'],
    heritageTrait: 'windborne',
    housingName: { zh: '崖巢', en: 'Roost' },
  },
  salamander: {
    id: 'salamander',
    name: { zh: '熔鳞族', en: 'Salamander' },
    formBadge: { zh: '龙兽 · 熔岩', en: 'Draconic Beast' },
    lineage: 'saprotrophy',
    archetype: { zh: '免燃冶炼 · 烈焰工业', en: 'Fuel-Free Smelters · Volcanic Forge' },
    lore: {
      zh: '栖息于火山熔岩地带的火鳞龙兽，吐息即可点燃高炉，以耐火岩纤铸就炽热帝国。',
      en: 'Volcanic reptiles whose fiery breath powers fuel-free smelters across scorching lands.',
    },
    traits: ['forge_breath', 'asbestos_scales', 'cold_blooded'],
    heritageTrait: 'forge_breath',
    housingName: { zh: '暖窟', en: 'Hearth' },
  },
  dryad: {
    id: 'dryad',
    name: { zh: '森灵族', en: 'Dryad' },
    formBadge: { zh: '植灵 · 光合', en: 'Sapient Flora' },
    lineage: 'photosynthesis',
    archetype: { zh: '零木材链 · 光合琥珀', en: 'No Lumber · Photosynthetic Amber' },
    lore: {
      zh: '林木孕育出的智慧植物文明。他们绝不伐木，而是凝结树汁琥珀筑起沐浴阳光的林冠之城。',
      en: 'Sapient flora who never fell trees, shaping sun-drenched cities from hardened amber.',
    },
    traits: ['kindling_kindred', 'photosynthetic'],
    heritageTrait: 'photosynthetic',
    housingName: { zh: '林冠居', en: 'Grove' },
  },
  mycelian: {
    id: 'mycelian',
    name: { zh: '菌裔', en: 'Mycelian' },
    formBadge: { zh: '菌灵 · 腐生', en: 'Fungal Hive' },
    lineage: 'saprotrophy',
    archetype: { zh: '被动供粮 · 重工狂潮', en: 'Passive Food · Heavy Industry' },
    lore: {
      zh: '根植幽暗菌网的真菌智慧体，借堆肥分解维生，在滚滚工业浓烟中反而焕发惊人活力。',
      en: 'Fungal network dwellers sustained by compost heaps, thriving amid industrial haze.',
    },
    traits: ['detritivore', 'toxic_resilient', 'photophobic'],
    heritageTrait: 'toxic_resilient',
    housingName: { zh: '孢子棚', en: 'Spore Dome' },
  },
}
