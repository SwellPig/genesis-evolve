import { SPECIES } from '../../data/species'
import type { DerivedSnapshot, GameState, ThemeId } from '../../engine/types'
import { formatDuration } from '../../i18n/format'
import { ERA_LABELS, SEASON_LABELS, THEME_LABELS, UI, WEATHER_LABELS } from '../../i18n/ui'

interface TopBarProps {
  state: GameState
  derived: DerivedSnapshot
  onTogglePause: () => void
  onToggleAccel: () => void
  onCycleTheme: () => void
  onToggleLang: () => void
  onOpenSettings: () => void
  onOpenMad: () => void
}

const THEME_CYCLE: ThemeId[] = ['obsidian', 'parchment', 'phosphor']

export function TopBar({
  state,
  derived,
  onTogglePause,
  onToggleAccel,
  onCycleTheme,
  onToggleLang,
  onOpenSettings,
  onOpenMad,
}: TopBarProps) {
  const { run, meta, settings } = state
  const lang = settings.lang
  const spName = run.species ? SPECIES[run.species].name[lang] : null
  const cal = run.calendar
  const hasBank = settings.acceleratedTimeSeconds >= 1

  return (
    <header className="top-bar">
      <div className="top-bar-left">
        <h1 className="brand-title">
          <span className="brand-mark" aria-hidden="true" />
          {UI.gameTitle[lang]}
        </h1>

        <span className="meta-pill accent">{ERA_LABELS[derived.era][lang]}</span>

        {spName && (
          <span className="meta-pill" title={SPECIES[run.species!].archetype[lang]}>
            {spName}
          </span>
        )}

        {run.stage === 'civilization' && (
          <span className="meta-pill mono">
            {UI.yearDay(cal.year, cal.day, lang)} · {SEASON_LABELS[cal.season][lang]} ·{' '}
            {WEATHER_LABELS[cal.weather][lang]}
          </span>
        )}

        {run.activeEventBuff && (
          <span className="meta-pill info mono">
            {run.activeEventBuff.name[lang]} ({Math.ceil(run.activeEventBuff.secondsLeft)}s)
          </span>
        )}
      </div>

      <div className="top-bar-center">
        {run.stage === 'civilization' && (
          <>
            <span className="meta-pill mono">
              {UI.population[lang]} {run.population}/{derived.popCap}
            </span>
            <span
              className={`meta-pill mono ${derived.morale.current >= 100 ? 'pos' : 'neg'}`}
              title={`${UI.morale[lang]} ${derived.morale.current}% / ${derived.morale.cap}%`}
            >
              {UI.morale[lang]} {derived.morale.current}%
            </span>
            {(run.techs.electricity || derived.power.generated > 0 || derived.power.consumed > 0) && (
              <span
                className={`meta-pill mono ${derived.power.net >= 0 ? 'pos' : 'neg'}`}
                title={`${derived.power.generated} MW / -${derived.power.consumed} MW`}
              >
                {UI.power[lang]} {derived.power.net >= 0 ? `+${derived.power.net}` : derived.power.net} MW
              </span>
            )}
          </>
        )}

        {(meta.plasmids > 0 || meta.resets > 0) && (
          <span className="meta-pill accent mono">
            {UI.plasmids[lang]} {meta.plasmids}
            {derived.masteryPercent > 0 && ` · ${UI.mastery[lang]} +${derived.masteryPercent.toFixed(1)}%`}
          </span>
        )}

        {derived.canTriggerMad && (
          <button type="button" className="btn btn-danger btn-sm" onClick={onOpenMad}>
            {UI.madButton[lang]} (+{derived.madRewardPreview})
          </button>
        )}
      </div>

      <div className="top-bar-right">
        {hasBank && (
          <button
            type="button"
            className={`btn btn-sm mono ${settings.accelerateEnabled ? 'btn-active' : ''}`}
            onClick={onToggleAccel}
            title={UI.accelBank[lang]}
          >
            2× {formatDuration(settings.acceleratedTimeSeconds, lang)}
          </button>
        )}

        <button
          type="button"
          className={`btn btn-sm ${settings.paused ? 'btn-primary' : ''}`}
          onClick={onTogglePause}
          id="btn-pause-toggle"
        >
          {settings.paused ? UI.resume[lang] : UI.pause[lang]}
        </button>

        <button
          type="button"
          className="btn btn-sm"
          onClick={onCycleTheme}
          title={THEME_CYCLE.map((t) => THEME_LABELS[t][lang]).join(' / ')}
          id="btn-theme-cycle"
        >
          {THEME_LABELS[settings.theme][lang]}
        </button>

        <button
          type="button"
          className="btn btn-sm mono"
          onClick={onToggleLang}
          id="btn-lang-toggle"
        >
          {lang === 'zh' ? 'EN' : '中文'}
        </button>

        <button
          type="button"
          className="btn btn-sm"
          onClick={onOpenSettings}
          id="btn-open-settings"
        >
          {UI.settings[lang]}
        </button>
      </div>
    </header>
  )
}
