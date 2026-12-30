import { GOV_ORDER, GOVERNMENTS } from '../../data/governments'
import { getJobName, isJobAvailableForSpecies, JOB_ORDER, JOBS } from '../../data/jobs'
import { CRAFT_RESOURCE_IDS, getResourceName } from '../../data/resources'
import {
  adjustBuildingPowerOff,
  assignJob,
  computeAttackPreview,
  getMercenaryCost,
  hireMercenary,
  launchAttack,
  setArtisanWeight,
  setDefaultJob,
  setGovernment,
  setRaidSize,
  setSmelterFuel,
  setSmelterIronRatio,
  setTaxRate,
  type AttackMode,
} from '../../engine/actions'
import { isResourceUnlocked } from '../../engine/economy'
import { hasTrait } from '../../engine/state'
import type {
  CraftResourceId,
  DerivedSnapshot,
  GameState,
  JobId,
  SmelterFuel,
} from '../../engine/types'
import { UI } from '../../i18n/ui'

interface CivicsTabProps {
  state: GameState
  derived: DerivedSnapshot
  mutate: (fn: (s: GameState) => void) => void
}

export function CivicsTab({ state, derived, mutate }: CivicsTabProps) {
  const { run } = state
  const lang = state.settings.lang
  const species = run.species
  const idle = run.jobs.unemployed ?? 0

  const visibleJobs = JOB_ORDER.filter((jid) => {
    if (jid === 'unemployed') return false
    if (!isJobAvailableForSpecies(jid, species)) return false
    return (derived.jobMax[jid] ?? 0) > 0
  })

  const defaultJobChoices: JobId[] = (['unemployed', ...visibleJobs] as JobId[]).filter(
    (jid) => jid === 'unemployed' || JOBS[jid].canBeDefault
  )

  const unlockedCrafts = CRAFT_RESOURCE_IDS.filter((cid) => isResourceUnlocked(state, cid))
  const totalCraftWeight = unlockedCrafts.reduce(
    (sum, cid) => sum + (run.artisanWeights[cid] ?? 0),
    0
  )

  const aliveSoldiers = Math.max(0, run.military.soldiers - run.military.wounded)
  const mercCost = getMercenaryCost(state)
  const fuelFree = hasTrait(state, 'forge_breath')

  return (
    <div>
      {/* 1. CITIZEN JOBS */}
      <div className="panel-box">
        <div className="section-title">
          <span>
            {UI.jobsSection[lang]} —{' '}
            <span className="mono">
              {run.population}/{derived.popCap}
            </span>{' '}
            ({getJobName('unemployed', species, lang)}: <strong className="mono">{idle}</strong>)
          </span>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11 }}>
            <span>{UI.defaultJobLabel[lang]}:</span>
            <select
              value={run.defaultJob}
              onChange={(e) => mutate((s) => setDefaultJob(s, e.target.value as JobId))}
              style={{
                background: 'var(--bg-inset)',
                border: '1px solid var(--border-strong)',
                borderRadius: 4,
                padding: '2px 6px',
                fontSize: 11,
              }}
            >
              {defaultJobChoices.map((jid) => (
                <option key={jid} value={jid}>
                  {getJobName(jid, species, lang)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>{lang === 'zh' ? '工种' : 'Job'}</th>
              <th>{lang === 'zh' ? '职责说明' : 'Effect'}</th>
              <th style={{ textAlign: 'right' }}>{lang === 'zh' ? '在岗 / 上限' : 'Assigned'}</th>
              <th style={{ textAlign: 'right' }}>{lang === 'zh' ? '调配' : 'Assign'}</th>
            </tr>
          </thead>
          <tbody>
            {visibleJobs.map((jid) => {
              const cur = run.jobs[jid] ?? 0
              const max = derived.jobMax[jid] ?? 0
              return (
                <tr key={jid}>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <strong>{getJobName(jid, species, lang)}</strong>
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>{JOBS[jid].desc[lang]}</td>
                  <td className="mono" style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    {cur} / {max >= 9000 ? '∞' : max}
                  </td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <span className="inline-controls">
                      <button
                        type="button"
                        className="btn btn-xs"
                        disabled={cur <= 0}
                        onClick={() => mutate((s) => assignJob(s, jid, -5))}
                      >
                        -5
                      </button>
                      <button
                        type="button"
                        className="btn btn-xs"
                        disabled={cur <= 0}
                        onClick={() => mutate((s) => assignJob(s, jid, -1))}
                      >
                        -1
                      </button>
                      <button
                        type="button"
                        className="btn btn-xs"
                        disabled={idle <= 0 || cur >= max}
                        onClick={() => mutate((s) => assignJob(s, jid, 1))}
                      >
                        +1
                      </button>
                      <button
                        type="button"
                        className="btn btn-xs"
                        disabled={idle <= 0 || cur >= max}
                        onClick={() => mutate((s) => assignJob(s, jid, 5))}
                      >
                        +5
                      </button>
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* 2. ARTISAN WEIGHTS */}
      {(run.buildings.foundry ?? 0) > 0 && unlockedCrafts.length > 0 && (
        <div className="panel-box">
          <div className="section-title">
            <span>{UI.artisanSection[lang]}</span>
            <span className="mono" style={{ display: 'flex', gap: 10 }}>
              <span style={{ color: 'var(--accent-primary)' }}>
                {lang === 'zh' ? '工艺转化率' : 'Craft Ratio'} ×{derived.craftRatio.toFixed(2)}
              </span>
              <span>
                {lang === 'zh' ? '在岗工匠' : 'Artisans'}: {run.jobs.artisan ?? 0}
              </span>
            </span>
          </div>
          <div className="card-grid">
            {unlockedCrafts.map((cid: CraftResourceId) => {
              const w = run.artisanWeights[cid] ?? 0
              const pct = totalCraftWeight > 0 ? Math.round((w / totalCraftWeight) * 100) : 0
              return (
                <div key={cid} className="action-card" style={{ gap: 6 }}>
                  <div className="card-head">
                    <strong>{getResourceName(cid, species, lang)}</strong>
                    <span className="mono">{pct}%</span>
                  </div>
                  <div className="slider-row">
                    <input
                      type="range"
                      min={0}
                      max={10}
                      value={w}
                      onChange={(e) =>
                        mutate((s) => setArtisanWeight(s, cid, Number(e.target.value)))
                      }
                    />
                    <span className="mono" style={{ width: 22, textAlign: 'right' }}>
                      {w}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* 3. SMELTER CONTROL */}
      {(run.buildings.smelter ?? 0) > 0 && (
        <div className="panel-box">
          <div className="section-title">
            <span>
              {UI.smelterSection[lang]} (
              {Math.max(0, (run.buildings.smelter ?? 0) - (run.buildingPoweredOff.smelter ?? 0))}/
              {run.buildings.smelter}{' '}
              {lang === 'zh' ? '运行' : 'Active'})
            </span>
            <span className="inline-controls">
              {fuelFree && (
                <span className="trait-tag mechanic">
                  {lang === 'zh' ? '龙炎吐息 · 免消耗燃料' : 'Forge Breath · Fuel-Free'}
                </span>
              )}
              <button
                type="button"
                className="btn btn-xs"
                disabled={
                  (run.buildings.smelter ?? 0) - (run.buildingPoweredOff.smelter ?? 0) <= 0
                }
                onClick={() => mutate((s) => adjustBuildingPowerOff(s, 'smelter', 1))}
              >
                −1
              </button>
              <button
                type="button"
                className="btn btn-xs"
                disabled={(run.buildingPoweredOff.smelter ?? 0) <= 0}
                onClick={() => mutate((s) => adjustBuildingPowerOff(s, 'smelter', -1))}
              >
                +1
              </button>
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {!fuelFree && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <span>{UI.smelterFuel[lang]}</span>
                <span className="inline-controls">
                  {(['lumber', 'coal', 'oil'] as SmelterFuel[]).map((fuel) => {
                    if (fuel === 'lumber' && species === 'dryad') return null
                    const locked =
                      (fuel === 'coal' && !run.techs.coal_mining) ||
                      (fuel === 'oil' && !run.techs.oil_drilling)
                    return (
                      <button
                        key={fuel}
                        type="button"
                        className={`btn btn-sm ${run.smelter.fuel === fuel ? 'btn-active' : ''}`}
                        disabled={locked}
                        onClick={() => mutate((s) => setSmelterFuel(s, fuel))}
                      >
                        {getResourceName(fuel, species, lang)}
                      </button>
                    )
                  })}
                </span>
              </div>
            )}

            {run.techs.steel_smelting && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 12 }}>
                  <span>{UI.smelterRatio[lang]}</span>
                  <span className="mono">
                    {lang === 'zh' ? '铁增产' : 'Iron'} {run.smelter.ironRatio}% /{' '}
                    {lang === 'zh' ? '炼钢' : 'Steel'} {100 - run.smelter.ironRatio}%
                  </span>
                </div>
                <div className="slider-row">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={run.smelter.ironRatio}
                    onChange={(e) =>
                      mutate((s) => setSmelterIronRatio(s, Number(e.target.value)))
                    }
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. TAXATION & GOVERNMENT */}
      {run.techs.currency && (
        <div className="panel-box">
          <div className="section-title">
            <span>{UI.govSection[lang]}</span>
            <span className="mono">
              {UI.morale[lang]}: {derived.morale.current}% / {derived.morale.cap}%
            </span>
          </div>

          <div style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span>{UI.taxRate[lang]}</span>
              <strong className="mono">{run.taxRate}%</strong>
            </div>
            <div className="slider-row">
              <input
                type="range"
                min={0}
                max={50}
                step={1}
                value={run.taxRate}
                onChange={(e) => mutate((s) => setTaxRate(s, Number(e.target.value)))}
              />
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 6, fontSize: 11, color: 'var(--text-muted)' }}>
              {derived.morale.breakdown.map((b, i) => (
                <span key={i} className="mono">
                  {b.label[lang]}: {b.value >= 0 ? `+${Math.round(b.value)}` : Math.round(b.value)}%
                </span>
              ))}
            </div>
          </div>

          {run.techs.governance && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 12 }}>
                <strong>{lang === 'zh' ? '国家政体选择' : 'Government'}</strong>
                {run.govCooldownDays > 0 && (
                  <span className="mono" style={{ color: 'var(--accent-warn)' }}>
                    {lang === 'zh'
                      ? `改革冷却中：${run.govCooldownDays} 日`
                      : `Reform cooldown: ${run.govCooldownDays}d`}
                  </span>
                )}
              </div>
              <div className="card-grid">
                {GOV_ORDER.map((gid) => {
                  const gdef = GOVERNMENTS[gid]
                  const active = run.government === gid
                  return (
                    <div
                      key={gid}
                      className={`action-card clickable ${active ? 'affordable' : ''}`}
                      style={
                        active
                          ? {
                              borderColor: 'var(--accent-primary)',
                              background: 'var(--accent-primary-soft)',
                            }
                          : undefined
                      }
                      onClick={() => mutate((s) => setGovernment(s, gid))}
                    >
                      <div className="card-head">
                        <span className="card-title">{gdef.name[lang]}</span>
                        {active && (
                          <span className="card-count">
                            {lang === 'zh' ? '当前' : 'Active'}
                          </span>
                        )}
                      </div>
                      <p className="card-desc">{gdef.desc[lang]}</p>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </div>
      )}

      {/* 5. MILITARY & RIVAL NATIONS */}
      {run.techs.diplomacy && (
        <div className="panel-box">
          <div className="section-title">
            <span>{UI.militarySection[lang]}</span>
            <span className="mono">
              {UI.soldiers[lang]}: {aliveSoldiers}/{derived.maxSoldiers} ({UI.wounded[lang]}:{' '}
              {run.military.wounded}) · {UI.armyPower[lang]}: {derived.armyRating}
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
              marginBottom: 12,
            }}
          >
            <div className="slider-row" style={{ flex: '1 1 220px' }}>
              <span style={{ whiteSpace: 'nowrap' }}>
                {UI.raidSize[lang]}: <strong className="mono">{run.military.raidSize}</strong>
              </span>
              <input
                type="range"
                min={1}
                max={Math.max(1, derived.maxSoldiers)}
                value={Math.min(run.military.raidSize, Math.max(1, derived.maxSoldiers))}
                onChange={(e) => mutate((s) => setRaidSize(s, Number(e.target.value)))}
              />
            </div>

            {run.techs.mercenaries && (
              <button
                type="button"
                className="btn btn-sm"
                disabled={
                  run.military.soldiers >= derived.maxSoldiers ||
                  run.resources.money < mercCost
                }
                onClick={() => mutate((s) => hireMercenary(s))}
              >
                {UI.hireMerc[lang]} ({mercCost} {getResourceName('money', species, lang)})
              </button>
            )}
          </div>

          <table className="data-table">
            <thead>
              <tr>
                <th>{lang === 'zh' ? '邻邦势力' : 'Rival Nation'}</th>
                <th style={{ textAlign: 'right' }}>{lang === 'zh' ? '防御军力' : 'Defense'}</th>
                <th style={{ textAlign: 'right' }}>{lang === 'zh' ? '战利品等级' : 'Loot Tier'}</th>
                <th style={{ textAlign: 'right' }}>{lang === 'zh' ? '军事行动' : 'Operations'}</th>
              </tr>
            </thead>
            <tbody>
              {run.foreignPowers.map((fp) => {
                const modes: AttackMode[] = ['ambush', 'raid', 'siege']
                return (
                  <tr key={fp.id}>
                    <td>
                      <strong>{fp.name[lang]}</strong>
                      {fp.annexed && (
                        <span className="trait-tag positive" style={{ marginLeft: 6 }}>
                          {lang === 'zh' ? '已征服' : 'Annexed'}
                        </span>
                      )}
                    </td>
                    <td className="mono" style={{ textAlign: 'right' }}>
                      {fp.military} / {fp.maxMilitary}
                    </td>
                    <td className="mono" style={{ textAlign: 'right' }}>
                      Tier {fp.lootTier}
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <span className="inline-controls">
                        {modes.map((mode) => {
                          const prev = computeAttackPreview(state, fp.id, mode)
                          const label =
                            mode === 'ambush'
                              ? UI.ambush[lang]
                              : mode === 'raid'
                                ? UI.raid[lang]
                                : UI.siege[lang]
                          return (
                            <button
                              key={mode}
                              type="button"
                              className="btn btn-xs"
                              disabled={fp.annexed || prev.readySoldiers <= 0}
                              onClick={() => mutate((s) => launchAttack(s, fp.id, mode))}
                            >
                              {label} ({Math.round(prev.winChance * 100)}%)
                            </button>
                          )
                        })}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
