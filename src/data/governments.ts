import type { GovId, LocalizedText } from '../engine/types'

export interface GovDef {
  id: GovId
  name: LocalizedText
  desc: LocalizedText
  moraleMod: number // additive morale %
  taxMod: number // multiplier delta on tax revenue, e.g. +0.2 = +20%
  scienceMod: number // multiplier delta on knowledge
  craftMod: number // multiplier delta on crafting
  armyMod: number // multiplier delta on military rating
  faithMod: number // multiplier delta on faith bonus
  prodMod: number // global production delta
}

export const GOV_ORDER: GovId[] = [
  'tribalism',
  'autocracy',
  'democracy',
  'oligarchy',
  'theocracy',
  'technocracy',
]

export const GOVERNMENTS: Record<GovId, GovDef> = {
  tribalism: {
    id: 'tribalism',
    name: { zh: '部落酋长制', en: 'Tribalism' },
    desc: { zh: '原始氏族共议制度，无特殊增益亦无负面惩罚。', en: 'Traditional council rule with neutral modifiers.' },
    moraleMod: 0,
    taxMod: 0,
    scienceMod: 0,
    craftMod: 0,
    armyMod: 0,
    faithMod: 0,
    prodMod: 0,
  },
  autocracy: {
    id: 'autocracy',
    name: { zh: '军国专制', en: 'Autocracy' },
    desc: { zh: '军队战力 +30%、基础产能 +5%，但公民士气 -8%。适合前期高频掠夺。', en: '+30% Army rating, +5% base output, -8% Morale. Ideal for raiding.' },
    moraleMod: -8,
    taxMod: 0,
    scienceMod: -0.05,
    craftMod: 0,
    armyMod: 0.3,
    faithMod: 0,
    prodMod: 0.05,
  },
  democracy: {
    id: 'democracy',
    name: { zh: '议会民主', en: 'Democracy' },
    desc: { zh: '士气 +12%（艺人演出效果额外增强），全面提振和平生产，但军队战力 -10%。', en: '+12% Morale for booming civilian output; -10% Army rating.' },
    moraleMod: 12,
    taxMod: 0,
    scienceMod: 0.05,
    craftMod: 0,
    armyMod: -0.1,
    faithMod: 0,
    prodMod: 0,
  },
  oligarchy: {
    id: 'oligarchy',
    name: { zh: '商业寡头', en: 'Oligarchy' },
    desc: { zh: '税收与资金收入 +35%，允许维持更高税率，但士气 -5%。适合冲资金瓶颈。', en: '+35% Tax revenue for funding spikes; -5% Morale.' },
    moraleMod: -5,
    taxMod: 0.35,
    scienceMod: 0,
    craftMod: 0.08,
    armyMod: 0,
    faithMod: 0,
    prodMod: 0,
  },
  theocracy: {
    id: 'theocracy',
    name: { zh: '神权政体', en: 'Theocracy' },
    desc: { zh: '神殿与祭司信仰加成翻倍（+100%），全局产能稳健提升，但知识产速 -15%。', en: 'Doubles Temple & Priest Faith bonuses; -15% Knowledge output.' },
    moraleMod: 4,
    taxMod: 0,
    scienceMod: -0.15,
    craftMod: 0,
    armyMod: 0.05,
    faithMod: 1.0,
    prodMod: 0.06,
  },
  technocracy: {
    id: 'technocracy',
    name: { zh: '技术官僚', en: 'Technocracy' },
    desc: { zh: '知识产速 +25%、工匠合成效率 +18%，但税收收入 -10%。中后期冲科技利器。', en: '+25% Knowledge and +18% Crafting yield; -10% Tax revenue.' },
    moraleMod: 0,
    taxMod: -0.1,
    scienceMod: 0.25,
    craftMod: 0.18,
    armyMod: 0,
    faithMod: 0,
    prodMod: 0,
  },
}
