import { useCallback, useEffect, useRef, useState } from 'react'
import { computeDerived } from '../engine/economy'
import { loadFromStorage, saveToStorage } from '../engine/save'
import { cloneState, createInitialGameState } from '../engine/state'
import { applyElapsedWallTime, stepSimulation } from '../engine/tick'
import type { DerivedSnapshot, GameState } from '../engine/types'

export interface GameController {
  state: GameState
  derived: DerivedSnapshot
  mutate: (fn: (s: GameState) => void) => void
  replaceState: (next: GameState) => void
  saveNow: () => boolean
  offlineBannerSeconds: number | null
  dismissOfflineBanner: () => void
}

const TICK_INTERVAL_MS = 250
const AUTOSAVE_INTERVAL_MS = 10_000

function loadInitialBundle(): {
  state: GameState
  derived: DerivedSnapshot
  offlineSeconds: number | null
} {
  const now = Date.now()
  const loaded = loadFromStorage()
  const base = loaded ?? createInitialGameState(now)
  const deposited = applyElapsedWallTime(base, now)
  return {
    state: cloneState(base),
    derived: computeDerived(base),
    offlineSeconds: deposited >= 10 ? deposited : null,
  }
}

export function useGameEngine(): GameController {
  const [bundle, setBundle] = useState(loadInitialBundle)
  const [offlineBannerSeconds, setOfflineBannerSeconds] = useState<number | null>(
    () => bundle.offlineSeconds
  )

  const stateRef = useRef<GameState | null>(null)
  const latestStateSnapshotRef = useRef<GameState | null>(null)

  useEffect(() => {
    latestStateSnapshotRef.current = bundle.state
    if (!stateRef.current) {
      stateRef.current = cloneState(bundle.state)
    }
  }, [bundle.state])

  const publish = useCallback((working: GameState) => {
    stateRef.current = working
    setBundle({
      state: cloneState(working),
      derived: computeDerived(working),
      offlineSeconds: null,
    })
  }, [])

  const mutate = useCallback(
    (fn: (s: GameState) => void) => {
      const working =
        stateRef.current ??
        (latestStateSnapshotRef.current
          ? cloneState(latestStateSnapshotRef.current)
          : createInitialGameState(Date.now()))
      fn(working)
      publish(working)
    },
    [publish]
  )

  const replaceState = useCallback(
    (next: GameState) => {
      const copy = cloneState(next)
      saveToStorage(copy)
      publish(copy)
    },
    [publish]
  )

  const saveNow = useCallback(() => {
    const working = stateRef.current ?? latestStateSnapshotRef.current
    if (!working) return false
    return saveToStorage(working)
  }, [])

  // Sync theme, large numbers mode & html lang
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', bundle.state.settings.theme)
    document.documentElement.setAttribute(
      'data-large-num',
      String(Boolean(bundle.state.settings.largeNumbers))
    )
    document.documentElement.setAttribute(
      'lang',
      bundle.state.settings.lang === 'zh' ? 'zh-CN' : 'en'
    )
  }, [
    bundle.state.settings.theme,
    bundle.state.settings.largeNumbers,
    bundle.state.settings.lang,
  ])

  // Main 4Hz fixed-step loop — mounted ONCE cleanly so interval never resets!
  useEffect(() => {
    const timer = window.setInterval(() => {
      const working = stateRef.current
      if (!working) return
      const now = Date.now()
      const elapsedSec = Math.max(0, (now - working.lastTickAt) / 1000)

      if (elapsedSec > 10) {
        const deposited = applyElapsedWallTime(working, now)
        if (deposited >= 10) {
          setOfflineBannerSeconds((prev) => (prev ?? 0) + deposited)
        }
      } else {
        working.lastTickAt = now
        const dt = Math.min(2, elapsedSec > 0 ? elapsedSec : TICK_INTERVAL_MS / 1000)
        stepSimulation(working, dt)
      }
      publish(working)
    }, TICK_INTERVAL_MS)

    const autosaveTimer = window.setInterval(() => {
      if (stateRef.current) saveToStorage(stateRef.current)
    }, AUTOSAVE_INTERVAL_MS)

    const handleBeforeUnload = () => {
      if (stateRef.current) saveToStorage(stateRef.current)
    }
    window.addEventListener('beforeunload', handleBeforeUnload)

    return () => {
      window.clearInterval(timer)
      window.clearInterval(autosaveTimer)
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [publish])

  return {
    state: bundle.state,
    derived: bundle.derived,
    mutate,
    replaceState,
    saveNow,
    offlineBannerSeconds,
    dismissOfflineBanner: () => setOfflineBannerSeconds(null),
  }
}
