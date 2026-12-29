import type {
  EvolutionUpgradeId,
  LocalizedText,
  ResourceCost,
  SpeciesId,
} from '../engine/types'

export interface EvolutionUpgradeDef {
  id: EvolutionUpgradeId
  name: LocalizedText
  desc: LocalizedText
  flavor: LocalizedText
  repeatable: boolean
  baseCost: ResourceCost
  creep?: number
  requires?: EvolutionUpgradeId[]
  requiresAny?: EvolutionUpgradeId[]
  excludes?: EvolutionUpgradeId[]
  unlocksSpecies?: SpeciesId
  triggersSentience?: boolean
}

export const EVOLUTION_ORDER: EvolutionUpgradeId[] = [
  'membrane',
  'organelles',
  'nucleus',
  'eukaryotic',
  'mitosis',
  'branch_phagocytosis',
  'branch_photosynthesis',
  'branch_saprotrophy',
  'multicellular',
  'nervous_system',
  'lineage_human',
  'lineage_feline',
  'lineage_avian',
  'lineage_dryad',
  'lineage_mycelian',
  'lineage_salamander',
  'sentience',
]

const METABOLIC_BRANCHES: EvolutionUpgradeId[] = [
  'branch_phagocytosis',
  'branch_photosynthesis',
  'branch_saprotrophy',
]

const LINEAGE_CHOICES: EvolutionUpgradeId[] = [
  'lineage_human',
  'lineage_feline',
  'lineage_avian',
  'lineage_dryad',
  'lineage_mycelian',
  'lineage_salamander',
]

export const EVOLUTION_UPGRADES: Record<EvolutionUpgradeId, EvolutionUpgradeDef> = {
  membrane: {
    id: 'membrane',
    name: { zh: '磷脂细胞膜', en: 'Cell Membrane' },
    desc: { zh: 'RNA 上限 +50，DNA 上限 +12。', en: '+50 RNA cap and +12 DNA cap.' },
    flavor: {
      zh: '一层脆弱的双分子膜在热泉旁闭合，将“自我”与浩瀚海洋分隔开来。',
      en: 'A fragile lipid boundary seals near the vents, dividing self from the sea.',
    },
    repeatable: true,
    baseCost: { rna: 8 },
    creep: 1.24,
  },
  organelles: {
    id: 'organelles',
    name: { zh: '细胞器', en: 'Organelles' },
    desc: { zh: '每座细胞器自动合成 +2.4 RNA/s。', en: 'Passively generates +2.4 RNA/s each.' },
    flavor: {
      zh: '特化的内部腔室开始协同运转，化学合成不再依赖偶然碰撞。',
      en: 'Specialized internal structures begin self-sustaining synthesis.',
    },
    repeatable: true,
    baseCost: { rna: 12 },
    creep: 1.22,
    requires: ['membrane'],
  },
  nucleus: {
    id: 'nucleus',
    name: { zh: '细胞核', en: 'Nucleus' },
    desc: {
      zh: 'DNA 上限 +35，自动消耗 1.5 RNA/s 转录为 +1.1 DNA/s。',
      en: '+35 DNA cap; converts 1.5 RNA/s into +1.1 DNA/s.',
    },
    flavor: {
      zh: '遗传蓝图被小心封装进核膜深处，复制误差骤降。',
      en: 'Genetic blueprints retreat behind a nuclear envelope, slashing copy errors.',
    },
    repeatable: true,
    baseCost: { rna: 28, dna: 8 },
    creep: 1.26,
    requires: ['organelles'],
  },
  eukaryotic: {
    id: 'eukaryotic',
    name: { zh: '真核细胞', en: 'Eukaryotic Cell' },
    desc: { zh: '解锁高级演化；RNA 与 DNA 自动产速 +35%。', en: 'Unlocks advanced evolution; +35% RNA & DNA output.' },
    flavor: {
      zh: '古老的共生吞噬催生了线粒体，生命迈向复杂化的第一级台阶。',
      en: 'Ancient endosymbiosis births mitochondria—the first leap toward complexity.',
    },
    repeatable: false,
    baseCost: { dna: 35 },
    requires: ['nucleus'],
  },
  mitosis: {
    id: 'mitosis',
    name: { zh: '有丝分裂', en: 'Mitosis' },
    desc: { zh: '细胞器与细胞核效率额外 +50%，并解锁营养谱系分化。', en: '+50% Organelle & Nucleus efficiency; unlocks metabolic branches.' },
    flavor: {
      zh: '精准的染色体分裂让生命得以指数级繁衍与试错。',
      en: 'Ordered chromosome division lets lineages multiply and experiment rapidly.',
    },
    repeatable: false,
    baseCost: { dna: 60 },
    requires: ['eukaryotic'],
  },
  branch_phagocytosis: {
    id: 'branch_phagocytosis',
    name: { zh: '吞噬演化（动物谱系）', en: 'Phagocytosis (Animalia)' },
    desc: {
      zh: '三选一谱系：通往智人、绒爪族或翼族。',
      en: 'Exclusive branch: leads to Human, Cath, or Avian species.',
    },
    flavor: {
      zh: '主动追逐并吞噬其他有机物，肌肉、感官与野心由此萌芽。',
      en: 'Pursuing and engulfing other organisms sparks muscle, senses, and ambition.',
    },
    repeatable: false,
    baseCost: { dna: 85 },
    requires: ['mitosis'],
    excludes: METABOLIC_BRANCHES.filter((b) => b !== 'branch_phagocytosis'),
  },
  branch_photosynthesis: {
    id: 'branch_photosynthesis',
    name: { zh: '光合演化（植物谱系）', en: 'Photosynthesis (Flora)' },
    desc: {
      zh: '三选一谱系：通往无需木材与胶合板的森灵族。',
      en: 'Exclusive branch: leads to the lumber-free Dryad species.',
    },
    flavor: {
      zh: '叶绿素捕获了第一缕恒星光子，大地将披上翡翠的呼吸。',
      en: 'Chlorophyll traps the first stellar photons, clothing the land in green.',
    },
    repeatable: false,
    baseCost: { dna: 85 },
    requires: ['mitosis'],
    excludes: METABOLIC_BRANCHES.filter((b) => b !== 'branch_photosynthesis'),
  },
  branch_saprotrophy: {
    id: 'branch_saprotrophy',
    name: { zh: '腐生与化能演化（真菌/熔岩谱系）', en: 'Chemosynthesis (Fungal/Thermal)' },
    desc: {
      zh: '三选一谱系：通往菌裔（被动供粮）或熔鳞族（免燃冶炼）。',
      en: 'Exclusive branch: leads to Mycelian (passive food) or Salamander (fuel-free smelters).',
    },
    flavor: {
      zh: '扎根于腐殖层与灼热地幔裂缝，于极端环境中锻造顽强生机。',
      en: 'Rooted in decay and thermal vents, forging resilience in harsh extremes.',
    },
    repeatable: false,
    baseCost: { dna: 85 },
    requires: ['mitosis'],
    excludes: METABOLIC_BRANCHES.filter((b) => b !== 'branch_saprotrophy'),
  },
  multicellular: {
    id: 'multicellular',
    name: { zh: '多细胞聚合', en: 'Multicellularity' },
    desc: { zh: 'RNA 与 DNA 上限 +60，自动产速 +40%。', en: '+60 RNA & DNA cap, +40% primordial output.' },
    flavor: {
      zh: '数以亿计的细胞放弃各自为战，分化出骨骼、表皮与脉络。',
      en: 'Billions of cells specialize into tissues, structure, and shared purpose.',
    },
    repeatable: false,
    baseCost: { dna: 115 },
    requiresAny: METABOLIC_BRANCHES,
  },
  nervous_system: {
    id: 'nervous_system',
    name: { zh: '中枢神经系统', en: 'Central Nervous System' },
    desc: { zh: '解锁具体种族演化方向，开启智慧之门。', en: 'Unlocks specific species lineage choices before Sentience.' },
    flavor: {
      zh: '电信号在突触间交织成网，记忆与因果推理首次出现于星球之上。',
      en: 'Bio-electric impulses weave memory and causal thought for the first time.',
    },
    repeatable: false,
    baseCost: { dna: 145 },
    requires: ['multicellular'],
  },
  lineage_human: {
    id: 'lineage_human',
    name: { zh: '演化分支：智人（均衡科研）', en: 'Lineage: Human (Balanced)' },
    desc: {
      zh: '定型为智人：知识 +12%、建筑递增 -0.005、士兵训练略慢。',
      en: 'Evolve into Humans: +12% Knowledge, -0.005 Cost Creep, slower troop training.',
    },
    flavor: {
      zh: '解放的双手握住燧石，双眼望向地平线之外的未知。',
      en: 'Freed hands grasp flint while eyes fix on horizons yet unseen.',
    },
    repeatable: false,
    baseCost: { dna: 175 },
    requires: ['nervous_system', 'branch_phagocytosis'],
    excludes: LINEAGE_CHOICES.filter((l) => l !== 'lineage_human'),
    unlocksSpecies: 'human',
  },
  lineage_feline: {
    id: 'lineage_feline',
    name: { zh: '演化分支：绒爪族（肉食猎手）', en: 'Lineage: Cath (Carnivore)' },
    desc: {
      zh: '定型为绒爪族：无农场/闲置即猎手、食物腐败需熏肉房、战力 +25%。',
      en: 'Evolve into Cath: no farms (idle citizens hunt), spoiling food, +25% army power.',
    },
    flavor: {
      zh: '竖瞳在暮色草原亮起，族群围绕篝火与猎物建立起尚武秩序。',
      en: 'Slit eyes glow at dusk as hunting prides forge a martial order.',
    },
    repeatable: false,
    baseCost: { dna: 175 },
    requires: ['nervous_system', 'branch_phagocytosis'],
    excludes: LINEAGE_CHOICES.filter((l) => l !== 'lineage_feline'),
    unlocksSpecies: 'feline',
  },
  lineage_avian: {
    id: 'lineage_avian',
    name: { zh: '演化分支：翼族（黏土商贸）', en: 'Lineage: Avian (Trade Winds)' },
    desc: {
      zh: '定型为翼族：无需水泥、黏土直接烧砖、贸易路线 +20%、基础仓储 -10%。',
      en: 'Evolve into Avians: no cement needed, clay bricks, +20% trade, -10% base caps.',
    },
    flavor: {
      zh: '羽翼乘着上升气流掠过峡谷，贸易信标在悬崖间彼此呼应。',
      en: 'Feathered wings ride canyon thermals, linking cliffside citadels by trade.',
    },
    repeatable: false,
    baseCost: { dna: 175 },
    requires: ['nervous_system', 'branch_phagocytosis'],
    excludes: LINEAGE_CHOICES.filter((l) => l !== 'lineage_avian'),
    unlocksSpecies: 'avian',
  },
  lineage_dryad: {
    id: 'lineage_dryad',
    name: { zh: '演化分支：森灵族（零木材/琥珀）', en: 'Lineage: Dryad (No Lumber)' },
    desc: {
      zh: '定型为森灵族：彻底移除木材与胶合板，采琥珀代石、晴天 +15%。',
      en: 'Evolve into Dryads: eliminates Lumber & Plywood, harvests Amber, +15% Sunny bonus.',
    },
    flavor: {
      zh: '古树的根须听见彼此的低语，森林本身苏醒为统一的文明。',
      en: 'Ancient roots answer one another as the forest awakens into civilization.',
    },
    repeatable: false,
    baseCost: { dna: 175 },
    requires: ['nervous_system', 'branch_photosynthesis'],
    excludes: LINEAGE_CHOICES.filter((l) => l !== 'lineage_dryad'),
    unlocksSpecies: 'dryad',
  },
  lineage_mycelian: {
    id: 'lineage_mycelian',
    name: { zh: '演化分支：菌裔（堆肥重工）', en: 'Lineage: Mycelian (Passive Food)' },
    desc: {
      zh: '定型为菌裔：无农夫、堆肥池被动产粮、工业设施 +25%、喜阴雨。',
      en: 'Evolve into Mycelians: passive food via Compost Heaps, +25% heavy industry.',
    },
    flavor: {
      zh: '地底数千公里的菌丝网联通成一座庞大而沉静的集体心智。',
      en: 'Miles of subterranean hyphae fuse into a patient, industrious collective.',
    },
    repeatable: false,
    baseCost: { dna: 175 },
    requires: ['nervous_system', 'branch_saprotrophy'],
    excludes: LINEAGE_CHOICES.filter((l) => l !== 'lineage_mycelian'),
    unlocksSpecies: 'mycelian',
  },
  lineage_salamander: {
    id: 'lineage_salamander',
    name: { zh: '演化分支：熔鳞族（免燃高炉）', en: 'Lineage: Salamander (Forge Breath)' },
    desc: {
      zh: '定型为熔鳞族：冶炼厂免燃料且炼钢 +25%、采岩纤代木、冬季畏寒。',
      en: 'Evolve into Salamanders: fuel-free smelters (+25% steel), fireproof scales, cold-blooded.',
    },
    flavor: {
      zh: '黑曜石裂谷中腾起炽热吐息，它们天生便与熔炉为伴。',
      en: 'Fiery breath rises from basalt rifts—born masters of the forge.',
    },
    repeatable: false,
    baseCost: { dna: 175 },
    requires: ['nervous_system', 'branch_saprotrophy'],
    excludes: LINEAGE_CHOICES.filter((l) => l !== 'lineage_salamander'),
    unlocksSpecies: 'salamander',
  },
  sentience: {
    id: 'sentience',
    name: { zh: '智慧觉醒（进入文明纪元）', en: 'Sentience (Enter Civilization)' },
    desc: {
      zh: '点燃文明第一束星火！结束原始演化阶段，建立定居点并开启城建、科技与市政。',
      en: 'Ignite the spark of civilization! Leave the primordial stage and found your settlement.',
    },
    flavor: {
      zh: '某个普通的夜晚，一位先驱抬头凝望星河，第一次问出了“我们是谁”。',
      en: 'On an ordinary night, one pioneer looked at the stars and asked, "Who are we?"',
    },
    repeatable: false,
    baseCost: { dna: 210 },
    requiresAny: LINEAGE_CHOICES,
    triggersSentience: true,
  },
}
