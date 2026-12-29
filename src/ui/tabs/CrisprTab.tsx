import { CRISPR_ORDER, CRISPR_UPGRADES } from '../../data/crispr'
import { buyCrispr } from '../../engine/actions'
import { computePlasmidBonus, PLASMID_SOFTCAP } from '../../engine/economy'
import type { DerivedSnapshot, GameState } from '../../engine/types'
import { UI } from '../../i18n/ui'

interface CrisprTabProps {
  state: GameState
  derived: DerivedSnapshot
  mutate: (fn: (s: GameState) => void) => void
}

export function CrisprTab({ state, derived, mutate }: CrisprTabProps) {
  const lang = state.settings.lang
  const { meta } = state
  const canUse = Boolean(state.run.techs.genetics) || meta.resets > 0
  const rawPlasmidPct = Math.round(computePlasmidBonus(state) * 100)

  return (
    <div>
      <div className="callout-banner accent">
        <div className="callout-title">
          {lang === 'zh' ? '跨周目基因库 (CRISPR)' : 'CRISPR Genetic Archive'}
        </div>
        <p className="callout-body">
          {lang === 'zh'
            ? `当前持有 ${meta.plasmids} 质粒（活跃质粒产能加成为 +${rawPlasmidPct}%，软上限 ${PLASMID_SOFTCAP}；花费质粒后将永久保留升级效果）。`
            : `Holding ${meta.plasmids} Plasmids (+${rawPlasmidPct}% passive output, softcap ${PLASMID_SOFTCAP}). Purchased CRISPR upgrades persist forever across all resets.`}
        </p>
        {derived.masteryPercent > 0 && (
          <p className="callout-body" style={{ marginTop: 4, color: 'var(--accent-pos)' }}>
            {lang === 'zh'
              ? `成就精通已激活：当前提供 +${derived.masteryPercent.toFixed(2)}% 全局产速加成。`
              : `Mastery active: +${derived.masteryPercent.toFixed(2)}% global production bonus.`}
          </p>
        )}
      </div>

      {!canUse ? (
        <div className="panel-box">
          <p className="card-desc">{UI.crisprLockedHint[lang]}</p>
        </div>
      ) : (
        <div className="card-grid">
          {CRISPR_ORDER.map((id) => {
            const def = CRISPR_UPGRADES[id]
            const owned = Boolean(meta.crispr[id])
            const missingReq = def.requires?.filter((r) => !meta.crispr[r]) ?? []
            const affordable = !owned && missingReq.length === 0 && meta.plasmids >= def.cost

            return (
              <div
                key={id}
                id={`crispr-${id}`}
                className={`action-card ${owned ? '' : 'clickable'} ${
                  owned
                    ? ''
                    : affordable
                      ? 'affordable'
                      : 'unaffordable'
                }`}
                style={
                  owned
                    ? {
                        borderColor: 'var(--accent-pos)',
                        background: 'var(--accent-pos-soft)',
                      }
                    : undefined
                }
                onClick={() => {
                  if (affordable) mutate((s) => buyCrispr(s, id))
                }}
              >
                <div>
                  <div className="card-head">
                    <span className="card-title">{def.name[lang]}</span>
                    <span className="card-count mono">
                      {owned
                        ? lang === 'zh'
                          ? '已激活'
                          : 'Owned'
                        : `${def.cost} ${UI.plasmids[lang]}`}
                    </span>
                  </div>
                  <p className="card-desc" style={{ marginTop: 5 }}>
                    {def.desc[lang]}
                  </p>
                </div>

                {!owned && (
                  <div className="card-footer">
                    {missingReq.length > 0 ? (
                      <span className="eta-text">
                        {lang === 'zh' ? '前置：' : 'Requires: '}
                        {missingReq.map((r) => CRISPR_UPGRADES[r].name[lang]).join(', ')}
                      </span>
                    ) : affordable ? (
                      <span className="eta-text ready">
                        {lang === 'zh' ? '点击立即编辑基因' : 'Click to unlock permanently'}
                      </span>
                    ) : (
                      <span className="eta-text mono">
                        {lang === 'zh'
                          ? `还需 ${def.cost - meta.plasmids} 质粒`
                          : `Need ${def.cost - meta.plasmids} more`}
                      </span>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
