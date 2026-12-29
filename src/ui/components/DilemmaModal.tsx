import { DILEMMAS } from '../../data/dilemmas'
import { resolveDilemma } from '../../engine/actions'
import type { GameState } from '../../engine/types'
import { UI } from '../../i18n/ui'

interface DilemmaModalProps {
  state: GameState
  mutate: (fn: (s: GameState) => void) => void
  onClose: () => void
}

export function DilemmaModal({ state, mutate, onClose }: DilemmaModalProps) {
  const did = state.run.pendingDilemma
  if (!did) return null
  const def = DILEMMAS[did]
  const lang = state.settings.lang

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose()
      }}
    >
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-label={def.title[lang]}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>
            {lang === 'zh' ? '【历史抉择】' : '[Era Dilemma] '}
            {def.title[lang]}
          </h2>
          <button type="button" className="btn btn-sm" onClick={onClose}>
            {UI.close[lang]}
          </button>
        </div>

        <div className="callout-banner accent">
          <p className="callout-body" style={{ fontSize: 13.5, lineHeight: 1.6 }}>
            {def.story[lang]}
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {def.choices.map((choice) => (
            <div
              key={choice.id}
              id={`dilemma-choice-${choice.id}`}
              className="action-card clickable affordable"
              onClick={() => {
                mutate((s) => resolveDilemma(s, choice.id))
                onClose()
              }}
            >
              <div className="card-head">
                <span className="card-title">{choice.label[lang]}</span>
                <span className="btn btn-xs btn-primary">
                  {lang === 'zh' ? '裁决' : 'Choose'}
                </span>
              </div>
              <p className="card-desc" style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>
                {choice.effectSummary[lang]}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
