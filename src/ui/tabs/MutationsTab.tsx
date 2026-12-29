import {
  MUTATION_BRANCH_LABELS,
  MUTATION_ORDER,
  MUTATIONS,
  type MutationBranch,
} from '../../data/mutations'
import { SPECIES, TRAITS } from '../../data/species'
import { evolveMutation } from '../../engine/actions'
import { getMutationCost } from '../../engine/economy'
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
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="kpi-chip mutagen">
              <span className="kpi-label">{lang === 'zh' ? '基因原液' : 'Mutagen'}</span>
              <span className="kpi-val">{formatNum(mutagen, 1)}</span>
            </span>
            <span className="rate-pill pos mono">{formatRate(mutRate)}</span>
          </div>
        </div>
        <p className="callout-body">
          {lang === 'zh'
            ? '演化不会在智慧觉醒后终止！通过占领【原初基因泉眼】、清剿【荒野巨兽巢穴】、考古遗迹与建设生物实验室源源不断获取基因原液，实时为你的种族叠加兽性、智识、生态甚至跨物种奇美拉基因！'
            : 'Evolution never stops! Harvest Mutagen from Frontier Gene Springs, Beast Lair hunts, Ruins, and Bio Labs to continuously evolve beast, mind, adaptive, and cross-species Chimera traits mid-run!'}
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
