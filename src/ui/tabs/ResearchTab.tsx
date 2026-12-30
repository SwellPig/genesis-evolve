import { useState } from 'react'
import { SPECIES, TRAITS } from '../../data/species'
import { TECH_ORDER, TECHS } from '../../data/tech'
import { enqueueItem, isTechAvailable, researchTech } from '../../engine/actions'
import { evaluateCost, getTechCost } from '../../engine/economy'
import type { DerivedSnapshot, EraId, GameState, TechId } from '../../engine/types'
import { ERA_LABELS, UI } from '../../i18n/ui'
import { CostList, EtaLabel } from '../components/CostList'

interface ResearchTabProps {
  state: GameState
  derived: DerivedSnapshot
  mutate: (fn: (s: GameState) => void) => void
}

const ERAS: EraId[] = [
  'tribal',
  'bronze',
  'iron',
  'medieval',
  'renaissance',
  'industrial',
  'modern',
  'atomic',
]

export function ResearchTab({ state, derived, mutate }: ResearchTabProps) {
  const [showCompleted, setShowCompleted] = useState(false)
  const lang = state.settings.lang
  const species = state.run.species

  const available = TECH_ORDER.filter((id) => isTechAvailable(state, id))
  const completed = TECH_ORDER.filter((id) => Boolean(state.run.techs[id]))

  const grouped = ERAS.map((era) => ({
    era,
    ids: available.filter((id) => TECHS[id].era === era),
  })).filter((g) => g.ids.length > 0)

  const handleClick = (e: React.MouseEvent, id: TechId) => {
    if (e.shiftKey) {
      mutate((s) => enqueueItem(s, 'tech', id))
    } else {
      mutate((s) => researchTech(s, id))
    }
  }

  return (
    <div>
      {grouped.length === 0 ? (
        <div className="callout-banner accent">
          <div className="callout-title">
            {lang === 'zh' ? '当前纪元所有可研科技已全部完成！' : 'All Available Research Completed!'}
          </div>
          <p className="callout-body">
            {lang === 'zh'
              ? '你已穷尽本阶段所有科技分支。建造战略核导弹发射井即可启动 MAD 声望转生，迈入下一周目！'
              : 'All technologies in Phase 1 are complete. Build the Missile Silo to trigger a MAD Prestige Reset!'}
          </p>
        </div>
      ) : (
        grouped.map(({ era, ids }) => (
          <div key={era} className="section-block">
            <div className="section-title">
              <span>{ERA_LABELS[era][lang]}</span>
              <span className="mono">{ids.length}</span>
            </div>
            <div className="card-grid">
              {ids.map((id) => {
                const def = TECHS[id]
                const cost = getTechCost(state, id)
                const check = evaluateCost(state, derived, cost)
                const isQueued = state.run.queue.some(
                  (q) => q.kind === 'tech' && q.targetId === id
                )

                // Extra preview for Fanaticism ancestor trait!
                let ancestorHint: string | null = null
                if (id === 'fanaticism' && state.meta.lastSpecies) {
                  const anc = SPECIES[state.meta.lastSpecies]
                  const tr = TRAITS[anc.heritageTrait]
                  ancestorHint =
                    lang === 'zh'
                      ? `本局将继承【${anc.name.zh}】特质：${tr.name.zh}（${tr.desc.zh}）`
                      : `Will inherit from ${anc.name.en}: ${tr.name.en} (${tr.desc.en})`
                }

                return (
                  <div
                    key={id}
                    id={`tech-${id}`}
                    className={`action-card clickable ${
                      check.affordable
                        ? 'affordable'
                        : check.blockedByCap
                          ? 'unaffordable blocked-cap'
                          : 'unaffordable'
                    }`}
                    onClick={(e) => handleClick(e, id)}
                  >
                    <div>
                      <div className="card-head">
                        <span className="card-title">{def.name[lang]}</span>
                        {def.excludes && (
                          <span className="trait-tag mechanic">
                            {lang === 'zh' ? '二选一' : 'Exclusive'}
                          </span>
                        )}
                      </div>
                      <p className="card-desc" style={{ marginTop: 4 }}>
                        {def.desc[lang]}
                      </p>
                      {ancestorHint && (
                        <p
                          className="card-desc"
                          style={{ marginTop: 5, color: 'var(--accent-primary)' }}
                        >
                          {ancestorHint}
                        </p>
                      )}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <CostList check={check} species={species} lang={lang} />
                      <div className="card-footer">
                        <EtaLabel check={check} lang={lang} />
                        <button
                          type="button"
                          className="btn btn-xs"
                          disabled={isQueued || state.run.queue.length >= derived.maxQueueLength}
                          onClick={(e) => {
                            e.stopPropagation()
                            mutate((s) => enqueueItem(s, 'tech', id))
                          }}
                        >
                          {isQueued ? (lang === 'zh' ? '队列中' : 'Queued') : UI.addToQueue[lang]}
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ))
      )}

      {completed.length > 0 && (
        <div className="section-block">
          <div className="section-title">
            <span>
              {lang === 'zh' ? '已研发科技归档' : 'Completed Research'} ({completed.length})
            </span>
            <button
              type="button"
              className="btn btn-xs"
              onClick={() => setShowCompleted((v) => !v)}
            >
              {showCompleted
                ? lang === 'zh'
                  ? '收起'
                  : 'Hide'
                : lang === 'zh'
                  ? '展开'
                  : 'Show'}
            </button>
          </div>
          {showCompleted && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {completed.map((id) => (
                <span
                  key={id}
                  className="meta-pill"
                  title={TECHS[id].desc[lang]}
                >
                  {TECHS[id].name[lang]}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
