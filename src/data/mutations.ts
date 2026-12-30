import type { LocalizedText, MutationId, TraitId } from '../engine/types'

export type MutationBranch = 'beast' | 'mind' | 'bio' | 'chimera'

export interface MutationDef {
  id: MutationId
  branch: MutationBranch
  name: LocalizedText
  desc: LocalizedText
  mutagenCost: number
  requires?: MutationId
  grantsTrait?: TraitId
}

export const MUTATION_ORDER: MutationId[] = [
  // Primal Beast
  'feral_senses',
  'apex_musculature',
  'armored_carapace',
  // Sapient Mind
  'synaptic_density',
  'collective_memory',
  'architect_instinct',
  // Bio-Adaptation
  'thermal_homeostasis',
  'rapid_metabolism',
  'symbiotic_flora',
  // Chimera Cross-Species Splicing
  'splice_forge_breath',
  'splice_windborne',
  'splice_toxic_resilient',
]

export const MUTATION_BRANCH_LABELS: Record<MutationBranch, LocalizedText> = {
  beast: { zh: '兽性强化（利爪与体魄）', en: 'Primal Beast' },
  mind: { zh: '智识飞跃（脑容量与宏构）', en: 'Sapient Mind' },
  bio: { zh: '生态演化（恒温与繁衍）', en: 'Bio-Adaptation' },
  chimera: { zh: '跨物种血脉嫁接（奇美拉基因）', en: 'Chimera Splicing' },
}

export const MUTATIONS: Record<MutationId, MutationDef> = {
  feral_senses: {
    id: 'feral_senses',
    branch: 'beast',
    name: { zh: '敏锐兽觉', en: 'Feral Senses' },
    desc: { zh: '领土探索费用 -25%，食物与狩猎产出 +18%。', en: '-25% Frontier scouting cost and +18% Food output.' },
    mutagenCost: 22,
  },
  apex_musculature: {
    id: 'apex_musculature',
    branch: 'beast',
    name: { zh: '顶级肌束纤维', en: 'Apex Musculature' },
    desc: { zh: '伐木、采石、矿工体力产出 +22%，军队战力 +20%。', en: '+22% manual extraction (Lumber/Stone/Ore) and +20% Army rating.' },
    mutagenCost: 45,
    requires: 'feral_senses',
  },
  armored_carapace: {
    id: 'armored_carapace',
    branch: 'beast',
    name: { zh: '角质骨甲覆体', en: 'Armored Carapace' },
    desc: { zh: '作战伤亡降低 35%，军队战力再 +30%，建筑递增 -0.004。', en: '-35% battle casualties, +30% Army rating, -0.004 Cost Creep.' },
    mutagenCost: 85,
    requires: 'apex_musculature',
  },
  synaptic_density: {
    id: 'synaptic_density',
    branch: 'mind',
    name: { zh: '神经突触密化', en: 'Synaptic Density' },
    desc: { zh: '全局知识产速 +22%，知识仓储上限 +20%。', en: '+22% global Knowledge rate and +20% Knowledge cap.' },
    mutagenCost: 25,
  },
  collective_memory: {
    id: 'collective_memory',
    branch: 'mind',
    name: { zh: '血脉集体记忆', en: 'Collective Memory' },
    desc: { zh: '教授、科学家与工匠效率额外 +30%。', en: '+30% Professor, Scientist, and Artisan output.' },
    mutagenCost: 52,
    requires: 'synaptic_density',
  },
  architect_instinct: {
    id: 'architect_instinct',
    branch: 'mind',
    name: { zh: '宏构几何本能', en: 'Architect Instinct' },
    desc: { zh: '世界奇观建造成本 -15%，全局所有资源仓储上限 +22%！', en: '-15% World Wonder costs and +22% all storage caps!' },
    mutagenCost: 90,
    requires: 'collective_memory',
  },
  thermal_homeostasis: {
    id: 'thermal_homeostasis',
    branch: 'bio',
    name: { zh: '双相恒温体魄', en: 'Thermal Homeostasis' },
    desc: { zh: '彻底免疫所有极端寒暑天气惩罚（畏寒/畏热失效），全天候 +8% 全局产速！', en: 'Negates all weather/seasonal trait penalties and grants +8% global output!' },
    mutagenCost: 28,
  },
  rapid_metabolism: {
    id: 'rapid_metabolism',
    branch: 'bio',
    name: { zh: '高速繁衍周期', en: 'Rapid Gestation' },
    desc: { zh: '人口增长速度 +60%，每座基础居所人口上限额外 +1！', en: '+60% population growth speed and +1 extra Pop cap per Basic Housing!' },
    mutagenCost: 50,
    requires: 'thermal_homeostasis',
  },
  symbiotic_flora: {
    id: 'symbiotic_flora',
    branch: 'bio',
    name: { zh: '皮下共生叶绿体', en: 'Symbiotic Chloroplasts' },
    desc: { zh: '公民粮食消耗永久降低 35%，士气额外 +8%！', en: '-35% citizen Food upkeep and +8% Morale!' },
    mutagenCost: 80,
    requires: 'rapid_metabolism',
  },
  splice_forge_breath: {
    id: 'splice_forge_breath',
    branch: 'chimera',
    name: { zh: '跨物种嫁接：龙炎吐息', en: 'Chimera Splice: Forge Breath' },
    desc: { zh: '直接赋予当前种族熔鳞族核心特质【龙炎吐息】：冶炼厂完全免燃料且炼钢 +25%！', en: 'Grants Salamander’s Forge Breath: fuel-free Smelters and +25% Steel!' },
    mutagenCost: 95,
    grantsTrait: 'forge_breath',
  },
  splice_windborne: {
    id: 'splice_windborne',
    branch: 'chimera',
    name: { zh: '跨物种嫁接：乘风羽翼', en: 'Chimera Splice: Windborne' },
    desc: { zh: '直接赋予当前种族翼族特质【乘风而行】：大风 +18% 产能、贸易路线吞吐 +20%！', en: 'Grants Avian’s Windborne: +18% Windy output and +20% Trade throughput!' },
    mutagenCost: 75,
    grantsTrait: 'windborne',
  },
  splice_toxic_resilient: {
    id: 'splice_toxic_resilient',
    branch: 'chimera',
    name: { zh: '跨物种嫁接：耐毒菌体', en: 'Chimera Splice: Toxic Resilient' },
    desc: { zh: '直接赋予当前种族菌裔特质【耐毒抗污】：水泥厂、冶炼厂与工厂产速 +25%！', en: 'Grants Mycelian’s Toxic Resilient: +25% Cement, Smelter, and Factory output!' },
    mutagenCost: 85,
    grantsTrait: 'toxic_resilient',
  },
}
