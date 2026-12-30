import { useState } from 'react'
import {
  CAPITAL_POS,
  isTileAdjacentToExplored,
  TERRAINS,
} from '../../data/frontier'
import { DEDICATIONS, WONDER_ORDER, WONDERS } from '../../data/wonders'
import {
  buildTileOutpost,
  buildWonder,
  claimFrontierTile,
  computeBeastHuntPreview,
  excavateRuins,
  huntBeastLair,
  isWonderUnlocked,
  scoutFrontierTile,
  selectEraDedication,
} from '../../engine/actions'
import {
  evaluateCost,
  getClaimTileCost,
  getOutpostCost,
  getScoutTileCost,
  getWonderCost,
} from '../../engine/economy'
import type { DerivedSnapshot, FrontierTile, GameState } from '../../engine/types'
import { ERA_LABELS } from '../../i18n/ui'
import { CostList, EtaLabel } from '../components/CostList'

interface FrontierTabProps {
  state: GameState
  derived: DerivedSnapshot
  mutate: (fn: (s: GameState) => void) => void
  onOpenPrestige: () => void
}

export function FrontierTab({
  state,
  derived,
  mutate,
  onOpenPrestige,
}: FrontierTabProps) {
  const [selectedCoord, setSelectedCoord] = useState<{ x: number; y: number }>(CAPITAL_POS)
  const lang = state.settings.lang
  const species = state.run.species
  const tiles = state.run.frontier

  const selectedTile: FrontierTile =
    tiles.find((t) => t.x === selectedCoord.x && t.y === selectedCoord.y) ?? tiles[12]

  const isSelectedAdj = isTileAdjacentToExplored(tiles, selectedTile.x, selectedTile.y)
  const tdef = TERRAINS[selectedTile.terrain]

  const scoutCost =
    selectedTile.status === 'fog' && isSelectedAdj
      ? getScoutTileCost(state, selectedTile)
      : null
  const scoutCheck = scoutCost ? evaluateCost(state, derived, scoutCost) : null

  const claimCost =
    selectedTile.status === 'revealed' &&
    !(selectedTile.terrain === 'beast_lair' && selectedTile.beastStrength > 0)
      ? getClaimTileCost(state, selectedTile)
      : null
  const claimCheck = claimCost ? evaluateCost(state, derived, claimCost) : null

  const outpostCost =
    selectedTile.status === 'claimed' && selectedTile.terrain !== 'capital'
      ? getOutpostCost(state, selectedTile)
      : null
  const outpostCheck = outpostCost ? evaluateCost(state, derived, outpostCost) : null

  const beastPreview =
    selectedTile.status === 'revealed' &&
    selectedTile.terrain === 'beast_lair' &&
    selectedTile.beastStrength > 0
      ? computeBeastHuntPreview(state, selectedTile.x, selectedTile.y)
      : null

  return (
    <div>
      {/* 1. 5x5 CONTINENTAL FRONTIER MAP */}
      <div className="section-block">
        <div className="section-title">
          <span>
            {lang === 'zh'
              ? '5×5 世界大陆领土开拓（类似《文明》抢地盘与遗迹探险）'
              : '5×5 Continental Frontier Map'}
          </span>
          <span className="mono" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            {derived.frontierUpkeepFood > 0 && (
              <span style={{ color: 'var(--accent-warn)', fontSize: 12 }}>
                {lang === 'zh' ? '边疆维护' : 'Upkeep'}: -{derived.frontierUpkeepFood.toFixed(1)}{' '}
                {lang === 'zh' ? '粮/s' : 'Food/s'}
                {derived.frontierUpkeepMoney > 0
                  ? ` · -${derived.frontierUpkeepMoney.toFixed(1)}$/s`
                  : ''}
              </span>
            )}
            <span>
              {lang === 'zh' ? '已占领' : 'Claimed'}:{' '}
              <strong className="big-num">{derived.frontier.claimedCount}/25</strong>
            </span>
            <span>
              {lang === 'zh' ? '时代辉煌度' : 'Era Score'}:{' '}
              <strong className="big-num" style={{ color: 'var(--accent-primary)' }}>
                {state.run.eraScore}
              </strong>
            </span>
          </span>
        </div>

        <div className="frontier-layout">
          <div className="frontier-grid" role="grid" aria-label="Continental Frontier Map">
            {tiles.map((tile) => {
              const adj = isTileAdjacentToExplored(tiles, tile.x, tile.y)
              const isSel = tile.x === selectedTile.x && tile.y === selectedTile.y
              const def = TERRAINS[tile.terrain]
              const isHostile =
                tile.status === 'revealed' &&
                tile.terrain === 'beast_lair' &&
                tile.beastStrength > 0
              const needsDig =
                tile.terrain === 'ruins' &&
                (tile.status === 'claimed' || tile.status === 'improved') &&
                !tile.ruinExcavated

              return (
                <button
                  key={`${tile.x}_${tile.y}`}
                  type="button"
                  id={`tile-${tile.x}-${tile.y}`}
                  className={`frontier-tile status-${tile.status} terrain-${tile.terrain} ${
                    adj && tile.status === 'fog' ? 'scoutable' : ''
                  } ${isHostile ? 'hostile' : ''} ${isSel ? 'selected' : ''}`}
                  onClick={() => setSelectedCoord({ x: tile.x, y: tile.y })}
                >
                  <div className="tile-top mono">
                    <span>
                      {tile.x + 1},{tile.y + 1}
                    </span>
                    {tile.status !== 'fog' && (
                      <span
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: '50%',
                          backgroundColor: def.accentToken,
                        }}
                      />
                    )}
                  </div>

                  <div className="tile-name">
                    {tile.status === 'fog'
                      ? adj
                        ? lang === 'zh'
                          ? '未知迷雾'
                          : 'Scout?'
                        : '???'
                      : def.shortTag[lang]}
                  </div>

                  {tile.terrain === 'capital' ? (
                    <span className="tile-badge improved">{lang === 'zh' ? '主城' : 'CAP'}</span>
                  ) : isHostile ? (
                    <span className="tile-badge danger mono">
                      {lang === 'zh' ? `兽${tile.beastStrength}` : `B:${tile.beastStrength}`}
                    </span>
                  ) : needsDig ? (
                    <span className="tile-badge improved">
                      {lang === 'zh' ? '可考古!' : 'DIG!'}
                    </span>
                  ) : tile.status === 'improved' ? (
                    <span className="tile-badge improved">{lang === 'zh' ? '前哨' : 'OUT'}</span>
                  ) : tile.status === 'claimed' ? (
                    <span className="tile-badge claimed">{lang === 'zh' ? '已占' : 'OWN'}</span>
                  ) : tile.status === 'revealed' ? (
                    <span className="tile-badge">{lang === 'zh' ? '可占领' : 'OPEN'}</span>
                  ) : adj ? (
                    <span className="tile-badge">{lang === 'zh' ? '可探索' : 'FOG'}</span>
                  ) : (
                    <span className="tile-badge">—</span>
                  )}
                </button>
              )
            })}
          </div>

          {/* TILE INSPECTOR */}
          <div className="panel-box" style={{ marginBottom: 0 }}>
            <div className="card-head" style={{ marginBottom: 8 }}>
              <span className="card-title" style={{ fontSize: 15 }}>
                {selectedTile.status === 'fog'
                  ? lang === 'zh'
                    ? `未探索迷雾 (${selectedTile.x + 1}, ${selectedTile.y + 1})`
                    : `Unexplored Fog (${selectedTile.x + 1}, ${selectedTile.y + 1})`
                  : `${tdef.name[lang]} (${selectedTile.x + 1}, ${selectedTile.y + 1})`}
              </span>
              <span className="card-count">
                {selectedTile.status === 'fog'
                  ? lang === 'zh'
                    ? '战争迷雾'
                    : 'Fog'
                  : selectedTile.status === 'revealed'
                    ? lang === 'zh'
                      ? '已探明'
                      : 'Revealed'
                    : selectedTile.status === 'claimed'
                      ? lang === 'zh'
                        ? '已纳入版图'
                        : 'Claimed'
                      : lang === 'zh'
                        ? '已建前哨'
                        : 'Improved'}
              </span>
            </div>

            {selectedTile.status === 'fog' ? (
              <div>
                <p className="card-desc" style={{ marginBottom: 10 }}>
                  {isSelectedAdj
                    ? lang === 'zh'
                      ? '这片未知区域紧邻你的已知视野，派遣斥候队即可揭开地形（可能藏有基因泉眼、远古遗迹、地热裂谷或巨兽巢穴！）。'
                      : 'Adjacent to explored territory. Send scouts to uncover Gene Springs, Ruins, Geothermal Rifts, or Beast Lairs!'
                    : lang === 'zh'
                      ? '请先探索并推进至与该格相邻的区域。'
                      : 'Explore an adjacent tile first to reach this sector.'}
                </p>
                {scoutCheck && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <CostList check={scoutCheck} species={species} lang={lang} />
                    <div className="card-footer">
                      <EtaLabel check={scoutCheck} lang={lang} />
                      <button
                        type="button"
                        id="btn-scout-tile"
                        className="btn btn-primary"
                        disabled={!scoutCheck.affordable}
                        onClick={() =>
                          mutate((s) => scoutFrontierTile(s, selectedTile.x, selectedTile.y))
                        }
                      >
                        {lang === 'zh' ? '派遣斥候探索' : 'Scout Tile'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <p className="card-desc">{tdef.desc[lang]}</p>

                <div
                  style={{
                    padding: '8px 10px',
                    borderRadius: 5,
                    background: 'var(--bg-inset)',
                    fontSize: 12,
                  }}
                >
                  <div>
                    <strong style={{ color: 'var(--accent-pos)' }}>
                      {lang === 'zh' ? '占领收益：' : 'Claim Bonus: '}
                    </strong>
                    {tdef.claimEffect[lang]}
                    {selectedTile.terrain !== 'capital' &&
                      (lang === 'zh' ? '（+1 人口上限，+4% 全局仓储）' : ' (+1 Pop, +4% Storage)')}
                  </div>
                  {selectedTile.terrain !== 'capital' && (
                    <div style={{ marginTop: 4 }}>
                      <strong style={{ color: 'var(--accent-primary)' }}>
                        {lang === 'zh' ? `前哨【${tdef.outpostName.zh}】：` : `Outpost (${tdef.outpostName.en}): `}
                      </strong>
                      {tdef.outpostEffect[lang]}
                    </div>
                  )}
                </div>

                {/* BEAST LAIR COMBAT */}
                {beastPreview && (
                  <div className="callout-banner danger" style={{ marginBottom: 0 }}>
                    <div className="callout-title">
                      {lang === 'zh'
                        ? `巨兽盘踞（兽群战力：${beastPreview.beastStrength}）`
                        : `Alpha Beasts Guarding (Strength: ${beastPreview.beastStrength})`}
                    </div>
                    <p className="callout-body" style={{ marginBottom: 8 }}>
                      {lang === 'zh'
                        ? `当前全军战力 ${beastPreview.squadPower}（现役 ${beastPreview.readySoldiers} 人），清剿胜率 ${Math.round(beastPreview.winChance * 100)}%。获胜直接占领并掉落海量基因原液！`
                        : `Army Rating ${beastPreview.squadPower} (${beastPreview.readySoldiers} soldiers) — Win Chance ${Math.round(beastPreview.winChance * 100)}%. Victory claims tile & drops huge Mutagen!`}
                    </p>
                    <button
                      type="button"
                      id="btn-hunt-lair"
                      className="btn btn-danger"
                      disabled={beastPreview.readySoldiers <= 0}
                      onClick={() =>
                        mutate((s) => huntBeastLair(s, selectedTile.x, selectedTile.y))
                      }
                    >
                      {beastPreview.readySoldiers <= 0
                        ? lang === 'zh'
                          ? '请先建兵营招募士兵'
                          : 'Build Barracks First'
                        : lang === 'zh'
                          ? `出兵清剿巨兽 (${Math.round(beastPreview.winChance * 100)}%)`
                          : `Hunt Alpha Beasts (${Math.round(beastPreview.winChance * 100)}%)`}
                    </button>
                  </div>
                )}

                {/* CLAIM TILE */}
                {claimCheck && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <CostList check={claimCheck} species={species} lang={lang} />
                    <div className="card-footer">
                      <EtaLabel check={claimCheck} lang={lang} />
                      <button
                        type="button"
                        id="btn-claim-tile"
                        className="btn btn-primary"
                        disabled={!claimCheck.affordable}
                        onClick={() =>
                          mutate((s) => claimFrontierTile(s, selectedTile.x, selectedTile.y))
                        }
                      >
                        {lang === 'zh' ? '正式占领此格' : 'Claim Territory'}
                      </button>
                    </div>
                  </div>
                )}

                {/* EXCAVATE RUINS */}
                {selectedTile.terrain === 'ruins' &&
                  (selectedTile.status === 'claimed' || selectedTile.status === 'improved') &&
                  !selectedTile.ruinExcavated && (
                    <button
                      type="button"
                      id="btn-excavate-ruins"
                      className="btn btn-pos"
                      onClick={() =>
                        mutate((s) => excavateRuins(s, selectedTile.x, selectedTile.y))
                      }
                    >
                      {lang === 'zh'
                        ? '发掘远古遗迹（+16 基因原液 + 触发历史抉择/圣物！）'
                        : 'Excavate Ancient Ruins (+16 Mutagen + Dilemma/Relic!)'}
                    </button>
                  )}

                {/* BUILD OUTPOST */}
                {outpostCheck && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <CostList check={outpostCheck} species={species} lang={lang} />
                    <div className="card-footer">
                      <EtaLabel check={outpostCheck} lang={lang} />
                      <button
                        type="button"
                        id="btn-build-outpost"
                        className="btn btn-pos"
                        disabled={!outpostCheck.affordable}
                        onClick={() =>
                          mutate((s) => buildTileOutpost(s, selectedTile.x, selectedTile.y))
                        }
                      >
                        {lang === 'zh'
                          ? `兴建前哨：${tdef.outpostName.zh}`
                          : `Build ${tdef.outpostName.en}`}
                      </button>
                    </div>
                  </div>
                )}

                {selectedTile.status === 'improved' && (
                  <div className="eta-text ready">
                    {lang === 'zh'
                      ? `✓ 已建成前哨【${tdef.outpostName.zh}】，持续为帝国输送加成！`
                      : `✓ Outpost ${tdef.outpostName.en} operational!`}
                  </div>
                )}
              </div>
            )}

            {/* Empire Frontier Totals */}
            <div
              className="mono"
              style={{
                marginTop: 12,
                paddingTop: 10,
                borderTop: '1px solid var(--border-subtle)',
                fontSize: 11.5,
                color: 'var(--text-secondary)',
                display: 'flex',
                flexWrap: 'wrap',
                gap: 8,
              }}
            >
              <span>
                {lang === 'zh' ? '领土人口' : 'Pop'} +{derived.frontier.popCapBonus}
              </span>
              <span>
                {lang === 'zh' ? '仓储' : 'Cap'} +{Math.round(derived.frontier.storageMultBonus * 100)}%
              </span>
              {derived.frontier.powerBonus > 0 && (
                <span style={{ color: 'var(--accent-pos)' }}>
                  {lang === 'zh' ? '地热' : 'Geo'} +{derived.frontier.powerBonus}MW
                </span>
              )}
              {derived.frontier.mutagenPerSec > 0 && (
                <span style={{ color: 'var(--res-mutagen)' }}>
                  {lang === 'zh' ? '原液' : 'Mut'} +{derived.frontier.mutagenPerSec.toFixed(2)}/s
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 2. GOLDEN AGE ERA DEDICATION */}
      <div className="section-block">
        <div className="section-title">
          <span>
            {lang === 'zh' ? '黄金时代着力点（随时切换帝国纪元方针）' : 'Golden Age Era Dedication'}
          </span>
          <span className="meta-pill accent">{ERA_LABELS[derived.era][lang]}</span>
        </div>
        <div className="card-grid">
          {DEDICATIONS.map((ded) => {
            const active = state.run.activeDedication === ded.id
            return (
              <div
                key={ded.id}
                id={`dedication-${ded.id}`}
                className={`action-card clickable ${active ? 'affordable' : ''}`}
                style={
                  active
                    ? {
                        borderColor: 'var(--accent-primary)',
                        background: 'var(--accent-primary-soft)',
                      }
                    : undefined
                }
                onClick={() => mutate((s) => selectEraDedication(s, ded.id))}
              >
                <div className="card-head">
                  <span className="card-title">{ded.name[lang]}</span>
                  {active && (
                    <span className="card-count">{lang === 'zh' ? '已激活' : 'Active'}</span>
                  )}
                </div>
                <p className="card-desc">{ded.desc[lang]}</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* 3. WORLD WONDERS GALLERY */}
      <div className="section-block">
        <div className="section-title">
          <span>
            {lang === 'zh' ? '世界奇观（每座每局唯一 · 永久颠覆机制）' : 'World Wonders (Unique Per Run)'}
          </span>
          <span className="big-num">
            {derived.wonderCount} / {WONDER_ORDER.length}
          </span>
        </div>

        <div className="card-grid">
          {WONDER_ORDER.map((wid) => {
            const def = WONDERS[wid]
            const built = Boolean(state.run.wonders[wid])
            const unlocked = isWonderUnlocked(state, wid)
            const cost = getWonderCost(state, wid)
            const check = evaluateCost(state, derived, cost)

            return (
              <div
                key={wid}
                id={`wonder-${wid}`}
                className={`action-card ${!built && unlocked ? 'clickable' : ''} ${
                  built
                    ? ''
                    : !unlocked
                      ? 'unaffordable'
                      : check.affordable
                        ? 'affordable'
                        : check.blockedByCap
                          ? 'unaffordable blocked-cap'
                          : 'unaffordable'
                }`}
                style={
                  built
                    ? {
                        borderColor: 'var(--accent-pos)',
                        background: 'var(--accent-pos-soft)',
                      }
                    : undefined
                }
                onClick={() => {
                  if (!built && unlocked && check.affordable) {
                    mutate((s) => buildWonder(s, wid))
                  }
                }}
              >
                <div>
                  <div className="card-head">
                    <span className="card-title">{def.name[lang]}</span>
                    <span className="card-count mono">
                      {built
                        ? lang === 'zh'
                          ? '已落成'
                          : 'Built'
                        : `${ERA_LABELS[def.era][lang]} · +${def.eraScore}`}
                    </span>
                  </div>
                  <p className="card-desc" style={{ marginTop: 4 }}>
                    {def.desc[lang]}
                  </p>
                  <p className="card-flavor" style={{ marginTop: 4 }}>
                    “{def.flavor[lang]}”
                  </p>
                </div>

                {built ? (
                  wid === 'genesis_monument' ? (
                    <button
                      type="button"
                      className="btn btn-pos btn-sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        onOpenPrestige()
                      }}
                    >
                      {lang === 'zh'
                        ? `启动和平基因飞升 (+${derived.ascensionRewardPreview} 质粒)`
                        : `Trigger Genesis Ascension (+${derived.ascensionRewardPreview})`}
                    </button>
                  ) : (
                    <div className="card-footer">
                      <span className="eta-text ready">
                        {lang === 'zh' ? '✓ 奇观伟力生效中' : '✓ Wonder Active'}
                      </span>
                    </div>
                  )
                ) : !unlocked ? (
                  <div className="card-footer">
                    <span className="eta-text">
                      {lang === 'zh' ? '待前置时代科技解锁' : 'Locked by Era Tech'}
                    </span>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <CostList check={check} species={species} lang={lang} />
                    <div className="card-footer">
                      <EtaLabel check={check} lang={lang} />
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
