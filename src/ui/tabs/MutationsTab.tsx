import {
  MUTATION_BRANCH_LABELS,
  MUTATION_ORDER,
  MUTATIONS,
  type MutationBranch,
} from '../../data/mutations'
import { SPECIES, TRAITS } from '../../data/species'
import { evolveMutation } from '../../engine/actions'
import { getMutationCost, getMutationDivergenceMultiplier } from '../../engine/economy'
import type { DerivedSnapshot, GameState } from '../../engine/types'
import { formatNum, formatRate } from '../../i18n/format'

interface MutationsTabProps {
  state: GameState
  derived: DerivedSnapshot
  mutate: (fn: (s: GameState) => void) => void
}

const BRANCHES: MutationBranch[] = ['beast', 'mind', 'bio', 'chimera']

export function MutationsTab({ state, derived, mutate }: MutationsTabProps) {
  const lang = state.settings.lang
  const species = state.run.species ? SPECIES[state.run.species] : null
  const mutagen = state.run.resources.mutagen ?? 0
  const mutRate = derived.resources.mutagen?.rate ?? 0
  const divergenceMult = getMutationDivergenceMultiplier(state)

  return (
    <div>
      <div
        className="callout-banner"
        style={{
          background: 'rgba(70, 214, 198, 0.12)',
          borderColor: 'rgba(70, 214, 198, 0.38)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
            marginBottom: 6,
          }}
        >
          <div className="callout-title" style={{ margin: 0 }}>
            {lang === 'zh'
              ? `血脉演化工坊 · ${species?.name[lang] ?? ''}（${species?.formBadge[lang] ?? ''}）`
              : `Live Bloodline Lab · ${species?.name[lang] ?? ''}`}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span className="kpi-chip mutagen">
              <span className="kpi-label">{lang === 'zh' ? '基因原液' : 'Mutagen'}</span>
              <span className="kpi-val">{formatNum(mutagen, 1)}</span>
            </span>
            <span className={`rate-pill mono ${mutRate > 0.001 ? 'pos' : 'zero'}`}>
              {formatRate(mutRate)}
            </span>
            <span
              className="kpi-chip warn"
              title={
                lang === 'zh'
                  ? '每已进化 1 项突变，后续所有未进化突变消耗 ×1.35，鼓励专精流派构筑！'
                  : 'Each owned mutation multiplies future mutation costs by ×1.35—specialize your build!'
              }
            >
              <span className="kpi-label">{lang === 'zh' ? '基因分歧' : 'Divergence'}</span>
              <span className="kpi-val">×{divergenceMult.toFixed(2)}</span>
            </span>
          </div>
        </div>
        <p className="callout-body">
          {lang === 'zh'
            ? '基因原液零自然产出！必须通过占领【基因泉眼】、清剿【巨兽巢穴】、考古遗迹、巨石阵或生物实验室获取。每多激活 1 项血脉突变，后续突变费用将乘以 ×1.35（基因分歧），请围绕当前种族瓶颈精选演化路线！'
            : 'Zero passive Mutagen drift! Earn Mutagen via Gene Springs, Beast Lairs, Ruins, Stonehenge, or Bio Labs. Each evolved mutation raises future mutation costs by ×1.35 (Genetic Divergence)—choose a focused lineage build!'}
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 8 }}>
          {derived.activeTraits.map((tid) => (
            <span
              key={tid}
              className={`trait-tag ${TRAITS[tid].kind}`}
              title={TRAITS[tid].desc[lang]}
            >
              {TRAITS[tid].name[lang]}
            </span>
          ))}
        </div>
      </div>

      {BRANCHES.map((branch) => {
        const ids = MUTATION_ORDER.filter((id) => MUTATIONS[id].branch === branch)
        return (
          <div key={branch} className="section-block">
            <div className="section-title">
              <span>{MUTATION_BRANCH_LABELS[branch][lang]}</span>
            </div>
            <div className="card-grid">
              {ids.map((mid) => {
                const def = MUTATIONS[mid]
                const owned = Boolean(state.run.mutations[mid])
                const prereqMet = !def.requires || Boolean(state.run.mutations[def.requires])
                const cost = getMutationCost(state, mid)
                const missing = Math.max(0, cost - mutagen)
                const affordable = !owned && prereqMet && missing <= 0

                return (
                  <div
                    key={mid}
                    id={`mutation-${mid}`}
                    className={`action-card ${!owned && prereqMet ? 'clickable' : ''} ${
                      owned
                        ? ''
                        : affordable
                          ? 'affordable'
                          : 'unaffordable'
                    }`}
                    style={
                      owned
                        ? {
                            borderColor: 'var(--res-mutagen)',
                            background: 'rgba(70, 214, 198, 0.12)',
                          }
                        : undefined
                    }
                    onClick={() => {
                      if (affordable) mutate((s) => evolveMutation(s, mid))
                    }}
                  >
                    <div>
                      <div className="card-head">
                        <span className="card-title">{def.name[lang]}</span>
                        <span className="card-count mono">
                          {owned
                            ? lang === 'zh'
                              ? '已进化'
                              : 'Evolved'
                            : `${cost} ${lang === 'zh' ? '原液' : 'Mut'}`}
                        </span>
                      </div>
                      <p className="card-desc" style={{ marginTop: 5 }}>
                        {def.desc[lang]}
                      </p>
                    </div>

                    {!owned && (
                      <div className="card-footer">
                        {!prereqMet && def.requires ? (
                          <span className="eta-text">
                            {lang === 'zh' ? '前置突变：' : 'Requires: '}
                            {MUTATIONS[def.requires].name[lang]}
                          </span>
                        ) : affordable ? (
                          <span className="eta-text ready">
                            {lang === 'zh' ? '原液充足 · 点击立即进化' : 'Ready — Click to Evolve'}
                          </span>
                        ) : (
                          <span className="eta-text mono" style={{ color: 'var(--accent-warn)' }}>
                            {lang === 'zh'
                              ? `还缺 ${formatNum(missing, 1)} 原液`
                              : `Need ${formatNum(missing, 1)} more`}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
