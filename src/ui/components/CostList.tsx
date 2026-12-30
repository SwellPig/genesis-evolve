import { getResourceName } from '../../data/resources'
import type { CostCheck, Lang, SpeciesId } from '../../engine/types'
import { formatDuration, formatNum } from '../../i18n/format'
import { UI } from '../../i18n/ui'

interface CostListProps {
  check: CostCheck
  species: SpeciesId | null
  lang: Lang
}

export function CostList({ check, species, lang }: CostListProps) {
  return (
    <div className="cost-list">
      {check.items.map((item) => {
        const cls = item.exceedsCap
          ? 'cost-chip cap-block mono'
          : item.missing <= 0
            ? 'cost-chip met mono'
            : 'cost-chip missing mono'
        return (
          <span
            key={item.resource}
            className={cls}
            title={
              item.exceedsCap
                ? `${UI.exceedsCap[lang]} (${formatNum(item.cap)})`
                : `${formatNum(item.have)} / ${formatNum(item.required)}`
            }
          >
            <span>{getResourceName(item.resource, species, lang)}</span>
            <strong>{formatNum(item.required, 0)}</strong>
            {item.exceedsCap ? (
              <span>{lang === 'zh' ? '超仓!' : 'CAP!'}</span>
            ) : item.missing > 0 ? (
              <span className="deficit-tag">
                {lang === 'zh'
                  ? `缺${formatNum(item.missing, 0)}`
                  : `-${formatNum(item.missing, 0)}`}
              </span>
            ) : null}
          </span>
        )
      })}
    </div>
  )
}

interface EtaLabelProps {
  check: CostCheck
  lang: Lang
}

export function EtaLabel({ check, lang }: EtaLabelProps) {
  if (check.affordable) {
    return <span className="eta-text ready">{UI.readyNow[lang]}</span>
  }
  if (check.blockedByCap) {
    return <span className="eta-text cap-warn">{UI.exceedsCap[lang]}</span>
  }
  if (check.maxEtaSeconds !== null && Number.isFinite(check.maxEtaSeconds)) {
    return (
      <span className="eta-text mono">
        {UI.etaPrefix[lang]}
        {formatDuration(check.maxEtaSeconds, lang)}
      </span>
    )
  }
  return <span className="eta-text">{UI.etaNever[lang]}</span>
}
