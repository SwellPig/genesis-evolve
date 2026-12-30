import { RELICS } from '../../data/dilemmas'
import { isPolicyUnlockedInEra, POLICIES, POLICY_ORDER } from '../../data/policies'
import { togglePolicy } from '../../engine/actions'
import type { DerivedSnapshot, GameState } from '../../engine/types'
import { ERA_LABELS } from '../../i18n/ui'

interface PoliciesTabProps {
  state: GameState
  derived: DerivedSnapshot
  mutate: (fn: (s: GameState) => void) => void
}

export function PoliciesTab({
  state,
  derived,
  mutate,
}: PoliciesTabProps) {
  const lang = state.settings.lang
  const { ideology, activePolicies, relics } = state.run

  const orderPct = (ideology.orderLiberty + 100) / 2
  const harmonyPct = (ideology.harmonyDominion + 100) / 2

  return (
    <div>

      {/* 1. IDEOLOGY DUAL-AXIS COMPASS */}
      <div className="panel-box">
        <div className="section-title">
          <span>
            {lang === 'zh' ? '文明思潮罗盘（由历史抉择与颁布法令实时塑造）' : 'Civilization Ideology Compass'}
          </span>
        </div>

        <div className="ideology-bar-wrap">
          <div className="ideology-labels">
            <span>
              {lang === 'zh' ? '秩序 Order（工业/仓储/军纪）' : 'Order (Industry/Caps/Army)'}
            </span>
            <span className="big-num">
              {ideology.orderLiberty > 0
                ? `+${ideology.orderLiberty} ${lang === 'zh' ? '自由' : 'Liberty'}`
                : ideology.orderLiberty < 0
                  ? `${Math.abs(ideology.orderLiberty)} ${lang === 'zh' ? '秩序' : 'Order'}`
                  : lang === 'zh'
                    ? '中庸 0'
                    : 'Balanced 0'}
            </span>
            <span>
              {lang === 'zh' ? '自由 Liberty（科研/士气/商贸）' : 'Liberty (Science/Morale/Trade)'}
            </span>
          </div>
          <div className="ideology-track">
            <div className="ideology-center-line" />
            <div className="ideology-marker" style={{ left: `${orderPct}%` }} />
          </div>
        </div>

        <div className="ideology-bar-wrap" style={{ marginBottom: 0 }}>
          <div className="ideology-labels">
            <span>
              {lang === 'zh' ? '自然共生 Harmony（农业/基因原液）' : 'Harmony (Food/Mutagen)'}
            </span>
            <span className="big-num">
              {ideology.harmonyDominion > 0
                ? `+${ideology.harmonyDominion} ${lang === 'zh' ? '改造' : 'Dominion'}`
                : ideology.harmonyDominion < 0
                  ? `${Math.abs(ideology.harmonyDominion)} ${lang === 'zh' ? '共生' : 'Harmony'}`
                  : lang === 'zh'
                    ? '平衡 0'
                    : 'Balanced 0'}
            </span>
            <span>
              {lang === 'zh' ? '工业改造 Dominion（炼钢/工厂/电网）' : 'Dominion (Steel/Factory/Power)'}
            </span>
          </div>
          <div className="ideology-track">
            <div className="ideology-center-line" />
            <div className="ideology-marker" style={{ left: `${harmonyPct}%` }} />
          </div>
        </div>
      </div>

      {/* 2. SWAPPABLE NATIONAL POLICY CARDS */}
      <div className="section-block">
        <div className="section-title">
          <span>
            {lang === 'zh'
              ? '国家法令政策槽（高利高弊 · 每次调整冷却 8 日）'
              : 'National Policy Cards (Sharp Trade-offs · 8-Day Reform Cooldown)'}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {state.run.policyCooldownDays > 0 && (
              <span
                className="meta-pill mono"
                style={{ color: 'var(--accent-warn)', borderColor: 'var(--accent-warn)' }}
              >
                {lang === 'zh'
                  ? `改革冷却中：${state.run.policyCooldownDays} 日`
                  : `Reform Cooldown: ${state.run.policyCooldownDays}d`}
              </span>
            )}
            <span className="big-num">
              {activePolicies.length} / {derived.maxPolicySlots}{' '}
              <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)' }}>
                {lang === 'zh' ? '槽位' : 'Slots'}
              </span>
            </span>
          </span>
        </div>

        <div className="card-grid">
          {POLICY_ORDER.map((pid) => {
            const def = POLICIES[pid]
            const active = activePolicies.includes(pid)
            const unlocked = isPolicyUnlockedInEra(pid, derived.era)
            const slotsFull = !active && activePolicies.length >= derived.maxPolicySlots
            const onCooldown = state.run.policyCooldownDays > 0
            const canClick = unlocked && !onCooldown && (!slotsFull || active)

            return (
              <div
                key={pid}
                id={`policy-${pid}`}
                className={`action-card ${canClick ? 'clickable' : ''} ${
                  active ? 'affordable' : !canClick ? 'unaffordable' : 'affordable'
                }`}
                style={
                  active
                    ? {
                        borderColor: 'var(--accent-primary)',
                        background: 'var(--accent-primary-soft)',
                      }
                    : undefined
                }
                onClick={() => {
                  if (canClick) {
                    mutate((s) => togglePolicy(s, pid))
                  }
                }}
              >
                <div>
                  <div className="card-head">
                    <span className="card-title">{def.name[lang]}</span>
                    <span className="card-count">
                      {active
                        ? lang === 'zh'
                          ? '生效中'
                          : 'Active'
                        : !unlocked
                          ? ERA_LABELS[def.minEra][lang]
                          : onCooldown
                            ? `${state.run.policyCooldownDays}${lang === 'zh' ? '日冷却' : 'd CD'}`
                            : lang === 'zh'
                              ? '可装配'
                              : 'Equip'}
                    </span>
                  </div>
                  <p className="card-desc" style={{ marginTop: 5 }}>
                    {def.desc[lang]}
                  </p>
                </div>

                <div className="card-footer">
                  <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>
                    {def.orderLibertyShift !== 0 &&
                      (def.orderLibertyShift > 0
                        ? lang === 'zh'
                          ? `自由 +${def.orderLibertyShift}`
                          : `Liberty +${def.orderLibertyShift}`
                        : lang === 'zh'
                          ? `秩序 +${Math.abs(def.orderLibertyShift)}`
                          : `Order +${Math.abs(def.orderLibertyShift)}`)}
                    {def.orderLibertyShift !== 0 && def.harmonyDominionShift !== 0 ? ' · ' : ''}
                    {def.harmonyDominionShift !== 0 &&
                      (def.harmonyDominionShift > 0
                        ? lang === 'zh'
                          ? `改造 +${def.harmonyDominionShift}`
                          : `Dominion +${def.harmonyDominionShift}`
                        : lang === 'zh'
                          ? `共生 +${Math.abs(def.harmonyDominionShift)}`
                          : `Harmony +${Math.abs(def.harmonyDominionShift)}`)}
                  </span>
                  {onCooldown && unlocked ? (
                    <span className="eta-text" style={{ color: 'var(--accent-warn)' }}>
                      {lang === 'zh'
                        ? `冷却 ${state.run.policyCooldownDays} 日`
                        : `${state.run.policyCooldownDays}d cooldown`}
                    </span>
                  ) : active ? (
                    <span className="eta-text ready">{lang === 'zh' ? '点击废止' : 'Click to repeal'}</span>
                  ) : slotsFull && unlocked ? (
                    <span className="eta-text">{lang === 'zh' ? '槽位已满' : 'Slots full'}</span>
                  ) : null}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* 3. CIVILIZATION RELICS VAULT */}
      <div className="section-block">
        <div className="section-title">
          <span>
            {lang === 'zh'
              ? '本局文明圣物陈列馆（探遗迹与历史抉择获取）'
              : 'Run Relics Vault (From Ruins & Dilemmas)'}
          </span>
          <span className="big-num">{relics.length} / 10</span>
        </div>

        {relics.length === 0 ? (
          <div className="panel-box">
            <p className="card-desc">
              {lang === 'zh'
                ? '尚未发掘任何圣物。前往「领土与奇观」占领并考古【远古文明遗迹】，或在定期触发的历史抉择事件中收集本局专属圣物！'
                : 'No Relics unearthed yet. Claim and excavate Ancient Ruins on the Frontier map or resolve Historical Dilemmas!'}
            </p>
          </div>
        ) : (
          <div className="card-grid">
            {relics.map((rid) => {
              const rdef = RELICS[rid]
              return (
                <div
                  key={rid}
                  className="action-card"
                  style={{
                    borderColor: 'var(--accent-primary)',
                    background: 'var(--accent-primary-soft)',
                  }}
                >
                  <div className="card-head">
                    <span className="card-title">{rdef.name[lang]}</span>
                    <span className="card-count">{lang === 'zh' ? '圣物' : 'Relic'}</span>
                  </div>
                  <p className="card-desc">{rdef.desc[lang]}</p>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
