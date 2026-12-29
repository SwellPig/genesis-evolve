import { ACHIEVEMENTS } from '../../data/crispr'
import { SPECIES, SPECIES_LIST, TRAITS } from '../../data/species'
import type { DerivedSnapshot, GameState } from '../../engine/types'
import { formatDuration, formatStars } from '../../i18n/format'
import { UI } from '../../i18n/ui'

interface AchievementsTabProps {
  state: GameState
  derived: DerivedSnapshot
}

export function AchievementsTab({ state, derived }: AchievementsTabProps) {
  const lang = state.settings.lang
  const { meta } = state
  const unlockedCount = Object.values(meta.achievements).filter((r) => r && r > 0).length

  return (
    <div>
      {/* META SUMMARY */}
      <div className="panel-box">
        <div className="section-title">
          <span>{lang === 'zh' ? '纪元统计与图鉴进度' : 'Meta Progress & Statistics'}</span>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: 10,
          }}
        >
          <div className="action-card">
            <span className="card-desc">{lang === 'zh' ? '累计转生次数' : 'Total Resets'}</span>
            <strong className="mono" style={{ fontSize: 18 }}>
              {meta.resets}
            </strong>
          </div>
          <div className="action-card">
            <span className="card-desc">{lang === 'zh' ? '累计获得质粒' : 'Total Plasmids'}</span>
            <strong className="mono" style={{ fontSize: 18, color: 'var(--accent-primary)' }}>
              {meta.totalPlasmidsEarned}
            </strong>
          </div>
          <div className="action-card">
            <span className="card-desc">{lang === 'zh' ? '已通关种族' : 'Species Cleared'}</span>
            <strong className="mono" style={{ fontSize: 18 }}>
              {meta.discoveredSpecies.length} / {SPECIES_LIST.length}
            </strong>
          </div>
          <div className="action-card">
            <span className="card-desc">{lang === 'zh' ? '成就进度' : 'Achievements'}</span>
            <strong className="mono" style={{ fontSize: 18 }}>
              {unlockedCount} / {ACHIEVEMENTS.length}
            </strong>
          </div>
          <div className="action-card">
            <span className="card-desc">{UI.mastery[lang]}</span>
            <strong className="mono" style={{ fontSize: 18, color: 'var(--accent-pos)' }}>
              +{derived.masteryPercent.toFixed(2)}%
            </strong>
          </div>
          <div className="action-card">
            <span className="card-desc">{lang === 'zh' ? '总游玩时长' : 'Total Playtime'}</span>
            <strong className="mono" style={{ fontSize: 16 }}>
              {formatDuration(meta.totalPlaySeconds, lang)}
            </strong>
          </div>
        </div>
      </div>

      {/* SPECIES CODEX */}
      <div className="section-block">
        <div className="section-title">
          <span>{lang === 'zh' ? '智慧物种百科图鉴' : 'Sapient Species Codex'}</span>
        </div>
        <div className="card-grid">
          {SPECIES_LIST.map((spId) => {
            const sp = SPECIES[spId]
            const cleared = meta.discoveredSpecies.includes(spId)
            const isCurrent = state.run.species === spId
            const heritage = TRAITS[sp.heritageTrait]
            return (
              <div
                key={spId}
                className="action-card"
                style={
                  isCurrent
                    ? { borderColor: 'var(--accent-primary)' }
                    : cleared
                      ? { borderColor: 'var(--accent-pos)' }
                      : undefined
                }
              >
                <div>
                  <div className="card-head">
                    <span className="card-title">{sp.name[lang]}</span>
                    {cleared ? (
                      <span className="trait-tag positive">
                        {lang === 'zh' ? '已达成 MAD' : 'Cleared'}
                      </span>
                    ) : isCurrent ? (
                      <span className="trait-tag mechanic">
                        {lang === 'zh' ? '当前演化' : 'Active'}
                      </span>
                    ) : null}
                  </div>
                  <p className="card-desc" style={{ marginTop: 4 }}>
                    {sp.lore[lang]}
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 6 }}>
                    {sp.traits.map((tid) => (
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
                <div className="card-footer">
                  <span style={{ color: 'var(--text-muted)' }}>
                    {lang === 'zh' ? '狂热信仰传承：' : 'Heritage Trait: '}
                    <strong style={{ color: 'var(--text-primary)' }}>
                      {heritage.name[lang]}
                    </strong>
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* ACHIEVEMENTS */}
      <div className="section-block">
        <div className="section-title">
          <span>
            {lang === 'zh' ? '纪元成就（开启挑战基因可提升星级与精通）' : 'Achievements & Mastery Stars'}
          </span>
        </div>
        <div className="card-grid">
          {ACHIEVEMENTS.map((ach) => {
            const rank = meta.achievements[ach.id] ?? 0
            const unlocked = rank > 0
            return (
              <div
                key={ach.id}
                className="action-card"
                style={{
                  opacity: unlocked ? 1 : 0.62,
                  borderColor: unlocked ? 'var(--accent-primary)' : undefined,
                }}
              >
                <div className="card-head">
                  <span className="card-title">{ach.name[lang]}</span>
                  <span
                    className="mono"
                    style={{
                      color: unlocked ? 'var(--accent-primary)' : 'var(--text-muted)',
                      fontWeight: 700,
                    }}
                  >
                    {unlocked ? formatStars(rank) : '—'}
                  </span>
                </div>
                <p className="card-desc">{ach.desc[lang]}</p>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
