import { useState } from 'react'
import {
  CRAFT_RESOURCE_IDS,
  getCraftRecipeForSpecies,
  getResourceName,
  PRIMORDIAL_RESOURCE_IDS,
  RAW_RESOURCE_IDS,
  RESOURCES,
} from '../../data/resources'
import {
  gatherRna,
  manualCraft,
  manualGather,
  transcribeDna,
} from '../../engine/actions'
import { hasChallenge } from '../../engine/state'
import type {
  CraftResourceId,
  DerivedSnapshot,
  GameState,
  RawResourceId,
  ResourceId,
} from '../../engine/types'
import { formatDuration, formatNum, formatRate } from '../../i18n/format'
import { UI } from '../../i18n/ui'

interface ResourcePanelProps {
  state: GameState
  derived: DerivedSnapshot
  mutate: (fn: (s: GameState) => void) => void
}

export function ResourcePanel({ state, derived, mutate }: ResourcePanelProps) {
  const [expanded, setExpanded] = useState<ResourceId | null>(null)
  const lang = state.settings.lang
  const species = state.run.species
  const isPrimordial = state.run.stage === 'primordial'

  const mainIds: ResourceId[] = isPrimordial
    ? PRIMORDIAL_RESOURCE_IDS
    : RAW_RESOURCE_IDS.filter((id) => derived.resources[id].unlocked)

  const craftIds: CraftResourceId[] = isPrimordial
    ? []
    : CRAFT_RESOURCE_IDS.filter((id) => derived.resources[id].unlocked)

  const noManualCraft = hasChallenge(state, 'no_manual_craft')

  const canCraftOnce = (cid: CraftResourceId): boolean => {
    if (noManualCraft) return false
    const recipe = getCraftRecipeForSpecies(cid, species)
    for (const [rk, rv] of Object.entries(recipe) as [RawResourceId, number][]) {
      if ((state.run.resources[rk] ?? 0) < rv) return false
    }
    return true
  }

  return (
    <aside className="col-panel col-left">
      <div className="col-scroll">
        <div className="panel-section-head">
          <span>{UI.quickGather[lang]}</span>
        </div>

        {isPrimordial ? (
          <div className="quick-gather-grid single">
            <button
              type="button"
              id="btn-gather-rna"
              className="btn btn-primary"
              onClick={() => mutate((s) => gatherRna(s))}
            >
              {UI.gatherRna[lang]} (+{state.meta.crispr.rapid_genesis ? 2 : 1})
            </button>
            <button
              type="button"
              id="btn-transcribe-dna"
              className="btn"
              disabled={
                state.run.resources.rna < 3 ||
                state.run.resources.dna >= derived.resources.dna.cap
              }
              onClick={() => mutate((s) => transcribeDna(s))}
            >
              {UI.transcribeDna[lang]}
            </button>
          </div>
        ) : (
          <div className="quick-gather-grid">
            <button
              type="button"
              id="btn-gather-food"
              className="btn btn-sm"
              onClick={() => mutate((s) => manualGather(s, 'food'))}
            >
              + {getResourceName('food', species, lang)}
            </button>
            {species !== 'dryad' && (
              <button
                type="button"
                id="btn-gather-lumber"
                className="btn btn-sm"
                onClick={() => mutate((s) => manualGather(s, 'lumber'))}
              >
                + {getResourceName('lumber', species, lang)}
              </button>
            )}
            <button
              type="button"
              id="btn-gather-stone"
              className="btn btn-sm"
              onClick={() => mutate((s) => manualGather(s, 'stone'))}
            >
              + {getResourceName('stone', species, lang)}
            </button>
            <button
              type="button"
              id="btn-gather-knowledge"
              className="btn btn-sm"
              onClick={() => mutate((s) => manualGather(s, 'knowledge'))}
            >
              {UI.gatherScience[lang]}
            </button>
          </div>
        )}

        <div className="panel-section-head">
          <span>{UI.resourcesTitle[lang]}</span>
          <span style={{ fontWeight: 500, textTransform: 'none', color: 'var(--text-muted)' }}>
            {lang === 'zh' ? '点行看明细' : 'Click row'}
          </span>
        </div>

        <div className="res-list">
          {mainIds.map((id) => {
            const def = RESOURCES[id]
            const rDer = derived.resources[id]
            const cur = state.run.resources[id] ?? 0
            const cap = rDer.cap
            const pct = Number.isFinite(cap) && cap > 0 ? Math.min(100, (cur / cap) * 100) : 0
            const isFull = Number.isFinite(cap) && cur >= cap - 0.01
            const isExp = expanded === id
            const ratePillCls =
              rDer.rate > 0.005 ? 'pos' : rDer.rate < -0.005 ? 'neg' : 'zero'

            return (
              <div
                key={id}
                className={`res-row-wrap ${isExp ? 'expanded' : ''} ${
                  id === 'mutagen' ? 'highlight-mutagen' : ''
                }`}
              >
                <div
                  className="res-row"
                  onClick={() => setExpanded(isExp ? null : id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setExpanded(isExp ? null : id)
                    }
                  }}
                >
                  <div className="res-name-cell">
                    <span
                      className="res-dot"
                      style={{ backgroundColor: def.colorToken }}
                    />
                    <span className="res-name">
                      {getResourceName(id, species, lang)}
                    </span>
                  </div>

                  <div className="res-stock mono">
                    <span className={`res-cur-num ${isFull ? 'is-full' : ''}`}>
                      {formatNum(cur, id === 'mutagen' ? 1 : 0)}
                    </span>
                    {Number.isFinite(cap) ? (
                      <span className="res-cap">/{formatNum(cap, 0)}</span>
                    ) : (
                      <span className="res-cap">∞</span>
                    )}
                  </div>

                  <div className={`rate-pill mono ${ratePillCls}`}>
                    {formatRate(rDer.rate)}
                  </div>

                  {Number.isFinite(cap) && (
                    <div className="res-bar-track">
                      <div
                        className={`res-bar-fill ${isFull ? 'full' : ''}`}
                        style={{
                          width: `${pct}%`,
                          backgroundColor: def.colorToken,
                        }}
                      />
                    </div>
                  )}
                </div>

                {isExp && (
                  <div className="res-breakdown">
                    <div className="res-bd-desc">{def.desc[lang]}</div>
                    {rDer.breakdown.length > 0 && (
                      <>
                        {rDer.breakdown.map((item, idx) => (
                          <div key={idx} className="res-bd-row mono">
                            <span>{item.label[lang]}</span>
                            <span
                              className={
                                item.kind === 'consume'
                                  ? 'rate-neg'
                                  : item.kind === 'mul'
                                    ? ''
                                    : 'rate-pos'
                              }
                            >
                              {item.kind === 'mul'
                                ? `×${item.value.toFixed(2)}`
                                : formatRate(item.value)}
                            </span>
                          </div>
                        ))}
                      </>
                    )}
                    <div className="res-bd-eta mono">
                      <span>
                        {isFull
                          ? UI.capFull[lang]
                          : rDer.timeToCapSeconds !== null
                            ? `${UI.etaCap[lang]} ${formatDuration(rDer.timeToCapSeconds, lang)}`
                            : rDer.timeToEmptySeconds !== null
                              ? `${UI.etaEmpty[lang]} ${formatDuration(rDer.timeToEmptySeconds, lang)}`
                              : '—'}
                      </span>
                      <span>{Number.isFinite(cap) ? `${Math.round(pct)}%` : '∞'}</span>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {craftIds.length > 0 && (
          <>
            <div className="panel-section-head">
              <span>{UI.craftedTitle[lang]}</span>
              <span
                className="mono"
                style={{ color: 'var(--accent-primary)', fontWeight: 700, textTransform: 'none' }}
                title={
                  lang === 'zh'
                    ? '由手工作坊、制造厂、法令与圣物共同提升：同等原料产出更多精炼材料！'
                    : 'Boosted by Foundries, Factories, Policies & Relics: more crafted goods per raw input!'
                }
              >
                {lang === 'zh' ? '转化率' : 'Ratio'} ×{derived.craftRatio.toFixed(2)}
              </span>
            </div>
            <div>
              {craftIds.map((cid) => {
                const rDer = derived.resources[cid]
                const recipe = getCraftRecipeForSpecies(cid, species)
                const batch = derived.craftBatchSize[cid]
                const recipeText = Object.entries(recipe)
                  .map(([rk, rv]) => `${getResourceName(rk as ResourceId, species, lang)} ${rv}`)
                  .join(' + ')
                const craftable = canCraftOnce(cid)
                const pausedByFloor =
                  rDer.rate <= 0.0001 &&
                  rDer.breakdown.length > 0 &&
                  rDer.breakdown[0].value === 0

                return (
                  <div key={cid} className="craft-row">
                    <div className="craft-info">
                      <div className="craft-title-line">
                        <strong>{getResourceName(cid, species, lang)}</strong>
                        <span className="craft-stock-num mono">
                          {formatNum(state.run.resources[cid], 1)}
                        </span>
                        {rDer.rate > 0.001 && (
                          <span className="rate-pill pos mono" style={{ minWidth: 0, padding: '1px 5px' }}>
                            {formatRate(rDer.rate)}
                          </span>
                        )}
                        {pausedByFloor && (
                          <span
                            className="rate-pill zero mono"
                            style={{ minWidth: 0, padding: '1px 5px', color: 'var(--accent-warn)' }}
                            title={rDer.breakdown[0].label[lang]}
                          >
                            {lang === 'zh' ? '原料<5%停' : '<5% pause'}
                          </span>
                        )}
                      </div>
                      <span className="craft-recipe-hint mono">
                        {recipeText} → +{batch}
                      </span>
                    </div>
                    <div className="craft-actions">
                      <button
                        type="button"
                        className="btn btn-xs"
                        disabled={!craftable}
                        title={
                          noManualCraft
                            ? lang === 'zh'
                              ? '挑战基因：禁绝手工打造'
                              : 'Disabled by Challenge Gene'
                            : recipeText
                        }
                        onClick={() => mutate((s) => manualCraft(s, cid, 1))}
                      >
                        ×1
                      </button>
                      <button
                        type="button"
                        className="btn btn-xs"
                        disabled={!craftable}
                        onClick={() => mutate((s) => manualCraft(s, cid, 5))}
                      >
                        ×5
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>
    </aside>
  )
}
