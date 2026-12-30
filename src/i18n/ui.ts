import type {
  BuildingCategory,
  EraId,
  Lang,
  LogCategory,
  SeasonId,
  ThemeId,
  WeatherId,
} from '../engine/types'

export const ERA_LABELS: Record<EraId, { zh: string; en: string }> = {
  primordial: { zh: '原始演化期', en: 'Primordial' },
  tribal: { zh: '远古石器时代', en: 'Ancient Era' },
  bronze: { zh: '青铜城邦时代', en: 'Bronze Age' },
  iron: { zh: '古典铁器时代', en: 'Classical Age' },
  medieval: { zh: '中世纪封建时代', en: 'Medieval Era' },
  renaissance: { zh: '文艺复兴与大航海', en: 'Renaissance' },
  industrial: { zh: '蒸汽工业时代', en: 'Industrial Era' },
  modern: { zh: '电气现代纪元', en: 'Modern Era' },
  atomic: { zh: '原子与基因纪元', en: 'Atomic & Gene Era' },
}

export const SEASON_LABELS: Record<SeasonId, { zh: string; en: string }> = {
  spring: { zh: '春', en: 'Spring' },
  summer: { zh: '夏', en: 'Summer' },
  autumn: { zh: '秋', en: 'Autumn' },
  winter: { zh: '冬', en: 'Winter' },
}

export const WEATHER_LABELS: Record<WeatherId, { zh: string; en: string }> = {
  sunny: { zh: '晴朗', en: 'Sunny' },
  cloudy: { zh: '多云', en: 'Cloudy' },
  rainy: { zh: '降雨', en: 'Rainy' },
  windy: { zh: '大风', en: 'Windy' },
  heatwave: { zh: '热浪', en: 'Heatwave' },
  blizzard: { zh: '暴雪', en: 'Blizzard' },
}

export const BUILDING_CATEGORY_LABELS: Record<
  BuildingCategory,
  { zh: string; en: string }
> = {
  housing: { zh: '居住与人口', en: 'Housing' },
  food_storage: { zh: '民生与仓储', en: 'Food & Storage' },
  extraction: { zh: '采集与矿业', en: 'Extraction' },
  industry: { zh: '工业与精炼', en: 'Industry' },
  science: { zh: '科研与学术', en: 'Science' },
  civic: { zh: '市政与文化', en: 'Civic & Morale' },
  power: { zh: '能源与电网', en: 'Power Grid' },
  military_trade: { zh: '军事与商贸', en: 'Military & Trade' },
  nuclear: { zh: '终局战略设施', en: 'Strategic Deterrence' },
}

export const LOG_CATEGORY_LABELS: Record<
  LogCategory | 'all',
  { zh: string; en: string }
> = {
  all: { zh: '全部', en: 'All' },
  evolution: { zh: '演化', en: 'Evo' },
  research: { zh: '科技', en: 'Tech' },
  civic: { zh: '文明', en: 'Civ' },
  military: { zh: '军事', en: 'War' },
  event: { zh: '抉择', en: 'Event' },
  prestige: { zh: '纪元', en: 'Meta' },
}

export const THEME_LABELS: Record<ThemeId, { zh: string; en: string }> = {
  obsidian: { zh: '深曜石', en: 'Obsidian' },
  parchment: { zh: '羊皮典籍', en: 'Parchment' },
  phosphor: { zh: '绿磷终端', en: 'Phosphor' },
}

export const UI = {
  gameTitle: { zh: '原初演化', en: 'Genesis Evolve' },
  subtitle: { zh: '人兽演化与文明编年史', en: 'Gene Evolution & Civilization Chronicle' },

  // Tabs
  tabEvolution: { zh: '原始演化', en: 'Evolution' },
  tabCity: { zh: '城市建设', en: 'City' },
  tabFrontier: { zh: '领土与奇观', en: 'Frontier & Wonders' },
  tabResearch: { zh: '时代科技', en: 'Research' },
  tabPolicies: { zh: '思潮与法令', en: 'Policies & Relics' },
  tabMutations: { zh: '血脉进化', en: 'Bloodline Lab' },
  tabCivics: { zh: '市政与军工', en: 'Civics' },
  tabMarket: { zh: '市场与仓储', en: 'Market & Storage' },
  tabCrispr: { zh: '基因库', en: 'CRISPR' },
  tabAchievements: { zh: '图鉴成就', en: 'Codex' },

  // Header
  yearDay: (year: number, day: number, lang: Lang) =>
    lang === 'zh' ? `第 ${year} 年 · 第 ${day} 日` : `Y${year} · D${day}`,
  morale: { zh: '士气', en: 'Morale' },
  power: { zh: '电网', en: 'Power' },
  population: { zh: '人口', en: 'Pop' },
  territory: { zh: '领土', en: 'Tiles' },
  eraScore: { zh: '辉煌度', en: 'Era' },
  mutagen: { zh: '原液', en: 'Mutagen' },
  plasmids: { zh: '质粒', en: 'Plasmids' },
  mastery: { zh: '精通', en: 'Mastery' },
  paused: { zh: '已暂停', en: 'Paused' },
  pause: { zh: '暂停', en: 'Pause' },
  resume: { zh: '继续', en: 'Resume' },
  accelBank: { zh: '2× 加速', en: '2× Bank' },
  largeNum: { zh: '大号数字', en: 'Large #' },
  settings: { zh: '设置', en: 'Settings' },

  // Left Panel
  resourcesTitle: { zh: '资源监控', en: 'Resources' },
  craftedTitle: { zh: '精炼材料（无上限）', en: 'Crafted Goods (Uncapped)' },
  manualCraft: { zh: '打造', en: 'Craft' },
  quickGather: { zh: '手动采集', en: 'Manual Gather' },
  gatherRna: { zh: '采集 RNA', en: 'Gather RNA' },
  transcribeDna: { zh: '转录 DNA (3 RNA → 1 DNA)', en: 'Transcribe DNA (3 RNA → 1 DNA)' },
  gatherFood: { zh: '采集食物', en: 'Gather Food' },
  gatherLumber: { zh: '砍伐木材', en: 'Chop Lumber' },
  gatherStone: { zh: '采集石材', en: 'Gather Stone' },
  gatherScience: { zh: '观察星空 (+知识)', en: 'Observe (+Know)' },
  capFull: { zh: '已满仓', en: 'FULL' },
  etaCap: { zh: '满仓约', en: 'Full in' },
  etaEmpty: { zh: '耗尽约', en: 'Empty in' },
  rateBreakdown: { zh: '产耗因子拆解', en: 'Production Breakdown' },

  // Right Panel
  queueTitle: { zh: '建造 / 研究队列', en: 'Build & Tech Queue' },
  queueEmpty: {
    zh: '队列为空。点击卡片上的「+队列」或按住 Shift 点击项目即可自动排队建造。',
    en: 'Queue empty. Click "+Q" or Shift+Click any building or tech to auto-queue.',
  },
  queuePaused: { zh: '队列已暂停', en: 'Queue Paused' },
  clearQueue: { zh: '清空', en: 'Clear' },
  chronicleTitle: { zh: '文明编年史', en: 'Chronicle' },
  addToQueue: { zh: '+队列', en: '+Q' },

  // Cost / Tooltip
  costLabel: { zh: '消耗', en: 'Cost' },
  exceedsCap: { zh: '超出仓储上限！请先扩仓', en: 'Exceeds storage cap!' },
  readyNow: { zh: '资源充足 · 点击立即执行', en: 'Ready now' },
  etaPrefix: { zh: '预计就绪 ', en: 'ETA ' },
  etaNever: { zh: '缺少稳定产出', en: 'No positive income' },

  // Civics sections
  jobsSection: { zh: '公民工种分配', en: 'Citizen Jobs' },
  defaultJobLabel: { zh: '新生儿默认工种', en: 'Default Job' },
  artisanSection: { zh: '工匠自动打造配比', en: 'Artisan Craft Weights' },
  smelterSection: { zh: '高炉冶炼配置', en: 'Smelter Control' },
  smelterFuel: { zh: '燃烧燃料', en: 'Fuel Source' },
  smelterRatio: { zh: '铁增产 / 炼钢 分配', en: 'Iron Boost / Steel Smelt Split' },
  govSection: { zh: '税收与政体', en: 'Taxation & Government' },
  taxRate: { zh: '公民税率', en: 'Tax Rate' },
  militarySection: { zh: '常备军团与邻邦掠夺', en: 'Military & Rival Nations' },
  soldiers: { zh: '现役士兵', en: 'Soldiers' },
  wounded: { zh: '伤兵', en: 'Wounded' },
  armyPower: { zh: '战力评分', en: 'Army Rating' },
  raidSize: { zh: '出征兵力', en: 'Squad Size' },
  hireMerc: { zh: '招募雇佣兵', en: 'Hire Mercenary' },
  ambush: { zh: '突袭', en: 'Ambush' },
  raid: { zh: '掠夺', en: 'Raid' },
  siege: { zh: '围攻', en: 'Siege' },
  winChance: { zh: '胜率', en: 'Win' },

  // Market & Crates
  marketSection: { zh: '动态市场交易', en: 'Spot Market' },
  tradeRoutesSection: { zh: '自动贸易路线', en: 'Automated Trade Routes' },
  cratesSection: { zh: '货箱与集装箱统一调配', en: 'Crates & Containers Storage Manager' },
  buy: { zh: '买入', en: 'Buy' },
  sell: { zh: '卖出', en: 'Sell' },
  craftCrate: { zh: '制造货箱', en: 'Build Crate' },
  craftContainer: { zh: '制造集装箱', en: 'Build Container' },

  // Prestige (MAD & Ascension)
  madPanelTitle: { zh: '核威慑重启 · 相互保证毁灭 (MAD)', en: 'Mutual Assured Destruction (MAD)' },
  ascensionPanelTitle: { zh: '纪元飞升 · 生命大一统丰碑', en: 'Genesis & Wonder Ascension' },
  madButton: { zh: '纪元转生', en: 'Prestige Reset' },
  madConfirmTitle: { zh: '确认开启全新纪元？', en: 'Confirm Era Prestige Reset?' },
  madRewardEst: { zh: '本次转生预计收获质粒', en: 'Estimated Plasmids Earned' },
  challengeGenesTitle: { zh: '挑战基因（转生演化前生效）', en: 'Challenge Genes (Pre-Sentience)' },
  crisprLockedHint: {
    zh: '请先在科技树中研发【基因组测序与编辑】或在首次纪元转生后解锁跨周目基因强化！',
    en: 'Research Genetics & CRISPR (or complete a prestige reset) to spend Plasmids on permanent upgrades.',
  },

  // Settings Modal
  saveNow: { zh: '立即保存', en: 'Save Now' },
  exportSave: { zh: '导出存档码', en: 'Export Save' },
  importSave: { zh: '导入存档码', en: 'Import Save' },
  softReset: { zh: '本局软重置（保留质粒/成就）', en: 'Soft Reset Run (Keep Meta)' },
  hardReset: { zh: '清空全部进度', en: 'Hard Wipe All Data' },
  themeLabel: { zh: '界面主题', en: 'Theme' },
  langLabel: { zh: '显示语言', en: 'Language' },
  close: { zh: '关闭', en: 'Close' },
}
