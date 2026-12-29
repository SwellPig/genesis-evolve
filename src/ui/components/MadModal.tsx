import { SPECIES } from '../../data/species'
import { triggerPrestigeReset } from '../../engine/actions'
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

        <div className="panel-box mono">
          <div className="res-bd-row">
            <span>{lang === 'zh' ? '当前种族' : 'Species'}</span>
            <strong>
              {species?.name[lang] ?? '—'}
              {isFirstSpecies && (lang === 'zh' ? '（首次通关 +15%）' : ' (First Clear +15%)')}
            </strong>
          </div>
          <div className="res-bd-row">
            <span>{lang === 'zh' ? '人口 / 领土 / 奇观 / 辉煌度' : 'Pop / Tiles / Wonders / Era'}</span>
            <strong className="big-num">
              {state.run.population} · {derived.frontier.claimedCount}/25 · {derived.wonderCount} ·{' '}
              {state.run.eraScore}
            </strong>
          </div>
          <div className="res-bd-row">
            <span>{lang === 'zh' ? '激活挑战基因星级' : 'Challenge Star Rank'}</span>
            <strong>{state.run.activeChallenges.length}★</strong>
          </div>
        </div>

        {derived.canTriggerAscension && (
          <div className="callout-banner pos">
            <div className="callout-title">{UI.ascensionPanelTitle[lang]}</div>
            <p className="callout-body" style={{ marginBottom: 10 }}>
              {lang === 'zh'
                ? '你已建成终局和平奇观【生命大一统丰碑】！和平飞升将把本局所有奇观辉煌度与血脉成就升华为更丰厚的质粒（+20% 额外加成）并开启新纪元！'
                : 'Genesis Monument completed! Peaceful Ascension grants +20% bonus Plasmids from your Wonders and Era Score without nuclear war!'}
            </p>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <span className="big-num" style={{ color: 'var(--accent-pos)' }}>
                +{derived.ascensionRewardPreview} {UI.plasmids[lang]}
              </span>
              <button
                type="button"
                id="btn-confirm-ascension"
                className="btn btn-pos"
                onClick={() => {
                  mutate((s) => triggerPrestigeReset(s, 'ascension', Date.now()))
                  onClose()
                }}
              >
                {lang === 'zh' ? '和平飞升 · 开启新纪元' : 'Ascend Peacefully'}
              </button>
            </div>
          </div>
        )}

        {derived.canTriggerMad && (
          <div className="callout-banner danger">
            <div className="callout-title">{UI.madPanelTitle[lang]}</div>
            <p className="callout-body" style={{ marginBottom: 10 }}>
              {lang === 'zh'
                ? '战略核导弹发射井已就绪。引爆核威慑将终结当前文明并重置建筑、领土与资源，永久保留全部质粒、CRISPR 与成就！'
                : 'Missile Silo armed. Detonation ends this era while permanently awarding Plasmids and preserving CRISPR & Achievements.'}
            </p>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <span className="big-num" style={{ color: 'var(--accent-primary)' }}>
                +{derived.madRewardPreview} {UI.plasmids[lang]}
              </span>
              <button
                type="button"
                id="btn-confirm-mad"
                className="btn btn-danger"
                onClick={() => {
                  mutate((s) => triggerPrestigeReset(s, 'mad', Date.now()))
                  onClose()
                }}
              >
                {lang === 'zh' ? '启动核威慑 MAD 转生' : 'Trigger MAD Reset'}
              </button>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="button" className="btn" onClick={onClose}>
            {lang === 'zh' ? '再发展片刻' : 'Continue Playing'}
          </button>
        </div>
      </div>
    </div>
  )
}
