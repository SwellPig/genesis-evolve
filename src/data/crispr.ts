import type {
  AchievementId,
  ChallengeGeneId,
  CrisprId,
  LocalizedText,
  SpeciesId,
} from '../engine/types'

export interface CrisprDef {
  id: CrisprId
  name: LocalizedText
  desc: LocalizedText
  cost: number // Plasmids
  requires?: CrisprId[]
}

export const CRISPR_ORDER: CrisprId[] = [
  'rapid_genesis',
  'spatial_reasoning',
  'architect_queue',
  'creep_1',
  'artificer',
  'hardened_genes',
  'unlocked_mastery',
  'trade_federation',
  'creep_2',
  'efficiency_grid',
  'ancestral_memory',
  'creep_3',
]

export const CRISPR_UPGRADES: Record<CrisprId, CrisprDef> = {
  rapid_genesis: {
    id: 'rapid_genesis',
    name: { zh: '加速原初演化', en: 'Accelerated Genesis' },
    desc: { zh: '原始演化阶段的 RNA 与 DNA 采集及自动产速永久 +100%。', en: 'Permanently doubles RNA & DNA gain during the Primordial stage.' },
    cost: 25,
  },
  spatial_reasoning: {
    id: 'spatial_reasoning',
    name: { zh: '空间推理', en: 'Spatial Reasoning' },
    desc: { zh: '你持有的活跃质粒不再仅加产速，还会同步按比例扩大所有资源仓储上限！', en: 'Active Plasmids also multiply all resource storage caps!' },
    cost: 40,
  },
  architect_queue: {
    id: 'architect_queue',
    name: { zh: '蓝图规划列队', en: 'Architect Queue' },
    desc: { zh: '建造/研究队列上限从 3 格永久扩展至 10 格。', en: 'Expands Build & Research Queue capacity from 3 to 10 slots.' },
    cost: 35,
  },
  creep_1: {
    id: 'creep_1',
    name: { zh: '基因微调 I（降递增）', en: 'Cost Creep I' },
    desc: { zh: '永久降低所有建筑的成本递增系数 -0.01（极高性价比核心天赋）。', en: 'Permanently reduces all building Cost Creep by 0.01.' },
    cost: 55,
  },
  artificer: {
    id: 'artificer',
    name: { zh: '精湛工艺基因', en: 'Artificer' },
    desc: { zh: '工匠被动合成产率永久 +60%，手工合成产出 +25%。', en: '+60% Artisan passive crafting speed and +25% manual craft yield.' },
    cost: 50,
  },
  hardened_genes: {
    id: 'hardened_genes',
    name: { zh: '硬化挑战基因', en: 'Hardened Genes' },
    desc: { zh: '解锁【挑战基因】系统：转生前可主动勾选 1–4 项限制，赢取高星级成就与更高精通度！', en: 'Unlocks Challenge Genes (1★–4★ runs) for higher Mastery rewards.' },
    cost: 45,
  },
  unlocked_mastery: {
    id: 'unlocked_mastery',
    name: { zh: '精通觉醒', en: 'Unlocked Mastery' },
    desc: { zh: '激活成就【精通度 (Mastery)】全局产速倍率：每颗成就星永久提供 +1.25% 全局产能！', en: 'Activates Achievement Mastery: +1.25% global output per earned achievement star!' },
    cost: 60,
    requires: ['hardened_genes'],
  },
  trade_federation: {
    id: 'trade_federation',
    name: { zh: '跨纪元商盟', en: 'Trade Federation' },
    desc: { zh: '解锁贸易路线后额外赠送 +3 条基础路线，且市场滑点减半。', en: '+3 base Trade Routes and halved market price impact.' },
    cost: 70,
  },
  creep_2: {
    id: 'creep_2',
    name: { zh: '基因微调 II（降递增）', en: 'Cost Creep II' },
    desc: { zh: '再次永久降低所有建筑成本递增系数 -0.01。', en: 'Further reduces building Cost Creep by 0.01.' },
    cost: 120,
    requires: ['creep_1'],
  },
  efficiency_grid: {
    id: 'efficiency_grid',
    name: { zh: '超导智能电网', en: 'Smart Grid' },
    desc: { zh: '所有耗电建筑的实际电力需求永久降低 20%（向上保留 1 位小数）。', en: 'Permanently reduces power draw of all powered buildings by 20%.' },
    cost: 110,
  },
  ancestral_memory: {
    id: 'ancestral_memory',
    name: { zh: '先祖血脉记忆', en: 'Ancestral Memory' },
    desc: { zh: '大幅强化【狂热信仰】先祖传承：同时保留人类学一半的知识与税收加成。', en: 'Enhances Fanaticism heritage with half of Anthropology science & tax bonuses.' },
    cost: 140,
    requires: ['unlocked_mastery'],
  },
  creep_3: {
    id: 'creep_3',
    name: { zh: '基因微调 III（终极优化）', en: 'Cost Creep III' },
    desc: { zh: '第三次永久降低所有建筑成本递增系数 -0.01（累计 -0.03）。', en: 'Third tier of building Cost Creep reduction (-0.01, total -0.03).' },
    cost: 240,
    requires: ['creep_2'],
  },
}

export interface ChallengeGeneDef {
  id: ChallengeGeneId
  name: LocalizedText
  desc: LocalizedText
}

export const CHALLENGE_GENES: ChallengeGeneDef[] = [
  {
    id: 'no_free_trade',
    name: { zh: '禁绝自由贸易', en: 'No Free Trade' },
    desc: { zh: '禁用市场手动买卖，只能依靠自动贸易路线调剂资源。', en: 'Disables manual Market buying/selling; rely on Trade Routes only.' },
  },
  {
    id: 'no_manual_craft',
    name: { zh: '禁绝手工打造', en: 'No Manual Crafting' },
    desc: { zh: '禁用手动合成按钮，所有精炼材料必须交由手工作坊工匠生产。', en: 'Disables manual crafting; Artisans must produce all crafted goods.' },
  },
  {
    id: 'no_plasmid_boost',
    name: { zh: '质粒增产抑制', en: 'No Starting Plasmids' },
    desc: { zh: '本局禁用质粒自带的全局产速加成（空间推理的仓储加成仍保留）。', en: 'Disables passive Plasmid production boost for this run.' },
  },
  {
    id: 'junk_gene',
    name: { zh: '冗余垃圾基因', en: 'Junk Gene' },
    desc: { zh: '本局所有建筑的成本递增系数额外 +0.01。', en: 'Increases all building Cost Creep by +0.01 for this run.' },
  },
]

export interface AchievementDef {
  id: AchievementId
  name: LocalizedText
  desc: LocalizedText
  category: 'milestone' | 'species' | 'feat'
  speciesId?: SpeciesId
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_sentience',
    name: { zh: '文明第一缕星火', en: 'First Spark' },
    desc: { zh: '完成原始演化阶段，达成智慧觉醒。', en: 'Complete Primordial Evolution and reach Sentience.' },
    category: 'milestone',
  },
  {
    id: 'first_steel',
    name: { zh: '钢铁意志', en: 'Age of Steel' },
    desc: { zh: '通过高炉冶炼出第一批工业钢材。', en: 'Smelt your first batch of industrial Steel.' },
    category: 'milestone',
  },
  {
    id: 'first_power',
    name: { zh: '点亮万家灯火', en: 'Electrification' },
    desc: { zh: '建立电力网络并达成正电力产出。', en: 'Establish a Power Grid with positive power generation.' },
    category: 'milestone',
  },
  {
    id: 'first_raid',
    name: { zh: '初试锋芒', en: 'First Spoils' },
    desc: { zh: '在对邻邦势力的军事突袭中取得胜利。', en: 'Win your first military raid against a rival nation.' },
    category: 'milestone',
  },
  {
    id: 'population_50',
    name: { zh: '城邦初成', en: 'Rising City-State' },
    desc: { zh: '单局人口达到 50 名公民。', en: 'Reach a population of 50 citizens in a single run.' },
    category: 'milestone',
  },
  {
    id: 'population_120',
    name: { zh: '百万都会', en: 'Metropolis' },
    desc: { zh: '单局人口达到 120 名公民。', en: 'Reach a population of 120 citizens in a single run.' },
    category: 'milestone',
  },
  {
    id: 'millionaire',
    name: { zh: '富甲一方', en: 'Treasury Tycoon' },
    desc: { zh: '资金储备突破 25,000。', en: 'Hold at least 25,000 Funds at once.' },
    category: 'milestone',
  },
  {
    id: 'knowledge_50k',
    name: { zh: '大图书馆纪元', en: 'Grand Archive' },
    desc: { zh: '单局累计投入科研知识突破 50,000。', en: 'Spend 50,000 cumulative Knowledge in a single run.' },
    category: 'milestone',
  },
  {
    id: 'mad_first',
    name: { zh: '相互保证毁灭', en: 'Second Dawn' },
    desc: { zh: '首次完成 MAD 核威慑一层转生并收获质粒。', en: 'Complete your first MAD Prestige Reset.' },
    category: 'milestone',
  },
  {
    id: 'crispr_pioneer',
    name: { zh: '基因架构师', en: 'Gene Architect' },
    desc: { zh: '累计解锁至少 4 项 CRISPR 永久基因强化。', en: 'Purchase at least 4 permanent CRISPR upgrades.' },
    category: 'milestone',
  },
  {
    id: 'mad_human',
    name: { zh: '智人终章', en: 'Human Extinction' },
    desc: { zh: '使用【智人】完成一次 MAD 转生。', en: 'Complete a MAD reset as Human.' },
    category: 'species',
    speciesId: 'human',
  },
  {
    id: 'mad_feline',
    name: { zh: '绒爪终章', en: 'Cath Extinction' },
    desc: { zh: '使用【绒爪族】完成一次纪元转生。', en: 'Complete a prestige reset as Cath.' },
    category: 'species',
    speciesId: 'feline',
  },
  {
    id: 'mad_wolfkin',
    name: { zh: '苍狼终章', en: 'Wolfkin Chronicle' },
    desc: { zh: '使用【苍狼族】完成一次纪元转生。', en: 'Complete a prestige reset as Wolfkin.' },
    category: 'species',
    speciesId: 'wolfkin',
  },
  {
    id: 'mad_ursine',
    name: { zh: '磐熊终章', en: 'Ursine Chronicle' },
    desc: { zh: '使用【磐熊族】完成一次纪元转生。', en: 'Complete a prestige reset as Ursine.' },
    category: 'species',
    speciesId: 'ursine',
  },
  {
    id: 'mad_dryad',
    name: { zh: '森灵终章', en: 'Dryad Extinction' },
    desc: { zh: '使用【森灵族】完成一次纪元转生。', en: 'Complete a prestige reset as Dryad.' },
    category: 'species',
    speciesId: 'dryad',
  },
  {
    id: 'mad_mycelian',
    name: { zh: '菌裔终章', en: 'Mycelian Extinction' },
    desc: { zh: '使用【菌裔】完成一次纪元转生。', en: 'Complete a prestige reset as Mycelian.' },
    category: 'species',
    speciesId: 'mycelian',
  },
  {
    id: 'mad_avian',
    name: { zh: '翼族终章', en: 'Avian Extinction' },
    desc: { zh: '使用【翼族】完成一次纪元转生。', en: 'Complete a prestige reset as Avian.' },
    category: 'species',
    speciesId: 'avian',
  },
  {
    id: 'mad_salamander',
    name: { zh: '熔鳞终章', en: 'Salamander Extinction' },
    desc: { zh: '使用【熔鳞族】完成一次纪元转生。', en: 'Complete a prestige reset as Salamander.' },
    category: 'species',
    speciesId: 'salamander',
  },
  {
    id: 'species_collector_3',
    name: { zh: '演化博览（3种）', en: 'Biodiversity I' },
    desc: { zh: '累计使用 3 个不同种族完成纪元转生。', en: 'Complete prestige resets with 3 distinct species.' },
    category: 'feat',
  },
  {
    id: 'species_collector_6',
    name: { zh: '万象谱系大师（6种）', en: 'Full Genesis' },
    desc: { zh: '累计使用至少 6 个不同种族完成纪元转生！', en: 'Complete prestige resets with at least 6 distinct species!' },
    category: 'feat',
  },
  {
    id: 'frontier_empire',
    name: { zh: '大陆霸主', en: 'Continental Empire' },
    desc: { zh: '在 5×5 世界领土图中占领至少 15 格领土。', en: 'Claim at least 15 tiles on the 5×5 Continental Frontier map.' },
    category: 'feat',
  },
  {
    id: 'wonder_builder',
    name: { zh: '世界奇观缔造者', en: 'Wonder Architect' },
    desc: { zh: '单局兴建至少 4 座世界奇观。', en: 'Construct at least 4 World Wonders in a single run.' },
    category: 'feat',
  },
  {
    id: 'apex_mutant',
    name: { zh: '终极奇美拉血脉', en: 'Apex Chimera' },
    desc: { zh: '在单局血脉演化工坊中激活至少 5 项实时基因突变。', en: 'Activate at least 5 live bloodline mutations in a single run.' },
    category: 'feat',
  },
  {
    id: 'peaceful_ascension',
    name: { zh: '生命大一统飞升', en: 'Genesis Ascension' },
    desc: { zh: '建成【生命大一统丰碑】并通过和平文化与基因飞升完成转生！', en: 'Complete a peaceful Genesis Ascension reset via the Genesis Monument!' },
    category: 'feat',
  },
  {
    id: 'pacifist_mad',
    name: { zh: '鸽派纪元', en: 'Pacifist Deterrence' },
    desc: { zh: '全程未对邻邦发动任何军事进攻，达成纪元转生。', en: 'Complete a prestige reset without attacking rival nations.' },
    category: 'feat',
  },
  {
    id: 'warmonger',
    name: { zh: '铁血征伐者', en: 'Iron Conqueror' },
    desc: { zh: '单局赢得 15 次军事突袭或围攻胜利。', en: 'Win 15 military raids or sieges in a single run.' },
    category: 'feat',
  },
]

export const ACHIEVEMENT_MAP: Record<AchievementId, AchievementDef> = Object.fromEntries(
  ACHIEVEMENTS.map((a) => [a.id, a])
) as Record<AchievementId, AchievementDef>
