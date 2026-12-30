import { SPECIES } from '../../data/species'
import type { DerivedSnapshot, GameState, ThemeId } from '../../engine/types'
import { formatDuration, formatNum, formatRate } from '../../i18n/format'
import { ERA_LABELS, SEASON_LABELS, THEME_LABELS, UI, WEATHER_LABELS } from '../../i18n/ui'

interface TopBarProps {
  state: GameState
  derived: DerivedSnapshot
  onTogglePause: () => void
  onToggleAccel: () => void
  onToggleLargeNum: () => void
  onCycleTheme: () => void
  onToggleLang: () => void
  onOpenSettings: () => void
  onOpenPrestige: () => void
}

const THEME_CYCLE: ThemeId[] = ['obsidian', 'parchment', 'phosphor']

export function TopBar({
  state,
  derived,
  onTogglePause,
  onToggleAccel,
  onToggleLargeNum,
  onCycleTheme,
  onToggleLang,
  onOpenSettings,
  onOpenPrestige,
}: TopBarProps) {
  const { run, meta, settings } = state
  const lang = settings.lang
  const spDef = run.species ? SPECIES[run.species] : null
  const cal = run.calendar
  const hasBank = settings.acceleratedTimeSeconds >= 1
  const canPrestige = derived.canTriggerMad || derived.canTriggerAscension
  const isStarving = run.stage === 'civilization' && run.starvationSeconds > 0.05
  const winterUnsafe = run.stage === 'civilization' && derived.winterFoodNet < -0.05

  return (
    <header className="top-bar">
      <div className="top-bar-left">
        <h1 className="brand-title">
          <span className="brand-mark" aria-hidden="true" />
          {UI.gameTitle[lang]}
        </h1>

        <span className="meta-pill accent">{ERA_LABELS[derived.era][lang]}</span>

        {spDef && (
          <span className="meta-pill" title={spDef.archetype[lang]}>
            {spDef.name[lang]} · {spDef.formBadge[lang]}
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
            {run.activeEventBuff.name[lang]} {Math.ceil(run.activeEventBuff.secondsLeft)}s
          </span>
        )}
      </div>

      <div className="top-bar-center">
        {run.stage === 'civilization' && (
          <>
            <span className="kpi-chip">
              <span className="kpi-label">{UI.population[lang]}</span>
              <span className="kpi-val">
                {run.population}/{derived.popCap}
              </span>
            </span>

            <span
              className={`kpi-chip ${derived.morale.current >= 100 ? 'pos' : 'neg'}`}
              title={
                derived.crowdingPenalty > 0.1
                  ? `${UI.morale[lang]} ${derived.morale.current}% / ${derived.morale.cap}% (${
                      lang === 'zh'
                        ? `人口拥挤 -${derived.crowdingPenalty}%，建露天剧场可减免`
                        : `Crowding -${derived.crowdingPenalty}% — build Amphitheatres`
                    })`
                  : `${UI.morale[lang]} ${derived.morale.current}% / ${derived.morale.cap}%`
              }
            >
              <span className="kpi-label">{UI.morale[lang]}</span>
              <span className="kpi-val">{derived.morale.current}%</span>
            </span>

            <span
              id="kpi-winter-food"
              className={`kpi-chip ${isStarving ? 'neg' : winterUnsafe ? 'warn' : 'pos'}`}
              title={
                lang === 'zh'
                  ? `预计严冬净粮速：${formatRate(derived.winterFoodNet)}（冬季农业 -60%，暴雪 -75%，请提前囤粮或增建农田）`
                  : `Projected Winter Food net: ${formatRate(derived.winterFoodNet)} (Winter farming -60%, Blizzard -75%)`
              }
            >
              <span className="kpi-label">
                {isStarving
                  ? lang === 'zh'
                    ? '饥荒'
                    : 'Famine'
                  : lang === 'zh'
                    ? '冬粮'
                    : 'Winter'}
              </span>
              <span className="kpi-val">
                {isStarving
                  ? `${Math.max(1, Math.ceil(20 - run.starvationSeconds))}s!`
                  : winterUnsafe
                    ? formatRate(derived.winterFoodNet)
                    : lang === 'zh'
                      ? '稳'
                      : 'OK'}
              </span>
            </span>

            <span className="kpi-chip">
              <span className="kpi-label">{UI.territory[lang]}</span>
              <span className="kpi-val">
                {derived.frontier.claimedCount}/{derived.frontier.totalTiles}
              </span>
            </span>

            <span className="kpi-chip mutagen" title={lang === 'zh' ? '用于血脉演化工坊（零自然产出，靠基因泉眼/兽巢/实验室获取）' : 'Spent in Bloodline Lab (0 passive drift; harvest from Frontier & Bio Labs)'}>
              <span className="kpi-label">{UI.mutagen[lang]}</span>
              <span className="kpi-val">{formatNum(run.resources.mutagen, 0)}</span>
            </span>

            {(run.techs.electricity || derived.power.generated > 0 || derived.power.consumed > 0) && (
              <span
                className={`kpi-chip ${derived.power.net >= 0 ? 'pos' : 'neg'}`}
                title={`${derived.power.generated} MW / -${derived.power.consumed} MW`}
              >
                <span className="kpi-label">{UI.power[lang]}</span>
                <span className="kpi-val">
                  {derived.power.net >= 0 ? `+${derived.power.net}` : derived.power.net}MW
                </span>
              </span>
            )}
          </>
        )}

        {(meta.plasmids > 0 || meta.resets > 0) && (
          <span className="kpi-chip accent">
            <span className="kpi-label">{UI.plasmids[lang]}</span>
            <span className="kpi-val">{meta.plasmids}</span>
          </span>
        )}

        {canPrestige && (
          <button
            type="button"
            className={`btn btn-sm ${derived.canTriggerAscension ? 'btn-pos' : 'btn-danger'}`}
            onClick={onOpenPrestige}
          >
            {UI.madButton[lang]} (+
            {derived.canTriggerAscension
              ? derived.ascensionRewardPreview
              : derived.madRewardPreview}
            )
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
          id="btn-large-num-toggle"
          className={`btn btn-sm mono ${settings.largeNumbers ? 'btn-active' : ''}`}
          onClick={onToggleLargeNum}
          title={UI.largeNum[lang]}
        >
          A+
        </button>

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
