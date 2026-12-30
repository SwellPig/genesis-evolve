import { useState } from 'react'
import { DILEMMAS } from './data/dilemmas'
import { MUTATION_ORDER, MUTATIONS } from './data/mutations'
import { TECH_ORDER } from './data/tech'
import { isTechAvailable } from './engine/actions'
import { evaluateCost, getMutationCost, getTechCost } from './engine/economy'
import type { ThemeId } from './engine/types'
import { formatDuration } from './i18n/format'
import { UI } from './i18n/ui'
import { DilemmaModal } from './ui/components/DilemmaModal'
import { MadModal } from './ui/components/MadModal'
import { ResourcePanel } from './ui/components/ResourcePanel'
import { SettingsModal } from './ui/components/SettingsModal'
import { SideRail } from './ui/components/SideRail'
import { TopBar } from './ui/components/TopBar'
import { AchievementsTab } from './ui/tabs/AchievementsTab'
import { CityTab } from './ui/tabs/CityTab'
import { CivicsTab } from './ui/tabs/CivicsTab'
import { CrisprTab } from './ui/tabs/CrisprTab'
import { EvolutionTab } from './ui/tabs/EvolutionTab'
import { FrontierTab } from './ui/tabs/FrontierTab'
import { MarketTab } from './ui/tabs/MarketTab'
import { MutationsTab } from './ui/tabs/MutationsTab'
import { PoliciesTab } from './ui/tabs/PoliciesTab'
import { ResearchTab } from './ui/tabs/ResearchTab'
import { useGameEngine } from './ui/useGameEngine'

type TabId =
  | 'evolution'
  | 'city'
  | 'frontier'
  | 'research'
  | 'policies'
  | 'mutations'
  | 'civics'
  | 'market'
  | 'crispr'
  | 'achievements'

const THEME_CYCLE: ThemeId[] = ['obsidian', 'parchment', 'phosphor']

export default function App() {
  const {
    state,
    derived,
    mutate,
    replaceState,
    saveNow,
    offlineBannerSeconds,
    dismissOfflineBanner,
  } = useGameEngine()

  const [activeTab, setActiveTab] = useState<TabId>(() =>
    state.run.stage === 'primordial' ? 'evolution' : 'city'
  )
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [prestigeOpen, setPrestigeOpen] = useState(false)
  const [dilemmaOpen, setDilemmaOpen] = useState(false)

  const lang = state.settings.lang
  const isPrimordial = state.run.stage === 'primordial'

  const effectiveTab: TabId = isPrimordial
    ? ['evolution', 'crispr', 'achievements'].includes(activeTab)
      ? activeTab
      : 'evolution'
    : activeTab === 'evolution'
      ? 'city'
      : activeTab

  const affordableTechCount = isPrimordial
    ? 0
    : TECH_ORDER.filter((tid) => {
        if (!isTechAvailable(state, tid)) return false
        return evaluateCost(state, derived, getTechCost(state, tid)).affordable
      }).length

  const affordableMutationCount = isPrimordial
    ? 0
    : MUTATION_ORDER.filter((mid) => {
        if (state.run.mutations[mid]) return false
        const req = MUTATIONS[mid].requires
        if (req && !state.run.mutations[req]) return false
        return (state.run.resources.mutagen ?? 0) >= getMutationCost(state, mid)
      }).length

  const freePolicySlots = isPrimordial
    ? 0
    : Math.max(0, derived.maxPolicySlots - state.run.activePolicies.length)

  const showMarket = Boolean(
    state.run.techs.trade ||
      state.run.techs.containerization ||
      state.run.techs.warehouses ||
      derived.maxTradeRoutes > 0
  )
  const showCrispr = Boolean(state.run.techs.genetics || state.meta.resets > 0)

  const tabs: { id: TabId; label: string; badge?: number; alert?: boolean }[] = isPrimordial
    ? [
        { id: 'evolution', label: UI.tabEvolution[lang] },
        ...(showCrispr ? [{ id: 'crispr' as const, label: UI.tabCrispr[lang] }] : []),
        { id: 'achievements', label: UI.tabAchievements[lang] },
      ]
    : [
        { id: 'city', label: UI.tabCity[lang] },
        { id: 'frontier', label: UI.tabFrontier[lang] },
        {
          id: 'research',
          label: UI.tabResearch[lang],
          badge: affordableTechCount > 0 ? affordableTechCount : undefined,
        },
        {
          id: 'policies',
          label: UI.tabPolicies[lang],
          badge: state.run.pendingDilemma
            ? 1
            : freePolicySlots > 0
              ? freePolicySlots
              : undefined,
          alert: Boolean(state.run.pendingDilemma),
        },
        {
          id: 'mutations',
          label: UI.tabMutations[lang],
          badge: affordableMutationCount > 0 ? affordableMutationCount : undefined,
        },
        { id: 'civics', label: UI.tabCivics[lang] },
        ...(showMarket ? [{ id: 'market' as const, label: UI.tabMarket[lang] }] : []),
        ...(showCrispr ? [{ id: 'crispr' as const, label: UI.tabCrispr[lang] }] : []),
        { id: 'achievements', label: UI.tabAchievements[lang] },
      ]

  const cycleTheme = () => {
    mutate((s) => {
      const idx = THEME_CYCLE.indexOf(s.settings.theme)
      s.settings.theme = THEME_CYCLE[(idx + 1) % THEME_CYCLE.length]
    })
  }

  return (
    <div className="app-shell">
      <TopBar
        state={state}
        derived={derived}
        onTogglePause={() =>
          mutate((s) => {
            s.settings.paused = !s.settings.paused
          })
        }
        onToggleAccel={() =>
          mutate((s) => {
            if (s.settings.acceleratedTimeSeconds >= 1) {
              s.settings.accelerateEnabled = !s.settings.accelerateEnabled
            }
          })
        }
        onToggleLargeNum={() =>
          mutate((s) => {
            s.settings.largeNumbers = !s.settings.largeNumbers
          })
        }
        onCycleTheme={cycleTheme}
        onToggleLang={() =>
          mutate((s) => {
            s.settings.lang = s.settings.lang === 'zh' ? 'en' : 'zh'
          })
        }
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenPrestige={() => setPrestigeOpen(true)}
      />

      <main className="workspace-grid">
        <ResourcePanel state={state} derived={derived} mutate={mutate} />

        <section className="col-panel col-center">
          <nav className="tab-bar" aria-label="Main workspace tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                id={`tab-${tab.id}`}
                className={`tab-btn ${effectiveTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span className={`tab-badge mono ${tab.alert ? 'alert' : ''}`}>
                    {tab.alert ? '!' : tab.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>

          <div className="workspace-content">
            {offlineBannerSeconds !== null && (
              <div
                className="callout-banner accent"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <p className="callout-body">
                  {lang === 'zh'
                    ? `欢迎回来！离线时长 ${formatDuration(offlineBannerSeconds, lang)} 已存入顶部【2× 加速银行】，可随时开关享用双倍流速。`
                    : `Welcome back! ${formatDuration(offlineBannerSeconds, lang)} of offline time has been stored in your 2× Accelerated Time Bank.`}
                </p>
                <button type="button" className="btn btn-xs" onClick={dismissOfflineBanner}>
                  {UI.close[lang]}
                </button>
              </div>
            )}

            {state.run.pendingDilemma && (
              <div
                className="callout-banner accent"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div className="callout-title" style={{ marginBottom: 2 }}>
                    {lang === 'zh' ? '【历史抉择待裁决】' : '[Historical Dilemma] '}
                    {DILEMMAS[state.run.pendingDilemma].title[lang]}
                  </div>
                  <p className="callout-body">
                    {DILEMMAS[state.run.pendingDilemma].story[lang]}
                  </p>
                </div>
                <button
                  type="button"
                  id="btn-open-dilemma"
                  className="btn btn-primary"
                  onClick={() => setDilemmaOpen(true)}
                >
                  {lang === 'zh' ? '立即做出裁决' : 'Resolve Dilemma'}
                </button>
              </div>
            )}

            {effectiveTab === 'evolution' && (
              <EvolutionTab state={state} derived={derived} mutate={mutate} />
            )}
            {effectiveTab === 'city' && (
              <CityTab
                state={state}
                derived={derived}
                mutate={mutate}
                onOpenMad={() => setPrestigeOpen(true)}
              />
            )}
            {effectiveTab === 'frontier' && (
              <FrontierTab
                state={state}
                derived={derived}
                mutate={mutate}
                onOpenPrestige={() => setPrestigeOpen(true)}
              />
            )}
            {effectiveTab === 'research' && (
              <ResearchTab state={state} derived={derived} mutate={mutate} />
            )}
            {effectiveTab === 'policies' && (
              <PoliciesTab
                state={state}
                derived={derived}
                mutate={mutate}
                onOpenDilemma={() => setDilemmaOpen(true)}
              />
            )}
            {effectiveTab === 'mutations' && (
              <MutationsTab state={state} derived={derived} mutate={mutate} />
            )}
            {effectiveTab === 'civics' && (
              <CivicsTab state={state} derived={derived} mutate={mutate} />
            )}
            {effectiveTab === 'market' && (
              <MarketTab state={state} derived={derived} mutate={mutate} />
            )}
            {effectiveTab === 'crispr' && (
              <CrisprTab state={state} derived={derived} mutate={mutate} />
            )}
            {effectiveTab === 'achievements' && (
              <AchievementsTab state={state} derived={derived} />
            )}
          </div>
        </section>

        <SideRail state={state} derived={derived} mutate={mutate} />
      </main>

      {settingsOpen && (
        <SettingsModal
          state={state}
          mutate={mutate}
          replaceState={replaceState}
          saveNow={saveNow}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {prestigeOpen && (
        <MadModal
          state={state}
          derived={derived}
          mutate={mutate}
          onClose={() => setPrestigeOpen(false)}
        />
      )}

      {dilemmaOpen && state.run.pendingDilemma && (
        <DilemmaModal
          state={state}
          mutate={mutate}
          onClose={() => setDilemmaOpen(false)}
        />
      )}
    </div>
  )
}
