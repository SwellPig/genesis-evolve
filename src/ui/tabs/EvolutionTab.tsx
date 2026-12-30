import { CHALLENGE_GENES } from '../../data/crispr'
import { EVOLUTION_ORDER, EVOLUTION_UPGRADES } from '../../data/evolution'
import { SPECIES, TRAITS } from '../../data/species'
import {
  buyEvolutionUpgrade,
  isEvolutionUpgradeVisible,
  toggleChallengeGene,
} from '../../engine/actions'
import { evaluateCost, getEvolutionCost } from '../../engine/economy'
import type { DerivedSnapshot, GameState } from '../../engine/types'
import { UI } from '../../i18n/ui'
import { CostList, EtaLabel } from '../components/CostList'

interface EvolutionTabProps {
  state: GameState
  derived: DerivedSnapshot
  mutate: (fn: (s: GameState) => void) => void
}

export function EvolutionTab({ state, derived, mutate }: EvolutionTabProps) {
  const lang = state.settings.lang
  const visible = EVOLUTION_ORDER.filter((id) => isEvolutionUpgradeVisible(state, id))
  const repeatables = visible.filter((id) => EVOLUTION_UPGRADES[id].repeatable)
  const milestones = visible.filter((id) => !EVOLUTION_UPGRADES[id].repeatable)

  return (
    <div>
      <div className="callout-banner accent">
        <div className="callout-title">
          {lang === 'zh' ? '原始汤演化阶段' : 'Primordial Evolution Stage'}
        </div>
        <p className="callout-body">
          {lang === 'zh'
            ? '点击左侧「采集 RNA」与「转录 DNA」，构筑细胞膜、细胞器与细胞核实现自动合成。随着演化分支展开，你将选择截然不同的生命谱系与专属机制，最终达成【智慧觉醒】迈入文明纪元！'
            : 'Use Gather RNA and Transcribe DNA on the left, then build Membranes, Organelles, and Nuclei for passive synthesis. Choose your metabolic and species lineage to reach Sentience.'}
        </p>
      </div>

      {state.meta.crispr.hardened_genes && (
        <div className="section-block">
          <div className="section-title">
            <span>{UI.challengeGenesTitle[lang]}</span>
            <span className="mono">
              {state.run.activeChallenges.length} / 4 ★
            </span>
          </div>
          <div className="card-grid">
            {CHALLENGE_GENES.map((gene) => {
              const active = state.run.activeChallenges.includes(gene.id)
              return (
                <div
                  key={gene.id}
                  className={`action-card clickable ${active ? 'affordable' : ''}`}
                  style={
                    active
                      ? {
                          borderColor: 'var(--accent-primary)',
                          background: 'var(--accent-primary-soft)',
                        }
                      : undefined
                  }
                  onClick={() => mutate((s) => toggleChallengeGene(s, gene.id))}
                >
                  <div className="card-head">
                    <span className="card-title">{gene.name[lang]}</span>
                    <span className="card-count">{active ? 'ON' : 'OFF'}</span>
                  </div>
                  <p className="card-desc">{gene.desc[lang]}</p>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {repeatables.length > 0 && (
        <div className="section-block">
          <div className="section-title">
            <span>{lang === 'zh' ? '基础细胞结构（可重复强化）' : 'Cellular Structures'}</span>
          </div>
          <div className="card-grid">
            {repeatables.map((id) => {
              const def = EVOLUTION_UPGRADES[id]
              const count = state.run.evolution[id] ?? 0
              const cost = getEvolutionCost(state, id)
              const check = evaluateCost(state, derived, cost)

              return (
                <div
                  key={id}
                  id={`evo-${id}`}
                  className={`action-card clickable ${
                    check.affordable
                      ? 'affordable'
                      : check.blockedByCap
                        ? 'unaffordable blocked-cap'
                        : 'unaffordable'
                  }`}
                  onClick={() => mutate((s) => buyEvolutionUpgrade(s, id))}
                >
                  <div>
                    <div className="card-head">
                      <span className="card-title">{def.name[lang]}</span>
                      <span className="card-count mono">×{count}</span>
                    </div>
                    <p className="card-desc" style={{ marginTop: 4 }}>
                      {def.desc[lang]}
                    </p>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <CostList check={check} species={null} lang={lang} />
                    <div className="card-footer">
                      <EtaLabel check={check} lang={lang} />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {milestones.length > 0 && (
        <div className="section-block">
          <div className="section-title">
            <span>{lang === 'zh' ? '演化里程碑与谱系抉择' : 'Evolutionary Milestones & Branches'}</span>
          </div>
          <div className="card-grid">
            {milestones.map((id) => {
              const def = EVOLUTION_UPGRADES[id]
              const cost = getEvolutionCost(state, id)
              const check = evaluateCost(state, derived, cost)
              const spDef = def.unlocksSpecies ? SPECIES[def.unlocksSpecies] : null
              const isCleared =
                def.unlocksSpecies &&
                state.meta.discoveredSpecies.includes(def.unlocksSpecies)

              return (
                <div
                  key={id}
                  id={`evo-${id}`}
                  className={`action-card clickable ${
                    check.affordable
                      ? 'affordable'
                      : check.blockedByCap
                        ? 'unaffordable blocked-cap'
                        : 'unaffordable'
                  }`}
                  style={
                    def.triggersSentience && check.affordable
                      ? { borderColor: 'var(--accent-primary)' }
                      : undefined
                  }
                  onClick={() => mutate((s) => buyEvolutionUpgrade(s, id))}
                >
                  <div>
                    <div className="card-head">
                      <span className="card-title">
                        {def.name[lang]}
                        {spDef && (
                          <span className="trait-tag mechanic">
                            {spDef.formBadge[lang]}
                          </span>
                        )}
                        {isCleared && (
                          <span className="trait-tag positive">
                            {lang === 'zh' ? '已通关' : 'Cleared'}
                          </span>
                        )}
                      </span>
                    </div>
                    <p className="card-desc" style={{ marginTop: 4 }}>
                      {def.desc[lang]}
                    </p>
                    {spDef && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 6 }}>
                        {spDef.traits.map((tid) => (
                          <span
                            key={tid}
                            className={`trait-tag ${TRAITS[tid].kind}`}
                            title={TRAITS[tid].desc[lang]}
                          >
                            {TRAITS[tid].name[lang]}
                          </span>
                        ))}
                      </div>
                    )}
                    <p className="card-flavor" style={{ marginTop: 6 }}>
                      “{def.flavor[lang]}”
                    </p>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <CostList check={check} species={null} lang={lang} />
                    <div className="card-footer">
                      <EtaLabel check={check} lang={lang} />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
