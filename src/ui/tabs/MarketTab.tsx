import { getResourceName, RAW_RESOURCE_IDS, RESOURCES } from '../../data/resources'
import {
  adjustTradeRoute,
  allocateContainer,
  allocateCrate,
  buildContainer,
  buildCrate,
  marketTrade,
} from '../../engine/actions'
import {
  evaluateCost,
  getContainerCost,
  getCrateCost,
  isResourceUnlocked,
} from '../../engine/economy'
import { hasChallenge } from '../../engine/state'
import type { DerivedSnapshot, GameState, RawResourceId } from '../../engine/types'
import { formatNum } from '../../i18n/format'
import { UI } from '../../i18n/ui'
import { CostList } from '../components/CostList'

interface MarketTabProps {
  state: GameState
  derived: DerivedSnapshot
  mutate: (fn: (s: GameState) => void) => void
}

export function MarketTab({ state, derived, mutate }: MarketTabProps) {
  const { run } = state
  const lang = state.settings.lang
  const species = run.species
  const noFreeTrade = hasChallenge(state, 'no_free_trade')

  const tradeableIds: RawResourceId[] = RAW_RESOURCE_IDS.filter(
    (id) => RESOURCES[id].tradeable && isResourceUnlocked(state, id)
  )

  const storableIds: RawResourceId[] = RAW_RESOURCE_IDS.filter(
    (id) =>
      (RESOURCES[id].crateBonus || RESOURCES[id].containerBonus) &&
      isResourceUnlocked(state, id)
  )

  const crateCost = getCrateCost(state)
  const crateCheck = evaluateCost(state, derived, crateCost)
  const containerCost = getContainerCost(state)
  const containerCheck = evaluateCost(state, derived, containerCost)

  const getRouteCount = (res: RawResourceId, dir: 'buy' | 'sell') =>
    run.tradeRoutes.find((r) => r.resource === res && r.direction === dir)?.count ?? 0

  return (
    <div>
      {/* 1. SPOT MARKET */}
      {run.techs.trade && (
        <div className="panel-box">
          <div className="section-title">
            <span>{UI.marketSection[lang]}</span>
            <span className="inline-controls">
              {([1, 10, 100] as const).map((mul) => (
                <button
                  key={mul}
                  type="button"
                  className={`btn btn-xs mono ${
                    run.marketBuyMultiplier === mul ? 'btn-active' : ''
                  }`}
                  onClick={() =>
                    mutate((s) => {
                      s.run.marketBuyMultiplier = mul
                    })
                  }
                >
                  ×{mul}
                </button>
              ))}
            </span>
          </div>

          {noFreeTrade && (
            <div className="callout-banner danger" style={{ padding: '8px 10px' }}>
              <p className="callout-body">
                {lang === 'zh'
                  ? '【挑战基因：禁绝自由贸易】手动买卖已禁用，请使用下方自动贸易路线调配物资。'
                  : '[Challenge Gene: No Free Trade] Manual market trades are disabled; use Trade Routes below.'}
              </p>
            </div>
          )}

          <table className="data-table">
            <thead>
              <tr>
                <th>{lang === 'zh' ? '商品' : 'Resource'}</th>
                <th style={{ textAlign: 'right' }}>{lang === 'zh' ? '当前储量' : 'Stock'}</th>
                <th style={{ textAlign: 'right' }}>{lang === 'zh' ? '买入单价' : 'Buy Price'}</th>
                <th style={{ textAlign: 'right' }}>{lang === 'zh' ? '卖出单价' : 'Sell Price'}</th>
                <th style={{ textAlign: 'right' }}>{lang === 'zh' ? '即时交易' : 'Trade'}</th>
              </tr>
            </thead>
            <tbody>
              {tradeableIds.map((rid) => {
                const def = RESOURCES[rid]
                const price = run.marketPrices[rid] ?? def.basePrice ?? 5
                const buyPrice = price * 1.1
                const sellPrice = price * 0.85
                const qty = run.marketBuyMultiplier

                return (
                  <tr key={rid}>
                    <td>
                      <strong>{getResourceName(rid, species, lang)}</strong>
                    </td>
                    <td className="mono" style={{ textAlign: 'right' }}>
                      {formatNum(run.resources[rid], 0)} / {formatNum(derived.resources[rid].cap, 0)}
                    </td>
                    <td className="mono" style={{ textAlign: 'right', color: 'var(--accent-warn)' }}>
                      {buyPrice.toFixed(1)}
                    </td>
                    <td className="mono" style={{ textAlign: 'right', color: 'var(--accent-pos)' }}>
                      {sellPrice.toFixed(1)}
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <span className="inline-controls">
                        <button
                          type="button"
                          className="btn btn-xs"
                          disabled={
                            noFreeTrade ||
                            run.resources.money < buyPrice ||
                            run.resources[rid] >= derived.resources[rid].cap - 0.5
                          }
                          onClick={() => mutate((s) => marketTrade(s, rid, 'buy', qty))}
                        >
                          {UI.buy[lang]} ×{qty}
                        </button>
                        <button
                          type="button"
                          className="btn btn-xs"
                          disabled={noFreeTrade || run.resources[rid] < 1}
                          onClick={() => mutate((s) => marketTrade(s, rid, 'sell', qty))}
                        >
                          {UI.sell[lang]} ×{qty}
                        </button>
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* 2. AUTOMATED TRADE ROUTES */}
      {run.techs.trade_routes && (
        <div className="panel-box">
          <div className="section-title">
            <span>{UI.tradeRoutesSection[lang]}</span>
            <span className="mono">
              {lang === 'zh' ? '已用路线' : 'Routes'}: {derived.usedTradeRoutes} /{' '}
              {derived.maxTradeRoutes}
            </span>
          </div>

          {derived.maxTradeRoutes === 0 ? (
            <p className="card-desc">
              {lang === 'zh'
                ? '请在城市建设中建造【贸易站】或【深水码头】以获取自动贸易路线额度。'
                : 'Build Trade Posts or Wharfs in the City tab to unlock automated Trade Routes.'}
            </p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>{lang === 'zh' ? '资源' : 'Resource'}</th>
                  <th style={{ textAlign: 'right' }}>{lang === 'zh' ? '自动进口（买入）' : 'Import (Buy)'}</th>
                  <th style={{ textAlign: 'right' }}>{lang === 'zh' ? '自动出口（卖出）' : 'Export (Sell)'}</th>
                </tr>
              </thead>
              <tbody>
                {tradeableIds.map((rid) => {
                  const buyCnt = getRouteCount(rid, 'buy')
                  const sellCnt = getRouteCount(rid, 'sell')
                  const free = derived.maxTradeRoutes - derived.usedTradeRoutes
                  return (
                    <tr key={rid}>
                      <td>
                        <strong>{getResourceName(rid, species, lang)}</strong>
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <span className="inline-controls">
                          <button
                            type="button"
                            className="btn btn-xs"
                            disabled={buyCnt <= 0}
                            onClick={() => mutate((s) => adjustTradeRoute(s, rid, 'buy', -1))}
                          >
                            −
                          </button>
                          <span className="mono" style={{ minWidth: 20, textAlign: 'center' }}>
                            {buyCnt}
                          </span>
                          <button
                            type="button"
                            className="btn btn-xs"
                            disabled={free <= 0}
                            onClick={() => mutate((s) => adjustTradeRoute(s, rid, 'buy', 1))}
                          >
                            +
                          </button>
                        </span>
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <span className="inline-controls">
                          <button
                            type="button"
                            className="btn btn-xs"
                            disabled={sellCnt <= 0}
                            onClick={() => mutate((s) => adjustTradeRoute(s, rid, 'sell', -1))}
                          >
                            −
                          </button>
                          <span className="mono" style={{ minWidth: 20, textAlign: 'center' }}>
                            {sellCnt}
                          </span>
                          <button
                            type="button"
                            className="btn btn-xs"
                            disabled={free <= 0}
                            onClick={() => mutate((s) => adjustTradeRoute(s, rid, 'sell', 1))}
                          >
                            +
                          </button>
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* 3. UNIFIED CRATES & CONTAINERS STORAGE MANAGER */}
      {(run.techs.containerization || run.techs.warehouses) && (
        <div className="panel-box">
          <div className="section-title">
            <span>{UI.cratesSection[lang]}</span>
            <span className="mono">
              {lang === 'zh' ? '闲置货箱' : 'Free Crates'}: <strong>{derived.freeCrates}</strong>
              {run.techs.warehouses && (
                <>
                  {' · '}
                  {lang === 'zh' ? '闲置集装箱' : 'Free Containers'}:{' '}
                  <strong>{derived.freeContainers}</strong>
                </>
              )}
            </span>
          </div>

          <div className="card-grid" style={{ marginBottom: 12 }}>
            {run.techs.containerization && (
              <div className="action-card">
                <div className="card-head">
                  <strong>{UI.craftCrate[lang]}</strong>
                  <span className="card-count mono">
                    {lang === 'zh' ? '已制造' : 'Built'} {run.cratesOwned}
                  </span>
                </div>
                <CostList check={crateCheck} species={species} lang={lang} />
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={!crateCheck.affordable}
                  onClick={() => mutate((s) => buildCrate(s))}
                >
                  {UI.craftCrate[lang]} (+1)
                </button>
              </div>
            )}

            {run.techs.warehouses && (
              <div className="action-card">
                <div className="card-head">
                  <strong>{UI.craftContainer[lang]}</strong>
                  <span className="card-count mono">
                    {lang === 'zh' ? '已制造' : 'Built'} {run.containersOwned}
                  </span>
                </div>
                <CostList check={containerCheck} species={species} lang={lang} />
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={!containerCheck.affordable}
                  onClick={() => mutate((s) => buildContainer(s))}
                >
                  {UI.craftContainer[lang]} (+1)
                </button>
              </div>
            )}
          </div>

          <table className="data-table">
            <thead>
              <tr>
                <th>{lang === 'zh' ? '资源' : 'Resource'}</th>
                <th style={{ textAlign: 'right' }}>{lang === 'zh' ? '当前上限' : 'Cap'}</th>
                {run.techs.containerization && (
                  <th style={{ textAlign: 'right' }}>{lang === 'zh' ? '木质货箱' : 'Crates'}</th>
                )}
                {run.techs.warehouses && (
                  <th style={{ textAlign: 'right' }}>{lang === 'zh' ? '钢制集装箱' : 'Containers'}</th>
                )}
              </tr>
            </thead>
            <tbody>
              {storableIds.map((rid) => {
                const def = RESOURCES[rid]
                const cAlloc = run.crateAlloc[rid] ?? 0
                const kAlloc = run.containerAlloc[rid] ?? 0
                return (
                  <tr key={rid}>
                    <td>
                      <strong>{getResourceName(rid, species, lang)}</strong>
                    </td>
                    <td className="mono" style={{ textAlign: 'right' }}>
                      {formatNum(derived.resources[rid].cap, 0)}
                    </td>
                    {run.techs.containerization && (
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        {def.crateBonus ? (
                          <span className="inline-controls">
                            <button
                              type="button"
                              className="btn btn-xs"
                              disabled={cAlloc <= 0}
                              onClick={() => mutate((s) => allocateCrate(s, rid, -1))}
                            >
                              −
                            </button>
                            <span className="mono" style={{ minWidth: 22, textAlign: 'center' }}>
                              {cAlloc}
                            </span>
                            <button
                              type="button"
                              className="btn btn-xs"
                              disabled={derived.freeCrates <= 0}
                              onClick={() => mutate((s) => allocateCrate(s, rid, 1))}
                            >
                              +
                            </button>
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>—</span>
                        )}
                      </td>
                    )}
                    {run.techs.warehouses && (
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        {def.containerBonus ? (
                          <span className="inline-controls">
                            <button
                              type="button"
                              className="btn btn-xs"
                              disabled={kAlloc <= 0}
                              onClick={() => mutate((s) => allocateContainer(s, rid, -1))}
                            >
                              −
                            </button>
                            <span className="mono" style={{ minWidth: 22, textAlign: 'center' }}>
                              {kAlloc}
                            </span>
                            <button
                              type="button"
                              className="btn btn-xs"
                              disabled={derived.freeContainers <= 0}
                              onClick={() => mutate((s) => allocateContainer(s, rid, 1))}
                            >
                              +
                            </button>
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>—</span>
                        )}
                      </td>
                    )}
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
