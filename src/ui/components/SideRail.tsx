import { getBuildingName } from '../../data/buildings'
import { TECHS } from '../../data/tech'
import {
  clearQueue,
  moveQueueItem,
  removeQueueItem,
  toggleQueuePaused,
} from '../../engine/actions'
import { evaluateCost, getBuildingCost, getTechCost } from '../../engine/economy'
import type {
  BuildingId,
  DerivedSnapshot,
  GameState,
  LogCategory,
  TechId,
} from '../../engine/types'
import { LOG_CATEGORY_LABELS, UI } from '../../i18n/ui'
import { EtaLabel } from './CostList'

interface SideRailProps {
  state: GameState
  derived: DerivedSnapshot
  mutate: (fn: (s: GameState) => void) => void
}

const LOG_FILTERS: (LogCategory | 'all')[] = [
  'all',
  'evolution',
  'research',
  'civic',
  'military',
  'event',
  'prestige',
]

export function SideRail({ state, derived, mutate }: SideRailProps) {
  const lang = state.settings.lang
  const species = state.run.species
  const filter = state.settings.logFilter

  const filteredLogs =
    filter === 'all'
      ? state.logs
      : state.logs.filter((l) => l.category === filter)

  return (
    <aside className="col-panel col-right">
      <div className="side-split">
        {state.run.stage === 'civilization' && (
          <section className="queue-pane">
            <div className="panel-section-head">
              <span>
                {UI.queueTitle[lang]} ({state.run.queue.length}/{derived.maxQueueLength})
              </span>
              <span className="inline-controls">
                <button
                  type="button"
                  className={`btn btn-xs ${state.run.queuePaused ? 'btn-active' : ''}`}
                  onClick={() => mutate((s) => toggleQueuePaused(s))}
                >
                  {state.run.queuePaused ? UI.resume[lang] : UI.pause[lang]}
                </button>
                {state.run.queue.length > 0 && (
                  <button
                    type="button"
                    className="btn btn-xs btn-ghost"
                    onClick={() => mutate((s) => clearQueue(s))}
                  >
                    {UI.clearQueue[lang]}
                  </button>
                )}
              </span>
            </div>

            {state.run.queue.length === 0 ? (
              <p className="card-desc" style={{ margin: '4px 0 6px' }}>
                {UI.queueEmpty[lang]}
              </p>
            ) : (
              <div className="queue-list">
                {state.run.queue.map((item, idx) => {
                  const title =
                    item.kind === 'building'
                      ? getBuildingName(item.targetId as BuildingId, species, lang)
                      : TECHS[item.targetId as TechId].name[lang]
                  const cost =
                    item.kind === 'building'
                      ? getBuildingCost(state, item.targetId as BuildingId)
                      : getTechCost(state, item.targetId as TechId)
                  const check = idx === 0 ? evaluateCost(state, derived, cost) : null

                  return (
                    <div key={item.id} className={`queue-item ${idx === 0 ? 'head' : ''}`}>
                      <div className="queue-item-top">
                        <span>
                          <span className="mono" style={{ color: 'var(--text-muted)', marginRight: 5 }}>
                            #{idx + 1}
                          </span>
                          <strong>{title}</strong>
                        </span>
                        <span className="inline-controls">
                          <button
                            type="button"
                            className="btn btn-xs btn-ghost"
                            disabled={idx === 0}
                            onClick={() => mutate((s) => moveQueueItem(s, item.id, -1))}
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            className="btn btn-xs btn-ghost"
                            disabled={idx === state.run.queue.length - 1}
                            onClick={() => mutate((s) => moveQueueItem(s, item.id, 1))}
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            className="btn btn-xs btn-ghost"
                            onClick={() => mutate((s) => removeQueueItem(s, item.id))}
                          >
                            ×
                          </button>
                        </span>
                      </div>
                      {check && (
                        <div className="queue-item-meta">
                          <EtaLabel check={check} lang={lang} />
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        )}

        <section className="chronicle-pane">
          <div className="panel-section-head">
            <span>{UI.chronicleTitle[lang]}</span>
            <span className="mono">{filteredLogs.length}</span>
          </div>

          <div className="filter-strip">
            {LOG_FILTERS.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`btn btn-xs ${filter === cat ? 'btn-active' : 'btn-ghost'}`}
                onClick={() =>
                  mutate((s) => {
                    s.settings.logFilter = cat
                  })
                }
              >
                {LOG_CATEGORY_LABELS[cat][lang]}
              </button>
            ))}
          </div>

          <div className="log-feed">
            {filteredLogs.map((entry) => (
              <div key={entry.id} className={`log-entry cat-${entry.category}`}>
                <span className="log-stamp mono">
                  Y{entry.year}·D{entry.day}
                </span>
                <span>{entry.text[lang]}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </aside>
  )
}
