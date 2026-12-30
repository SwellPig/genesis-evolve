import {
  BUILDING_CATEGORY_ORDER,
  BUILDING_ORDER,
  BUILDINGS,
  getBuildingName,
} from '../../data/buildings'
import { SPECIES, TRAITS } from '../../data/species'
import {
  adjustBuildingPowerOff,
  buyBuilding,
  enqueueItem,
  isBuildingUnlocked,
} from '../../engine/actions'
import {
  evaluateCost,
  getBuildingCost,
  getBuildingPowerDraw,
} from '../../engine/economy'
import type { BuildingId, DerivedSnapshot, GameState } from '../../engine/types'
import { BUILDING_CATEGORY_LABELS, UI } from '../../i18n/ui'
import { CostList, EtaLabel } from '../components/CostList'

interface CityTabProps {
  state: GameState
  derived: DerivedSnapshot
  mutate: (fn: (s: GameState) => void) => void
  onOpenMad: () => void
}

export function CityTab({ state, derived, mutate, onOpenMad }: CityTabProps) {
  const lang = state.settings.lang
  const species = state.run.species
  const spDef = species ? SPECIES[species] : null

  const unlockedByCategory = BUILDING_CATEGORY_ORDER.map((cat) => ({
    cat,
    ids: BUILDING_ORDER.filter(
      (id) => BUILDINGS[id].category === cat && isBuildingUnlocked(state, id)
    ),
  })).filter((group) => group.ids.length > 0)

  const handleCardClick = (e: React.MouseEvent, id: BuildingId) => {
    if (e.shiftKey) {
      mutate((s) => enqueueItem(s, 'building', id))
    } else {
      mutate((s) => buyBuilding(s, id))
    }
  }

  return (
    <div>
      {derived.canTriggerMad && (
        <div className="callout-banner danger" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <div className="callout-title">{UI.madPanelTitle[lang]}</div>
            <p className="callout-body">
              {lang === 'zh'
                ? `战略核威慑已就绪！立即触发 MAD 转生预计收获 +${derived.madRewardPreview} 质粒，解锁跨周目永久成长。`
                : `Strategic deterrence armed! Trigger MAD Reset now for +${derived.madRewardPreview} Plasmids.`}
            </p>
          </div>
          <button type="button" className="btn btn-danger" onClick={onOpenMad}>
            {UI.madButton[lang]} (+{derived.madRewardPreview})
          </button>
        </div>
      )}

      {state.run.starvationSeconds > 0.05 && (
        <div className="callout-banner danger" style={{ marginBottom: 12 }}>
          <div className="callout-title">
            {lang === 'zh'
              ? `【严冬饥荒警报】粮仓见底！距下次减员仅剩 ${Math.max(1, Math.ceil(20 - state.run.starvationSeconds))} 秒`
              : `[Famine Warning] Food depleted! Citizen death in ${Math.max(1, Math.ceil(20 - state.run.starvationSeconds))}s`}
          </div>
          <p className="callout-body">
            {lang === 'zh'
              ? '请立即前往「市政与军工」增派农夫、手动采集食物、或从市场购入粮食以止损！'
              : 'Immediately assign more Farmers in Civics, manually gather Food, or buy Food on the Market!'}
          </p>
        </div>
      )}

      {spDef && (
        <div className="panel-box" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', padding: '8px 12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <strong>{spDef.name[lang]}</strong>
            <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>
              {spDef.archetype[lang]}
            </span>
            {derived.activeTraits.map((tid) => (
              <span
                key={tid}
                className={`trait-tag ${TRAITS[tid].kind}`}
                title={TRAITS[tid].desc[lang]}
              >
                {TRAITS[tid].name[lang]}
              </span>
            ))}
          </div>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            {lang === 'zh'
              ? '提示：按住 Shift 点击建筑可直接加入队列'
              : 'Tip: Shift+Click any building to enqueue'}
          </span>
        </div>
      )}

      {unlockedByCategory.map(({ cat, ids }) => (
        <div key={cat} className="section-block">
          <div className="section-title">
            <span>{BUILDING_CATEGORY_LABELS[cat][lang]}</span>
          </div>
          <div className="card-grid">
            {ids.map((id) => {
              const def = BUILDINGS[id]
              const owned = state.run.buildings[id] ?? 0
              const atMax = Boolean(def.maxCount && owned >= def.maxCount)
              const cost = getBuildingCost(state, id)
              const check = evaluateCost(state, derived, cost)
              const powerDraw = getBuildingPowerDraw(state, id)
              const powerGen = def.powerGen ?? 0
              const isPowerRelevant = powerDraw > 0 || powerGen > 0
              const isToggleable = isPowerRelevant || Boolean(def.toggleable)
              const offCount = Math.min(owned, state.run.buildingPoweredOff[id] ?? 0)
              const activeCount = isPowerRelevant
                ? (derived.power.poweredCounts[id] ?? Math.max(0, owned - offCount))
                : Math.max(0, owned - offCount)
              const inBrownout = derived.power.brownoutBuildings.includes(id)

              return (
                <div
                  key={id}
                  id={`bldg-${id}`}
                  className={`action-card ${atMax ? '' : 'clickable'} ${
                    atMax
                      ? ''
                      : check.affordable
                        ? 'affordable'
                        : check.blockedByCap
                          ? 'unaffordable blocked-cap'
                          : 'unaffordable'
                  } ${inBrownout ? 'brownout' : ''}`}
                  onClick={(e) => {
                    if (!atMax) handleCardClick(e, id)
                  }}
                >
                  <div>
                    <div className="card-head">
                      <span className="card-title">
                        <span>{getBuildingName(id, species, lang)}</span>
                        {powerGen > 0 && (
                          <span className="power-tag gen mono">+{powerGen}MW</span>
                        )}
                        {powerDraw > 0 && (
                          <span className={`power-tag mono ${inBrownout ? 'out' : 'draw'}`}>
                            -{powerDraw}MW
                          </span>
                        )}
                      </span>
                      <span className="card-count mono">
                        {def.maxCount ? `${owned}/${def.maxCount}` : `×${owned}`}
                      </span>
                    </div>

                    {def.effectTags.length > 0 && (
                      <div className="effect-tag-row">
                        {def.effectTags.map((tag, i) => (
                          <span key={i} className="effect-tag mono">
                            {tag[lang]}
                          </span>
                        ))}
                      </div>
                    )}

                    <p className="card-desc" style={{ marginTop: 4 }}>
                      {def.desc[lang]}
                    </p>

                    {isToggleable && owned > 0 && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          marginTop: 6,
                          fontSize: 11,
                          color: inBrownout ? 'var(--accent-neg)' : 'var(--text-muted)',
                        }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span className="mono">
                          {lang === 'zh' ? '运行' : 'Active'}: {activeCount}/{owned}
                          {inBrownout && (lang === 'zh' ? ' (缺电/缺燃料)' : ' (Brownout)')}
                        </span>
                        <span className="inline-controls">
                          <button
                            type="button"
                            className="btn btn-xs"
                            disabled={owned - offCount <= 0}
                            title={lang === 'zh' ? '停运 1 座' : 'Shut down 1'}
                            onClick={() => mutate((s) => adjustBuildingPowerOff(s, id, 1))}
                          >
                            −
                          </button>
                          <button
                            type="button"
                            className="btn btn-xs"
                            disabled={offCount <= 0}
                            title={lang === 'zh' ? '启用 1 座' : 'Activate 1'}
                            onClick={() => mutate((s) => adjustBuildingPowerOff(s, id, -1))}
                          >
                            +
                          </button>
                        </span>
                      </div>
                    )}
                  </div>

                  {!atMax ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <CostList check={check} species={species} lang={lang} />
                      <div className="card-footer">
                        <EtaLabel check={check} lang={lang} />
                        <button
                          type="button"
                          className="btn btn-xs"
                          disabled={state.run.queue.length >= derived.maxQueueLength}
                          onClick={(e) => {
                            e.stopPropagation()
                            mutate((s) => enqueueItem(s, 'building', id))
                          }}
                        >
                          {UI.addToQueue[lang]}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="card-footer">
                      <span className="eta-text ready">
                        {lang === 'zh' ? '已达到建造上限' : 'Max Built'}
                      </span>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
