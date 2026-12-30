import type {
  BuildingCategory,
  BuildingId,
  Lang,
  LocalizedText,
  RawResourceId,
  ResourceCost,
  SpeciesId,
  TechId,
} from '../engine/types'
import { SPECIES } from './species'

export interface BuildingDef {
  id: BuildingId
  category: BuildingCategory
  name: LocalizedText
  desc: LocalizedText
  effectTags: LocalizedText[]
  baseCost: ResourceCost
  creep: number
  requiresTech?: TechId
  onlySpecies?: SpeciesId[]
  excludeSpecies?: SpeciesId[]
  powerDraw?: number
  powerGen?: number
  powerPriority?: number
  toggleable?: boolean
  popCap?: number
  soldierCap?: number
  morale?: number
  moraleCap?: number
  storage?: Partial<Record<RawResourceId, number>>
  unlocksResource?: RawResourceId
  maxCount?: number
}

export const BUILDING_CATEGORY_ORDER: BuildingCategory[] = [
  'housing',
  'food_storage',
  'extraction',
  'industry',
  'science',
  'civic',
  'power',
  'military_trade',
  'nuclear',
]

export const BUILDING_ORDER: BuildingId[] = [
  'basic_housing',
  'cottage',
  'apartment',
  'farm',
  'smokehouse',
  'compost_heap',
  'grain_silo',
  'shed',
  'storage_yard',
  'warehouse',
  'bank',
  'lumber_yard',
  'sawmill',
  'rock_quarry',
  'mine',
  'coal_mine',
  'cement_plant',
  'metal_refinery',
  'oil_derrick',
  'uranium_mine',
  'foundry',
  'smelter',
  'factory',
  'library',
  'university',
  'wardenclyffe',
  'biolab',
  'amphitheatre',
  'casino',
  'temple',
  'windmill',
  'coal_power',
  'oil_power',
  'fission_reactor',
  'barracks',
  'hospital',
  'boot_camp',
  'trade_post',
  'wharf',
  'missile_silo',
]

export const BUILDINGS: Record<BuildingId, BuildingDef> = {
  // === HOUSING ===
  basic_housing: {
    id: 'basic_housing',
    category: 'housing',
    name: { zh: '基础居所', en: 'Basic Housing' },
    desc: {
      zh: '接纳更多公民。注意：总人口超过 4 后每多 1 人产生 -3% 拥挤士气，且会增加冬季粮耗！',
      en: 'Houses citizens. Warning: >4 pop adds -3% crowding morale each and raises Winter food demand!',
    },
    effectTags: [
      { zh: '+2 人口上限', en: '+2 Pop' },
      { zh: '+20 粮/木/石仓', en: '+20 Basic Cap' },
      { zh: '递增 ×1.35', en: 'Creep ×1.35' },
    ],
    baseCost: { lumber: 45, stone: 28 },
    creep: 1.35,
    popCap: 2,
    storage: { food: 20, lumber: 20, stone: 20 },
  },
  cottage: {
    id: 'cottage',
    category: 'housing',
    name: { zh: '砖石民居', en: 'Cottage' },
    desc: {
      zh: '比基础居所递增更缓和的砖石住宅，用于中前期稳步扩充劳动力。',
      en: 'Durable masonry homes with gentler scaling than huts for mid-game labor.',
    },
    effectTags: [
      { zh: '+3 人口上限', en: '+3 Pop' },
      { zh: '递增 ×1.30', en: 'Creep ×1.30' },
    ],
    baseCost: { money: 240, lumber: 135, brick: 8 },
    creep: 1.3,
    requiresTech: 'housing',
    popCap: 3,
  },
  apartment: {
    id: 'apartment',
    category: 'housing',
    name: { zh: '现代公寓', en: 'Apartment' },
    desc: {
      zh: '高密度电气化都市住宅，缺电将导致对应人口上限失效。',
      en: 'High-density powered housing; brownout disables its pop capacity.',
    },
    effectTags: [
      { zh: '+6 人口上限', en: '+6 Pop' },
      { zh: '耗电 -1MW', en: '-1MW' },
      { zh: '递增 ×1.28', en: 'Creep ×1.28' },
    ],
    baseCost: { money: 1450, cement: 210, steel: 110, brick: 22 },
    creep: 1.28,
    requiresTech: 'urbanization',
    powerDraw: 1,
    powerPriority: 1,
    popCap: 6,
  },

  // === FOOD & STORAGE ===
  farm: {
    id: 'farm',
    category: 'food_storage',
    name: { zh: '农田', en: 'Farm' },
    desc: {
      zh: '解锁农夫岗位并稳定供粮。冬季农业产速骤降 -60%，扩房前务必先建农田与粮仓！',
      en: 'Unlocks Farmer slots. Winter cuts output by -60%—build farms & silos before expanding!',
    },
    effectTags: [
      { zh: '+2 农夫岗', en: '+2 Farmers' },
      { zh: '+0.35 食物/s', en: '+0.35 Food/s' },
      { zh: '+35 食物仓', en: '+35 Food Cap' },
    ],
    baseCost: { lumber: 40, stone: 22 },
    creep: 1.25,
    excludeSpecies: ['feline', 'mycelian'],
    storage: { food: 35 },
  },
  smokehouse: {
    id: 'smokehouse',
    category: 'food_storage',
    name: { zh: '熏肉房', en: 'Smokehouse' },
    desc: {
      zh: '绒爪族专属：大幅降低肉食腐败率，扩大食物上限并提升猎手效率。',
      en: 'Cath exclusive: slashes meat spoilage, adds Food cap, boosts hunters.',
    },
    effectTags: [
      { zh: '腐败率 ×0.75', en: '-25% Spoilage' },
      { zh: '猎手 +12%', en: '+12% Hunters' },
      { zh: '+110 食物仓', en: '+110 Food Cap' },
    ],
    baseCost: { lumber: 46, stone: 34 },
    creep: 1.25,
    onlySpecies: ['feline'],
    storage: { food: 110 },
  },
  compost_heap: {
    id: 'compost_heap',
    category: 'food_storage',
    name: { zh: '堆肥池', en: 'Compost Heap' },
    desc: {
      zh: '菌裔专属：无需人工值守，每座稳定分解有机质产出粮食，不受严冬影响。',
      en: 'Mycelian exclusive: worker-free passive food immune to harsh winters.',
    },
    effectTags: [
      { zh: '+1.65 食物/s', en: '+1.65 Food/s' },
      { zh: '+80 食物仓', en: '+80 Food Cap' },
      { zh: '无视寒冬', en: 'Winter-Safe' },
    ],
    baseCost: { lumber: 38, stone: 42 },
    creep: 1.25,
    onlySpecies: ['mycelian'],
    storage: { food: 80 },
  },
  grain_silo: {
    id: 'grain_silo',
    category: 'food_storage',
    name: { zh: '大型粮仓', en: 'Grain Silo' },
    desc: {
      zh: '大幅提升食物仓储上限，春秋囤满粮食才能平安熬过长达 80 秒的寒冬。',
      en: 'Expands Food cap so Spring/Autumn surpluses carry your people through Winter.',
    },
    effectTags: [
      { zh: '+320 食物仓', en: '+320 Food Cap' },
      { zh: '防冬荒必备', en: 'Winter Buffer' },
    ],
    baseCost: { lumber: 82, stone: 58 },
    creep: 1.25,
    requiresTech: 'storage',
    storage: { food: 320 },
  },
  shed: {
    id: 'shed',
    category: 'food_storage',
    name: { zh: '通用货棚', en: 'Shed' },
    desc: {
      zh: '突破所有固体原料与金属仓储上限的核心基建，出现红色「超仓!」提示时优先建造。',
      en: 'Core storage building for all raw solids & metals—build whenever costs hit CAP!',
    },
    effectTags: [
      { zh: '+210 木/石仓', en: '+210 Wood/Stone' },
      { zh: '+150 铜/铁/煤/泥', en: '+150 Ore/Coal' },
      { zh: '+120 钢/铝/钛', en: '+120 Metals' },
    ],
    baseCost: { lumber: 95, stone: 85 },
    creep: 1.25,
    requiresTech: 'storage',
    storage: {
      lumber: 210,
      stone: 210,
      copper: 150,
      iron: 150,
      cement: 140,
      coal: 140,
      steel: 120,
      aluminium: 120,
      titanium: 85,
    },
  },
  storage_yard: {
    id: 'storage_yard',
    category: 'food_storage',
    name: { zh: '堆料场', en: 'Storage Yard' },
    desc: {
      zh: '赠送可自由调配的木质货箱，并提高所有货箱的单箱容量，灵活攻克单项上限瓶颈。',
      en: 'Grants free allocatable Crates and boosts all Crate capacity by +10%.',
    },
    effectTags: [
      { zh: '+3 闲置货箱', en: '+3 Free Crates' },
      { zh: '货箱容量 +10%', en: '+10% Crate Cap' },
    ],
    baseCost: { money: 380, plywood: 10, stone: 170 },
    creep: 1.26,
    requiresTech: 'containerization',
  },
  warehouse: {
    id: 'warehouse',
    category: 'food_storage',
    name: { zh: '现代化仓库', en: 'Warehouse' },
    desc: {
      zh: '赠送高容量钢制集装箱并强化所有集装箱容积，中后期扩仓核心。',
      en: 'Grants Steel Containers and boosts all Container capacity by +12%.',
    },
    effectTags: [
      { zh: '+3 钢制集装箱', en: '+3 Containers' },
      { zh: '集装箱容量 +12%', en: '+12% Cont Cap' },
    ],
    baseCost: { money: 1950, steel: 150, cement: 200, wrought_iron: 18 },
    creep: 1.26,
    requiresTech: 'warehouses',
  },
  bank: {
    id: 'bank',
    category: 'food_storage',
    name: { zh: '银行', en: 'Bank' },
    desc: {
      zh: '大幅扩张资金上限并解锁银行家岗位，为购买奇观、科技与贸易提供资金池。',
      en: 'Expands Funds cap and unlocks Banker slots to amplify tax revenue.',
    },
    effectTags: [
      { zh: '+2,400 资金仓', en: '+2.4K Funds Cap' },
      { zh: '+1 银行家岗', en: '+1 Banker' },
    ],
    baseCost: { money: 360, stone: 185, brick: 9 },
    creep: 1.25,
    requiresTech: 'banking',
    storage: { money: 2400 },
  },

  // === EXTRACTION ===
  lumber_yard: {
    id: 'lumber_yard',
    category: 'extraction',
    name: { zh: '伐木场', en: 'Lumber Yard' },
    desc: {
      zh: '提升全体伐木工的作业效率并扩大木材储量，缓解高炉与工匠木耗压力。',
      en: 'Boosts Lumberjack efficiency and Lumber cap to feed smelters & artisans.',
    },
    effectTags: [
      { zh: '伐木工 +12%', en: '+12% Lumberjacks' },
      { zh: '+75 木材仓', en: '+75 Lumber Cap' },
    ],
    baseCost: { lumber: 52, stone: 34 },
    creep: 1.24,
    excludeSpecies: ['dryad'],
    storage: { lumber: 75 },
  },
  sawmill: {
    id: 'sawmill',
    category: 'extraction',
    name: { zh: '电动锯木厂', en: 'Sawmill' },
    desc: {
      zh: '消耗 1 MW 电力大幅提升木材总产速。',
      en: 'Powered facility boosting total Lumber production by +18%.',
    },
    effectTags: [
      { zh: '木材总产 +18%', en: '+18% Lumber' },
      { zh: '耗电 -1MW', en: '-1MW' },
    ],
    baseCost: { money: 680, lumber: 240, iron: 120, plywood: 16 },
    creep: 1.26,
    requiresTech: 'sawmills',
    excludeSpecies: ['dryad'],
    powerDraw: 1,
    powerPriority: 4,
  },
  rock_quarry: {
    id: 'rock_quarry',
    category: 'extraction',
    name: { zh: '采石场', en: 'Rock Quarry' },
    desc: {
      zh: '提升全体采石工的开采效率并扩大石材上限。',
      en: 'Boosts Quarry Worker efficiency and expands Stone storage.',
    },
    effectTags: [
      { zh: '采石工 +12%', en: '+12% Quarry' },
      { zh: '+75 石材仓', en: '+75 Stone Cap' },
    ],
    baseCost: { lumber: 48, stone: 42 },
    creep: 1.24,
    storage: { stone: 75 },
  },
  mine: {
    id: 'mine',
    category: 'extraction',
    name: { zh: '金属矿井', en: 'Mine' },
    desc: {
      zh: '提供矿工岗位同时开采铜与铁，并扩容金属矿石仓库。',
      en: 'Unlocks Miner slots for Copper & Iron plus ore storage.',
    },
    effectTags: [
      { zh: '+2 矿工岗', en: '+2 Miners' },
      { zh: '+65 铜/铁仓', en: '+65 Ore Cap' },
    ],
    baseCost: { lumber: 110, stone: 95 },
    creep: 1.26,
    requiresTech: 'mining',
    storage: { copper: 65, iron: 65 },
  },
  coal_mine: {
    id: 'coal_mine',
    category: 'extraction',
    name: { zh: '煤矿', en: 'Coal Mine' },
    desc: {
      zh: '解锁煤矿工岗位供应炼钢焦炭与火力发电煤源。',
      en: 'Unlocks Coal Miners to feed steel smelters and coal power plants.',
    },
    effectTags: [
      { zh: '+2 煤矿工岗', en: '+2 Coal Miners' },
      { zh: '+75 煤炭仓', en: '+75 Coal Cap' },
    ],
    baseCost: { money: 420, lumber: 170, iron: 95, plywood: 10 },
    creep: 1.26,
    requiresTech: 'coal_mining',
    storage: { coal: 75 },
    unlocksResource: 'coal',
  },
  cement_plant: {
    id: 'cement_plant',
    category: 'extraction',
    name: { zh: '水泥厂', en: 'Cement Plant' },
    desc: {
      zh: '提供水泥工岗位（消耗石材产出水泥）；通电时额外 +25% 效率。',
      en: 'Adds Cement Worker slots (Stone → Cement); +25% bonus when powered.',
    },
    effectTags: [
      { zh: '+2 水泥工岗', en: '+2 Workers' },
      { zh: '耗电 -1MW 增效', en: '-1MW Bonus' },
      { zh: '+85 水泥仓', en: '+85 Cap' },
    ],
    baseCost: { money: 480, stone: 210, iron: 105 },
    creep: 1.26,
    requiresTech: 'cement_tech',
    excludeSpecies: ['avian'],
    powerDraw: 1,
    powerPriority: 5,
    storage: { cement: 85 },
    unlocksResource: 'cement',
  },
  metal_refinery: {
    id: 'metal_refinery',
    category: 'extraction',
    name: { zh: '铝业精炼厂', en: 'Metal Refinery' },
    desc: {
      zh: '消耗电力与石材（-1.4/s）自动提炼铝材，供应金属板制造。',
      en: 'Consumes power & Stone (-1.4/s) to refine Aluminium for Sheet Metal.',
    },
    effectTags: [
      { zh: '+0.80 铝/s', en: '+0.80 Alum/s' },
      { zh: '耗石 -1.4/s · -2MW', en: '-1.4 Stone · -2MW' },
      { zh: '+90 铝仓', en: '+90 Cap' },
    ],
    baseCost: { money: 1250, cement: 180, steel: 95, brick: 16 },
    creep: 1.26,
    requiresTech: 'metal_refining',
    powerDraw: 2,
    powerPriority: 3,
    storage: { aluminium: 90 },
    unlocksResource: 'aluminium',
  },
  oil_derrick: {
    id: 'oil_derrick',
    category: 'extraction',
    name: { zh: '抽油井', en: 'Oil Derrick' },
    desc: {
      zh: '耗电持续开采石油，供应燃油电厂与弹道火箭。',
      en: 'Extracts Oil for oil power plants and rocketry.',
    },
    effectTags: [
      { zh: '+0.55 石油/s', en: '+0.55 Oil/s' },
      { zh: '耗电 -1MW', en: '-1MW' },
      { zh: '+150 石油仓', en: '+150 Cap' },
    ],
    baseCost: { money: 2100, steel: 175, cement: 210, wrought_iron: 20 },
    creep: 1.26,
    requiresTech: 'oil_drilling',
    powerDraw: 1,
    powerPriority: 2,
    storage: { oil: 150 },
    unlocksResource: 'oil',
  },
  uranium_mine: {
    id: 'uranium_mine',
    category: 'extraction',
    name: { zh: '铀矿勘探站', en: 'Uranium Mine' },
    desc: {
      zh: '耗电开采放射性铀矿，驱动核裂变反应堆与核威慑协议。',
      en: 'Mines fissile Uranium for Fission Reactors and MAD.',
    },
    effectTags: [
      { zh: '+0.18 铀/s', en: '+0.18 U/s' },
      { zh: '耗电 -2MW', en: '-2MW' },
      { zh: '+40 铀仓', en: '+40 Cap' },
    ],
    baseCost: { money: 4600, steel: 340, titanium: 115, sheet_metal: 22 },
    creep: 1.26,
    requiresTech: 'uranium_mining',
    powerDraw: 2,
    powerPriority: 2,
    storage: { uranium: 40 },
    unlocksResource: 'uranium',
  },

  // === INDUSTRY ===
  foundry: {
    id: 'foundry',
    category: 'industry',
    name: { zh: '手工作坊', en: 'Foundry' },
    desc: {
      zh: '猫国核心提效建筑！每座永久提高 +12% 工艺转化率（同等原料产出更多砖/板/锻铁）并解锁 2 名工匠！',
      en: 'Kittens-style core multiplier! +12% Craft Efficiency (more goods per raw input) & +2 Artisan slots!',
    },
    effectTags: [
      { zh: '工艺转化率 +12%', en: '+12% Craft Ratio' },
      { zh: '+2 工匠岗', en: '+2 Artisans' },
      { zh: '递增 ×1.28', en: 'Creep ×1.28' },
    ],
    baseCost: { money: 220, lumber: 130, stone: 130, copper: 55 },
    creep: 1.28,
    requiresTech: 'foundry_tech',
  },
  smelter: {
    id: 'smelter',
    category: 'industry',
    name: { zh: '高炉冶炼厂', en: 'Smelter' },
    desc: {
      zh: '持续燃烧木材/煤炭/石油提炼铁与钢（支持下方 −/+ 单独开关台数，防止把木材烧光！）。',
      en: 'Burns fuel continuously to smelt Iron & Steel (toggle active units with −/+ to protect Lumber!).',
    },
    effectTags: [
      { zh: '可开关运行', en: 'Toggleable' },
      { zh: '耗木 -1.6/s 或煤 -0.35/s', en: '-1.6 Wood or -0.35 Coal/s' },
      { zh: '+60 铁/钢仓', en: '+60 Iron/Steel Cap' },
    ],
    baseCost: { money: 280, stone: 170, copper: 75, iron: 65 },
    creep: 1.26,
    requiresTech: 'metallurgy',
    toggleable: true,
    storage: { iron: 60, steel: 60 },
  },
  factory: {
    id: 'factory',
    category: 'industry',
    name: { zh: '综合制造厂', en: 'Factory' },
    desc: {
      zh: '消耗 3 MW 电力，稳定量产钛材并大幅提升工匠工艺转化率 +10%。',
      en: 'Consumes 3 MW to produce Titanium and boost Craft Efficiency +10%.',
    },
    effectTags: [
      { zh: '+0.55 钛/s', en: '+0.55 Ti/s' },
      { zh: '工艺转化率 +10%', en: '+10% Craft' },
      { zh: '耗电 -3MW', en: '-3MW' },
    ],
    baseCost: { money: 3400, steel: 230, aluminium: 170, cement: 260, sheet_metal: 18 },
    creep: 1.26,
    requiresTech: 'factories',
    powerDraw: 3,
    powerPriority: 3,
    storage: { titanium: 85 },
    unlocksResource: 'titanium',
  },

  // === SCIENCE ===
  library: {
    id: 'library',
    category: 'science',
    name: { zh: '藏书馆', en: 'Library' },
    desc: {
      zh: '早期科研唯一主力！自然知识几乎为零，必须兴建藏书馆提升知识上限与科研效率（满 2 座解锁首位教授）。',
      en: 'Primary early science driver! Expands Knowledge cap & rate (2 Libraries unlock your first Professor).',
    },
    effectTags: [
      { zh: '+160 知识仓', en: '+160 Know Cap' },
      { zh: '+0.18 知识/s', en: '+0.18 Know/s' },
      { zh: '学者 +5%', en: '+5% Scholars' },
    ],
    baseCost: { lumber: 65, stone: 50 },
    creep: 1.28,
    storage: { knowledge: 160 },
  },
  university: {
    id: 'university',
    category: 'science',
    name: { zh: '大学', en: 'University' },
    desc: {
      zh: '大幅拉高知识上限并解锁教授与科学家岗位，中世纪后科研飞跃的核心基石。',
      en: 'Major Knowledge cap leap + Professor & Scientist slots.',
    },
    effectTags: [
      { zh: '+800 知识仓', en: '+800 Know Cap' },
      { zh: '+1 教授 · +1 科学家', en: '+1 Prof/Sci' },
      { zh: '科研 +8%', en: '+8% Science' },
    ],
    baseCost: { money: 560, brick: 16, wrought_iron: 9, stone: 190 },
    creep: 1.26,
    requiresTech: 'universities',
    storage: { knowledge: 800 },
  },
  wardenclyffe: {
    id: 'wardenclyffe',
    category: 'science',
    name: { zh: '沃登克里夫塔', en: 'Wardenclyffe' },
    desc: {
      zh: '消耗 2 MW 电力，大幅突破现代科研上限并强化全体科学家。',
      en: 'Powered high-voltage research spire breaking into Modern science caps.',
    },
    effectTags: [
      { zh: '+3,000 知识仓', en: '+3K Know Cap' },
      { zh: '+3.0 知识/s', en: '+3.0 Know/s' },
      { zh: '耗电 -2MW', en: '-2MW' },
    ],
    baseCost: { money: 3200, copper: 310, steel: 175, sheet_metal: 18 },
    creep: 1.25,
    requiresTech: 'wardenclyffe_tech',
    powerDraw: 2,
    powerPriority: 2,
    storage: { knowledge: 3000 },
  },
  biolab: {
    id: 'biolab',
    category: 'science',
    name: { zh: '基因生物实验室', en: 'Bio Lab' },
    desc: {
      zh: '消耗 3 MW 电力，提供巨量知识上限、尖端科研速度并持续合成基因原液！',
      en: 'Endgame bio-research lab generating massive Knowledge cap & passive Mutagen.',
    },
    effectTags: [
      { zh: '+7,200 知识仓', en: '+7.2K Cap' },
      { zh: '+6.8 知识/s · +0.45 原液/s', en: '+6.8 Know · +0.45 Mut' },
      { zh: '耗电 -3MW', en: '-3MW' },
    ],
    baseCost: { money: 7200, titanium: 155, sheet_metal: 28, uranium: 14 },
    creep: 1.26,
    requiresTech: 'genetics',
    powerDraw: 3,
    powerPriority: 2,
    storage: { knowledge: 7200 },
  },

  // === CIVIC ===
  amphitheatre: {
    id: 'amphitheatre',
    category: 'civic',
    name: { zh: '露天剧场', en: 'Amphitheatre' },
    desc: {
      zh: '猫国核心解拥挤建筑！每座乘算消减 15% 人口拥挤士气惩罚，并解锁艺人岗位与士气上限！',
      en: 'Essential crowding counter! Each cuts crowding morale penalty by 15% multiplicatively + 1 Entertainer!',
    },
    effectTags: [
      { zh: '拥挤惩罚 ×0.85', en: '-15% Crowding' },
      { zh: '+1 艺人岗', en: '+1 Entertainer' },
      { zh: '+4% 士气上限', en: '+4% Morale Cap' },
    ],
    baseCost: { money: 220, lumber: 140, stone: 160 },
    creep: 1.28,
    requiresTech: 'theatre',
    morale: 2,
    moraleCap: 4,
  },
  casino: {
    id: 'casino',
    category: 'civic',
    name: { zh: '娱乐城', en: 'Casino' },
    desc: {
      zh: '消耗 2 MW 电力，同时大幅提供资金上限、营收与士气上限。',
      en: 'Powered entertainment complex boosting Funds cap, income, and Morale.',
    },
    effectTags: [
      { zh: '+4,000 资金仓', en: '+4K Funds Cap' },
      { zh: '+7.5 资金/s · +5% 士气', en: '+7.5$/s · +5% Morale' },
      { zh: '耗电 -2MW', en: '-2MW' },
    ],
    baseCost: { money: 3200, cement: 270, steel: 120, brick: 24 },
    creep: 1.26,
    requiresTech: 'broadcasting',
    powerDraw: 2,
    powerPriority: 6,
    morale: 5,
    moraleCap: 6,
    storage: { money: 4000 },
  },
  temple: {
    id: 'temple',
    category: 'civic',
    name: { zh: '先祖神殿', en: 'Temple' },
    desc: {
      zh: '提供祭司岗位，积累信仰全局产能增幅（神权政体与巨石阵下翻倍放大）。',
      en: 'Unlocks Priest slots and global Faith bonus (amplified by Theocracy & Stonehenge).',
    },
    effectTags: [
      { zh: '+1 祭司岗', en: '+1 Priest' },
      { zh: '信仰全产 +2.5%', en: '+2.5% Faith' },
    ],
    baseCost: { money: 620, stone: 240, brick: 14, copper: 115 },
    creep: 1.26,
    requiresTech: 'theology',
  },

  // === POWER ===
  windmill: {
    id: 'windmill',
    category: 'power',
    name: { zh: '风力发电机', en: 'Windmill' },
    desc: {
      zh: '零燃料清洁供电 +2 MW（大风天气增至 +3 MW），成本较低适合作为早期基荷。',
      en: 'Fuel-free +2 MW (+3 MW in Windy weather); reliable clean baseline power.',
    },
    effectTags: [
      { zh: '供电 +2MW (风+3)', en: '+2MW (Wind +3)' },
      { zh: '零燃料消耗', en: 'Zero Fuel' },
    ],
    baseCost: { money: 580, lumber: 195, iron: 115, plywood: 14 },
    creep: 1.25,
    requiresTech: 'electricity',
    powerGen: 2,
  },
  coal_power: {
    id: 'coal_power',
    category: 'power',
    name: { zh: '燃煤电厂', en: 'Coal Power Plant' },
    desc: {
      zh: '持续燃烧 0.45 煤炭/s 提供 +6 MW 电力，煤炭耗尽将停机限电。',
      en: 'Burns 0.45 Coal/s for +6 MW; shuts down if Coal stock empties.',
    },
    effectTags: [
      { zh: '供电 +6MW', en: '+6MW' },
      { zh: '耗煤 -0.45/s', en: '-0.45 Coal/s' },
    ],
    baseCost: { money: 960, cement: 190, steel: 95, brick: 18 },
    creep: 1.26,
    requiresTech: 'electricity',
    powerGen: 6,
  },
  oil_power: {
    id: 'oil_power',
    category: 'power',
    name: { zh: '燃油电厂', en: 'Oil Power Plant' },
    desc: {
      zh: '持续消耗 0.35 石油/s 提供 +9 MW 电力。',
      en: 'Burns 0.35 Oil/s to deliver +9 MW.',
    },
    effectTags: [
      { zh: '供电 +9MW', en: '+9MW' },
      { zh: '耗油 -0.35/s', en: '-0.35 Oil/s' },
    ],
    baseCost: { money: 2300, steel: 195, cement: 230, wrought_iron: 22 },
    creep: 1.26,
    requiresTech: 'oil_drilling',
    powerGen: 9,
  },
  fission_reactor: {
    id: 'fission_reactor',
    category: 'power',
    name: { zh: '核裂变反应堆', en: 'Fission Reactor' },
    desc: {
      zh: '仅消耗 0.12 铀/s 即可输出 +18 MW 澎湃核电，彻底释放现代重工潜能。',
      en: 'Burns 0.12 Uranium/s for massive +18 MW nuclear output.',
    },
    effectTags: [
      { zh: '供电 +18MW', en: '+18MW' },
      { zh: '耗铀 -0.12/s', en: '-0.12 U/s' },
    ],
    baseCost: { money: 5800, steel: 360, titanium: 145, cement: 360, sheet_metal: 26 },
    creep: 1.27,
    requiresTech: 'nuclear_fission',
    powerGen: 18,
  },

  // === MILITARY & TRADE ===
  barracks: {
    id: 'barracks',
    category: 'military_trade',
    name: { zh: '兵营', en: 'Barracks' },
    desc: {
      zh: '扩充常备军团上限，用于清剿领土巨兽巢穴与掠夺三大邻邦（每名士兵消耗 0.40 食物/s）。',
      en: 'Adds Soldier capacity for Beast Lairs & raids (each soldier consumes 0.40 Food/s).',
    },
    effectTags: [
      { zh: '+3 士兵上限', en: '+3 Soldiers' },
      { zh: '军粮 -0.4/s·人', en: '-0.4 Food/soldier' },
    ],
    baseCost: { money: 260, lumber: 145, stone: 130, iron: 48 },
    creep: 1.26,
    requiresTech: 'diplomacy',
    soldierCap: 3,
  },
  hospital: {
    id: 'hospital',
    category: 'military_trade',
    name: { zh: '战地医院', en: 'Hospital' },
    desc: {
      zh: '加速伤兵康复并稳健提升人口自然增长。',
      en: 'Speeds up wounded soldier recovery and population growth.',
    },
    effectTags: [
      { zh: '伤兵恢复 +25%', en: '+25% Healing' },
      { zh: '人口增长 +10%', en: '+10% Pop Growth' },
    ],
    baseCost: { money: 1350, cement: 175, brick: 20, wrought_iron: 16 },
    creep: 1.26,
    requiresTech: 'medicine',
  },
  boot_camp: {
    id: 'boot_camp',
    category: 'military_trade',
    name: { zh: '新兵训练营', en: 'Boot Camp' },
    desc: {
      zh: '强化新兵征募速度与全军作战评分。',
      en: 'Boosts soldier training speed and army combat rating.',
    },
    effectTags: [
      { zh: '训练 +30%', en: '+30% Training' },
      { zh: '战力 +8%', en: '+8% Army' },
    ],
    baseCost: { money: 1550, steel: 115, cement: 155, wrought_iron: 16 },
    creep: 1.26,
    requiresTech: 'military_drills',
  },
  trade_post: {
    id: 'trade_post',
    category: 'military_trade',
    name: { zh: '贸易站', en: 'Trade Post' },
    desc: {
      zh: '提供自动进出口贸易路线并扩容资金上限。',
      en: 'Grants automated Trade Routes and expands Funds storage.',
    },
    effectTags: [
      { zh: '+2 贸易路线', en: '+2 Trade Routes' },
      { zh: '+700 资金仓', en: '+700 Funds Cap' },
    ],
    baseCost: { money: 290, lumber: 140, stone: 115 },
    creep: 1.26,
    requiresTech: 'trade_routes',
    storage: { money: 700 },
  },
  wharf: {
    id: 'wharf',
    category: 'military_trade',
    name: { zh: '深水码头', en: 'Wharf' },
    desc: {
      zh: '大幅扩张贸易路线、资金上限与全局贸易吞吐量。',
      en: 'Expands Trade Routes, Funds cap, and global trade throughput.',
    },
    effectTags: [
      { zh: '+3 贸易路线', en: '+3 Routes' },
      { zh: '+3,500 资金仓', en: '+3.5K Funds' },
      { zh: '贸易量 +10%', en: '+10% Volume' },
    ],
    baseCost: { money: 1800, plywood: 24, steel: 145, cement: 190 },
    creep: 1.26,
    requiresTech: 'industrialization',
    storage: { money: 3500 },
  },

  // === NUCLEAR / MAD ENDGAME ===
  missile_silo: {
    id: 'missile_silo',
    category: 'nuclear',
    name: { zh: '战略核导弹发射井', en: 'Missile Silo' },
    desc: {
      zh: '终局战略设施（1 座即可）：建成并通电后可触发【MAD 核威慑转生】收获质粒（也可选择和平建造生命大一统丰碑飞升）。',
      en: 'Endgame complex: once built & powered, enables MAD Prestige Reset (or pursue peaceful Genesis Ascension).',
    },
    effectTags: [
      { zh: '解锁 MAD 转生', en: 'Unlocks MAD' },
      { zh: '耗电 -4MW', en: '-4MW' },
    ],
    baseCost: {
      money: 24000,
      steel: 780,
      titanium: 320,
      cement: 520,
      uranium: 70,
      sheet_metal: 45,
    },
    creep: 1.35,
    requiresTech: 'mad_protocol',
    powerDraw: 4,
    powerPriority: 1,
    maxCount: 1,
  },
}

export function getBuildingName(
  id: BuildingId,
  species: SpeciesId | null,
  lang: Lang
): string {
  if (id === 'basic_housing' && species) {
    return SPECIES[species].housingName[lang]
  }
  if (id === 'rock_quarry' && species === 'dryad') {
    return lang === 'zh' ? '树汁采坊' : 'Sap Collector'
  }
  if (id === 'lumber_yard' && species === 'salamander') {
    return lang === 'zh' ? '岩纤矿场' : 'Chrysotile Pit'
  }
  return BUILDINGS[id].name[lang]
}

export function isBuildingAvailableForSpecies(
  id: BuildingId,
  species: SpeciesId | null
): boolean {
  const def = BUILDINGS[id]
  if (def.onlySpecies && (!species || !def.onlySpecies.includes(species))) {
    return false
  }
  if (def.excludeSpecies && species && def.excludeSpecies.includes(species)) {
    return false
  }
  return true
}

export function remapCostForSpecies(
  rawCost: ResourceCost,
  species: SpeciesId | null
): ResourceCost {
  const out: ResourceCost = {}
  const add = (k: keyof ResourceCost, v: number) => {
    out[k] = (out[k] ?? 0) + v
  }

  for (const [key, val] of Object.entries(rawCost) as [keyof ResourceCost, number][]) {
    if (!val || val <= 0) continue

    if (species === 'dryad') {
      if (key === 'lumber') {
        add('stone', Math.round(val * 0.9))
        continue
      }
      if (key === 'plywood') {
        add('brick', Math.max(1, Math.round(val * 0.75)))
        continue
      }
    }

    if (species === 'avian') {
      if (key === 'cement') {
        add('stone', Math.round(val * 1.15))
        continue
      }
      if (key === 'stone' || key === 'brick') {
        add(key, Math.max(1, Math.round(val * 0.85)))
        continue
      }
    }

    if (species === 'salamander' && key === 'lumber') {
      add('lumber', Math.max(1, Math.round(val * 0.75)))
      continue
    }

    add(key, val)
  }

  return out
}
