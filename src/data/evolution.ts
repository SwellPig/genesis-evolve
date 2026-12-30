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
  'lineage_wolfkin',
  'lineage_ursine',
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
  'lineage_wolfkin',
  'lineage_ursine',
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
    desc: { zh: 'RNA 上限 +40，DNA 上限 +10（扩仓必备）。', en: '+40 RNA cap and +10 DNA cap.' },
    flavor: {
      zh: '一层脆弱的双分子膜在热泉旁闭合，将“自我”与浩瀚海洋分隔开来。',
      en: 'A fragile lipid boundary seals near the vents, dividing self from the sea.',
    },
    repeatable: true,
    baseCost: { rna: 15 },
    creep: 1.32,
  },
  organelles: {
    id: 'organelles',
    name: { zh: '细胞器', en: 'Organelles' },
    desc: { zh: '每座细胞器自动合成 +0.85 RNA/s（供养细胞核转录）。', en: 'Passively generates +0.85 RNA/s each to feed Nuclei.' },
    flavor: {
      zh: '特化的内部腔室开始协同运转，化学合成不再依赖偶然碰撞。',
      en: 'Specialized internal structures begin self-sustaining synthesis.',
    },
    repeatable: true,
    baseCost: { rna: 24 },
    creep: 1.28,
    requires: ['membrane'],
  },
  nucleus: {
    id: 'nucleus',
    name: { zh: '细胞核', en: 'Nucleus' },
    desc: {
      zh: 'DNA 上限 +32；持续消耗 -1.10 RNA/s 转录为 +0.48 DNA/s（注意避免把 RNA 抽干）。',
      en: '+32 DNA cap; burns -1.10 RNA/s into +0.48 DNA/s (keep Organelles ahead!).',
    },
    flavor: {
      zh: '遗传蓝图被小心封装进核膜深处，复制误差骤降。',
      en: 'Genetic blueprints retreat behind a nuclear envelope, slashing copy errors.',
    },
    repeatable: true,
    baseCost: { rna: 48, dna: 12 },
    creep: 1.32,
    requires: ['organelles'],
  },
  eukaryotic: {
    id: 'eukaryotic',
    name: { zh: '真核细胞', en: 'Eukaryotic Cell' },
    desc: { zh: '解锁高级演化；RNA 与 DNA 自动合成效率 +25%。', en: 'Unlocks advanced evolution; +25% RNA & DNA efficiency.' },
    flavor: {
      zh: '古老的共生吞噬催生了线粒体，生命迈向复杂化的第一级台阶。',
      en: 'Ancient endosymbiosis births mitochondria—the first leap toward complexity.',
    },
    repeatable: false,
    baseCost: { dna: 45 },
    requires: ['nucleus'],
  },
  mitosis: {
    id: 'mitosis',
    name: { zh: '有丝分裂', en: 'Mitosis' },
    desc: { zh: '细胞器与细胞核效率额外 +30%，并解锁营养谱系分化。', en: '+30% Organelle & Nucleus efficiency; unlocks metabolic branches.' },
    flavor: {
      zh: '精准的染色体分裂让生命得以指数级繁衍与试错。',
      en: 'Ordered chromosome division lets lineages multiply and experiment rapidly.',
    },
    repeatable: false,
    baseCost: { dna: 80 },
    requires: ['eukaryotic'],
  },
  branch_phagocytosis: {
    id: 'branch_phagocytosis',
    name: { zh: '吞噬演化（人型 / 走兽 / 飞禽谱系）', en: 'Phagocytosis (Human & Beasts)' },
    desc: {
      zh: '三选一谱系：通往【智人】【苍狼族】【磐熊族】【绒爪族】或【翼族】。',
      en: 'Exclusive branch: leads to Human, Wolfkin, Ursine, Cath, or Avian.',
    },
    flavor: {
      zh: '主动追逐并吞噬其他有机物，骨骼、利爪、羽翼与智慧由此萌芽。',
      en: 'Pursuing other organisms sparks bone, claw, wing, and ambition.',
    },
    repeatable: false,
    baseCost: { dna: 120 },
    requires: ['mitosis'],
    excludes: METABOLIC_BRANCHES.filter((b) => b !== 'branch_phagocytosis'),
  },
  branch_photosynthesis: {
    id: 'branch_photosynthesis',
    name: { zh: '光合演化（植灵谱系）', en: 'Photosynthesis (Flora)' },
    desc: {
      zh: '三选一谱系：通往无需木材与胶合板的【森灵族】。',
      en: 'Exclusive branch: leads to the lumber-free Dryad species.',
    },
    flavor: {
      zh: '叶绿素捕获了第一缕恒星光子，大地将披上翡翠的呼吸。',
      en: 'Chlorophyll traps the first stellar photons, clothing the land in green.',
    },
    repeatable: false,
    baseCost: { dna: 120 },
    requires: ['mitosis'],
    excludes: METABOLIC_BRANCHES.filter((b) => b !== 'branch_photosynthesis'),
  },
  branch_saprotrophy: {
    id: 'branch_saprotrophy',
    name: { zh: '腐生与热泉演化（菌灵 / 龙兽谱系）', en: 'Chemosynthesis (Fungal & Draconic)' },
    desc: {
      zh: '三选一谱系：通往【菌裔】（被动供粮）或【熔鳞族】（免燃龙炎高炉）。',
      en: 'Exclusive branch: leads to Mycelian (passive food) or Salamander (fuel-free smelters).',
    },
    flavor: {
      zh: '扎根于腐殖层与灼热地幔裂缝，于极端环境中锻造顽强生机。',
      en: 'Rooted in decay and thermal vents, forging resilience in harsh extremes.',
    },
    repeatable: false,
    baseCost: { dna: 120 },
    requires: ['mitosis'],
    excludes: METABOLIC_BRANCHES.filter((b) => b !== 'branch_saprotrophy'),
  },
  multicellular: {
    id: 'multicellular',
    name: { zh: '多细胞聚合', en: 'Multicellularity' },
    desc: { zh: 'RNA 与 DNA 上限各 +60，原初合成速度 +25%。', en: '+60 RNA & DNA cap, +25% primordial output.' },
    flavor: {
      zh: '数以亿计的细胞放弃各自为战，分化出骨骼、利齿、毛皮与脉络。',
      en: 'Billions of cells specialize into tissues, structure, and shared purpose.',
    },
    repeatable: false,
    baseCost: { dna: 165 },
    requiresAny: METABOLIC_BRANCHES,
  },
  nervous_system: {
    id: 'nervous_system',
    name: { zh: '中枢神经系统', en: 'Central Nervous System' },
    desc: { zh: '解锁最终种族形态分化（成人、成兽或灵裔），开启智慧之门。', en: 'Unlocks species morphology choices (Human, Beast, or Spirit) before Sentience.' },
    flavor: {
      zh: '电信号在突触间交织成网，记忆、语言与因果推理首次出现于星球之上。',
      en: 'Bio-electric impulses weave memory and causal thought for the first time.',
    },
    repeatable: false,
    baseCost: { dna: 210 },
    requires: ['multicellular'],
  },
  lineage_human: {
    id: 'lineage_human',
    name: { zh: '演化形态：智人（人型 · 科研基建）', en: 'Morph: Human (Balanced Scholar)' },
    desc: {
      zh: '演化为直立智人：知识 +12%、建筑递增 -0.005、士兵训练略慢。',
      en: 'Evolve into Humans: +12% Knowledge, -0.005 Cost Creep, slower troop training.',
    },
    flavor: {
      zh: '解放的双手握住燧石，双眼望向地平线之外的未知。',
      en: 'Freed hands grasp flint while eyes fix on horizons yet unseen.',
    },
    repeatable: false,
    baseCost: { dna: 255 },
    requires: ['nervous_system', 'branch_phagocytosis'],
    excludes: LINEAGE_CHOICES.filter((l) => l !== 'lineage_human'),
    unlocksSpecies: 'human',
  },
  lineage_wolfkin: {
    id: 'lineage_wolfkin',
    name: { zh: '演化形态：苍狼族（兽型 · 拓荒群猎）', en: 'Morph: Wolfkin (Frontier Pack)' },
    desc: {
      zh: '演化为苍狼兽族：领土勘探费 -35%、每格领土 +1% 全产能、清剿巨兽 +35% 基因原液！',
      en: 'Evolve into Wolfkin: -35% map exploration cost, +1% output per tile, +35% Beast Lair Mutagen!',
    },
    flavor: {
      zh: '苍原之上狼嚎贯野，斥候骑手与猎群以风的速度丈量整座大陆。',
      en: 'Howls echo across the steppe as scouts and war-packs claim the continent.',
    },
    repeatable: false,
    baseCost: { dna: 255 },
    requires: ['nervous_system', 'branch_phagocytosis'],
    excludes: LINEAGE_CHOICES.filter((l) => l !== 'lineage_wolfkin'),
    unlocksSpecies: 'wolfkin',
  },
  lineage_ursine: {
    id: 'lineage_ursine',
    name: { zh: '演化形态：磐熊族（兽型 · 巨力奇观）', en: 'Morph: Ursine (Titan Builder)' },
    desc: {
      zh: '演化为磐熊巨兽：全仓储上限 +30%、矿石采掘 +25%、奇观成本 -12%、冬季冬眠免饥荒！',
      en: 'Evolve into Ursine: +30% storage caps, +25% stone/ore, -12% Wonder costs, winter hibernation!',
    },
    flavor: {
      zh: '如岩峰般矗立的巨兽肩扛花岗岩，立誓筑起跨越千年的不朽奇观。',
      en: 'Mountain-shouldered titans hoist granite blocks to raise timeless wonders.',
    },
    repeatable: false,
    baseCost: { dna: 255 },
    requires: ['nervous_system', 'branch_phagocytosis'],
    excludes: LINEAGE_CHOICES.filter((l) => l !== 'lineage_ursine'),
    unlocksSpecies: 'ursine',
  },
  lineage_feline: {
    id: 'lineage_feline',
    name: { zh: '演化形态：绒爪族（兽型 · 肉食猎手）', en: 'Morph: Cath (Carnivore)' },
    desc: {
      zh: '演化为绒爪猫兽：无农场/闲置即猎手、食物腐败需熏肉房、战力 +25%。',
      en: 'Evolve into Cath: no farms (idle citizens hunt), spoiling food, +25% army power.',
    },
    flavor: {
      zh: '竖瞳在暮色草原亮起，族群围绕篝火与猎物建立起尚武秩序。',
      en: 'Slit eyes glow at dusk as hunting prides forge a martial order.',
    },
    repeatable: false,
    baseCost: { dna: 255 },
    requires: ['nervous_system', 'branch_phagocytosis'],
    excludes: LINEAGE_CHOICES.filter((l) => l !== 'lineage_feline'),
    unlocksSpecies: 'feline',
  },
  lineage_avian: {
    id: 'lineage_avian',
    name: { zh: '演化形态：翼族（羽兽 · 黏土商贸）', en: 'Morph: Avian (Trade Winds)' },
    desc: {
      zh: '演化为翼族飞禽：无需水泥、黏土直接烧砖、贸易路线 +20%、基础仓储 -10%。',
      en: 'Evolve into Avians: no cement needed, clay bricks, +20% trade, -10% base caps.',
    },
    flavor: {
      zh: '羽翼乘着上升气流掠过峡谷，贸易信标在悬崖间彼此呼应。',
      en: 'Feathered wings ride canyon thermals, linking cliffside citadels by trade.',
    },
    repeatable: false,
    baseCost: { dna: 255 },
    requires: ['nervous_system', 'branch_phagocytosis'],
    excludes: LINEAGE_CHOICES.filter((l) => l !== 'lineage_avian'),
    unlocksSpecies: 'avian',
  },
  lineage_dryad: {
    id: 'lineage_dryad',
    name: { zh: '演化形态：森灵族（植灵 · 零木材）', en: 'Morph: Dryad (No Lumber)' },
    desc: {
      zh: '演化为森灵族：彻底移除木材与胶合板，采琥珀代石、晴天 +15%。',
      en: 'Evolve into Dryads: eliminates Lumber & Plywood, harvests Amber, +15% Sunny bonus.',
    },
    flavor: {
      zh: '古树的根须听见彼此的低语，森林本身苏醒为统一的文明。',
      en: 'Ancient roots answer one another as the forest awakens into civilization.',
    },
    repeatable: false,
    baseCost: { dna: 255 },
    requires: ['nervous_system', 'branch_photosynthesis'],
    excludes: LINEAGE_CHOICES.filter((l) => l !== 'lineage_dryad'),
    unlocksSpecies: 'dryad',
  },
  lineage_mycelian: {
    id: 'lineage_mycelian',
    name: { zh: '演化形态：菌裔（菌灵 · 堆肥重工）', en: 'Morph: Mycelian (Passive Food)' },
    desc: {
      zh: '演化为菌裔：无农夫、堆肥池被动产粮、工业设施 +25%、喜阴雨。',
      en: 'Evolve into Mycelians: passive food via Compost Heaps, +25% heavy industry.',
    },
    flavor: {
      zh: '地底数千公里的菌丝网联通成一座庞大而沉静的集体心智。',
      en: 'Miles of subterranean hyphae fuse into a patient, industrious collective.',
    },
    repeatable: false,
    baseCost: { dna: 255 },
    requires: ['nervous_system', 'branch_saprotrophy'],
    excludes: LINEAGE_CHOICES.filter((l) => l !== 'lineage_mycelian'),
    unlocksSpecies: 'mycelian',
  },
  lineage_salamander: {
    id: 'lineage_salamander',
    name: { zh: '演化形态：熔鳞族（龙兽 · 免燃高炉）', en: 'Morph: Salamander (Forge Breath)' },
    desc: {
      zh: '演化为熔鳞龙兽：冶炼厂免燃料且炼钢 +25%、采岩纤代木、冬季畏寒。',
      en: 'Evolve into Salamanders: fuel-free smelters (+25% steel), fireproof scales, cold-blooded.',
    },
    flavor: {
      zh: '黑曜石裂谷中腾起炽热吐息，它们天生便与熔炉为伴。',
      en: 'Fiery breath rises from basalt rifts—born masters of the forge.',
    },
    repeatable: false,
    baseCost: { dna: 255 },
    requires: ['nervous_system', 'branch_saprotrophy'],
    excludes: LINEAGE_CHOICES.filter((l) => l !== 'lineage_salamander'),
    unlocksSpecies: 'salamander',
  },
  sentience: {
    id: 'sentience',
    name: { zh: '智慧觉醒（开启文明纪元与世界版图）', en: 'Sentience (Found Civilization)' },
    desc: {
      zh: '点燃文明第一束星火！注意备好粮仓抵御首个严冬，规划人口拥挤与工种配比！',
      en: 'Ignite civilization! Prepare granaries for your first harsh Winter and balance crowding carefully.',
    },
    flavor: {
      zh: '某个普通的夜晚，一位先驱抬头凝望星河，第一次在岩壁上刻下族群的名字。',
      en: 'On an ordinary night, a pioneer gazed at the stars and carved their tribe’s name in stone.',
    },
    repeatable: false,
    baseCost: { dna: 300 },
    requiresAny: LINEAGE_CHOICES,
    triggersSentience: true,
  },
}
