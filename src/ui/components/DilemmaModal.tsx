import { remapCostForSpecies } from '../../data/buildings'
import { DILEMMAS } from '../../data/dilemmas'
import { resolveDilemma } from '../../engine/actions'
import { evaluateCost } from '../../engine/economy'
import type { DerivedSnapshot, GameState } from '../../engine/types'
import { UI } from '../../i18n/ui'
import { CostList } from './CostList'

interface DilemmaModalProps {
  state: GameState
  derived: DerivedSnapshot
  mutate: (fn: (s: GameState) => void) => void
  onClose: () => void
}

export function DilemmaModal({ state, derived, mutate, onClose }: DilemmaModalProps) {
  const did = state.run.pendingDilemma
  if (!did) return null
  const def = DILEMMAS[did]
  const lang = state.settings.lang
  const species = state.run.species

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
          {def.choices.map((choice) => {
            const remappedCost = choice.cost
              ? remapCostForSpecies(choice.cost, species)
              : null
            const check = remappedCost
              ? evaluateCost(state, derived, remappedCost)
              : null
            const canPick = !check || check.affordable

            return (
              <div
                key={choice.id}
                id={`dilemma-choice-${choice.id}`}
                className={`action-card ${canPick ? 'clickable affordable' : 'unaffordable'}`}
                onClick={() => {
                  if (!canPick) return
                  mutate((s) => resolveDilemma(s, choice.id))
                  onClose()
                }}
              >
                <div className="card-head">
                  <span className="card-title">{choice.label[lang]}</span>
                  <span className={`btn btn-xs ${canPick ? 'btn-primary' : ''}`}>
                    {canPick
                      ? lang === 'zh'
                        ? '裁决'
                        : 'Choose'
                      : lang === 'zh'
                        ? '资源不足'
                        : 'Insufficient'}
                  </span>
                </div>
                <p className="card-desc" style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>
                  {choice.effectSummary[lang]}
                </p>
                {check && (
                  <div style={{ marginTop: 4 }}>
                    <CostList check={check} species={species} lang={lang} />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
