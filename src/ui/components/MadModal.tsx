import { SPECIES } from '../../data/species'
import { triggerMadReset } from '../../engine/actions'
import type { DerivedSnapshot, GameState } from '../../engine/types'
import { UI } from '../../i18n/ui'

interface MadModalProps {
  state: GameState
  derived: DerivedSnapshot
  mutate: (fn: (s: GameState) => void) => void
  onClose: () => void
}

export function MadModal({ state, derived, mutate, onClose }: MadModalProps) {
  const lang = state.settings.lang
  const species = state.run.species ? SPECIES[state.run.species] : null
  const isFirstSpecies =
    state.run.species !== null &&
    !state.meta.discoveredSpecies.includes(state.run.species)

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
        aria-label={UI.madConfirmTitle[lang]}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>{UI.madConfirmTitle[lang]}</h2>
          <button type="button" className="btn btn-sm" onClick={onClose}>
            {UI.close[lang]}
          </button>
        </div>

        <div className="callout-banner danger">
          <div className="callout-title">{UI.madPanelTitle[lang]}</div>
          <p className="callout-body">
            {lang === 'zh'
              ? '战略核导弹已装填完毕。引爆威慑将终结当前文明并重置建筑、科技与资源，但所有质粒、CRISPR 永久基因升级与成就精通将跨越纪元永久保留！'
              : 'Strategic warheads are armed. Detonation ends this civilization and resets buildings, techs, and resources—while permanently awarding Plasmids, preserving CRISPR upgrades, and recording achievements.'}
          </p>
        </div>

        <div className="panel-box mono">
          <div className="res-bd-row">
            <span>{UI.madRewardEst[lang]}</span>
            <strong style={{ color: 'var(--accent-primary)', fontSize: 15 }}>
              +{derived.madRewardPreview} {UI.plasmids[lang]}
            </strong>
          </div>
          <div className="res-bd-row" style={{ marginTop: 6 }}>
            <span>{lang === 'zh' ? '当前种族' : 'Species'}</span>
            <span>
              {species?.name[lang] ?? '—'}
              {isFirstSpecies && (lang === 'zh' ? '（首次通关 +15%）' : ' (First Clear +15%)')}
            </span>
          </div>
          <div className="res-bd-row">
            <span>{lang === 'zh' ? '人口 / 存活士兵' : 'Population / Alive Soldiers'}</span>
            <span>
              {state.run.population} /{' '}
              {Math.max(0, state.run.military.soldiers - state.run.military.wounded)}
            </span>
          </div>
          <div className="res-bd-row">
            <span>{lang === 'zh' ? '激活挑战基因数' : 'Active Challenge Genes'}</span>
            <span>
              {state.run.activeChallenges.length}★
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button type="button" className="btn" onClick={onClose}>
            {lang === 'zh' ? '再发展片刻' : 'Cancel'}
          </button>
          <button
            type="button"
            id="btn-confirm-mad"
            className="btn btn-danger"
            onClick={() => {
              mutate((s) => triggerMadReset(s, Date.now()))
              onClose()
            }}
          >
            {lang === 'zh' ? '确认发射 · 开启新纪元' : 'Launch & Prestige'}
          </button>
        </div>
      </div>
    </div>
  )
}
