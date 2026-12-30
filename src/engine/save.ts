import { generateFrontierMap } from '../data/frontier'
import { createInitialGameState, SAVE_VERSION } from './state'
import type { GameState } from './types'

export const SAVE_STORAGE_KEY = 'genesis_evolve_save_v1'

function utf8ToBase64(str: string): string {
  const bytes = new TextEncoder().encode(str)
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary)
}

function base64ToUtf8(b64: string): string {
  const binary = atob(b64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return new TextDecoder().decode(bytes)
}

export function serializeSave(state: GameState): string {
  const json = JSON.stringify(state)
  return utf8ToBase64(json)
}

export function deserializeSave(encoded: string): GameState | null {
  try {
    const trimmed = encoded.trim()
    if (!trimmed) return null
    const json = trimmed.startsWith('{') ? trimmed : base64ToUtf8(trimmed)
    const parsed = JSON.parse(json) as Partial<GameState>
    if (!parsed || typeof parsed !== 'object' || !parsed.run || !parsed.meta) {
      return null
    }
    return migrateSave(parsed)
  } catch {
    return null
  }
}

export function migrateSave(raw: Partial<GameState>): GameState {
  const fresh = createInitialGameState(Date.now())
  const mapSeed = typeof raw.run?.mapSeed === 'number' ? raw.run.mapSeed : fresh.run.mapSeed
  const frontier =
    Array.isArray(raw.run?.frontier) && raw.run.frontier.length === 25
      ? raw.run.frontier
      : generateFrontierMap(mapSeed)

  const merged: GameState = {
    version: SAVE_VERSION,
    lastTickAt: typeof raw.lastTickAt === 'number' ? raw.lastTickAt : fresh.lastTickAt,
    nextLogId: typeof raw.nextLogId === 'number' ? raw.nextLogId : fresh.nextLogId,
    nextQueueId: typeof raw.nextQueueId === 'number' ? raw.nextQueueId : fresh.nextQueueId,
    run: {
      ...fresh.run,
      ...raw.run,
      starvationSeconds:
        typeof raw.run?.starvationSeconds === 'number' && Number.isFinite(raw.run.starvationSeconds)
          ? Math.max(0, raw.run.starvationSeconds)
          : 0,
      calendar: {
        ...fresh.run.calendar,
        ...(raw.run?.calendar ?? {}),
      },
      resources: {
        ...fresh.run.resources,
        ...(raw.run?.resources ?? {}),
      },
      evolution: {
        ...fresh.run.evolution,
        ...(raw.run?.evolution ?? {}),
      },
      buildings: {
        ...fresh.run.buildings,
        ...(raw.run?.buildings ?? {}),
      },
      jobs: {
        ...fresh.run.jobs,
        ...(raw.run?.jobs ?? {}),
      },
      artisanWeights: {
        ...fresh.run.artisanWeights,
        ...(raw.run?.artisanWeights ?? {}),
      },
      smelter: {
        ...fresh.run.smelter,
        ...(raw.run?.smelter ?? {}),
      },
      military: {
        ...fresh.run.military,
        ...(raw.run?.military ?? {}),
      },
      foreignPowers:
        Array.isArray(raw.run?.foreignPowers) && raw.run.foreignPowers.length > 0
          ? raw.run.foreignPowers
          : fresh.run.foreignPowers,
      mapSeed,
      frontier,
      wonders: { ...(raw.run?.wonders ?? {}) },
      ideology: {
        ...fresh.run.ideology,
        ...(raw.run?.ideology ?? {}),
      },
      activePolicies: Array.isArray(raw.run?.activePolicies) ? raw.run.activePolicies : [],
      relics: Array.isArray(raw.run?.relics) ? raw.run.relics : [],
      mutations: { ...(raw.run?.mutations ?? {}) },
      seenDilemmas: Array.isArray(raw.run?.seenDilemmas) ? raw.run.seenDilemmas : [],
      queue: Array.isArray(raw.run?.queue) ? raw.run.queue : [],
      tradeRoutes: Array.isArray(raw.run?.tradeRoutes) ? raw.run.tradeRoutes : [],
      activeChallenges: Array.isArray(raw.run?.activeChallenges)
        ? raw.run.activeChallenges
        : [],
    },
    meta: {
      ...fresh.meta,
      ...raw.meta,
      crispr: { ...(raw.meta?.crispr ?? {}) },
      achievements: { ...(raw.meta?.achievements ?? {}) },
      discoveredSpecies: Array.isArray(raw.meta?.discoveredSpecies)
        ? raw.meta.discoveredSpecies
        : [],
    },
    settings: {
      ...fresh.settings,
      ...(raw.settings ?? {}),
    },
    logs: Array.isArray(raw.logs) ? raw.logs : fresh.logs,
  }
  return merged
}

export function saveToStorage(state: GameState): boolean {
  try {
    localStorage.setItem(SAVE_STORAGE_KEY, serializeSave(state))
    return true
  } catch {
    return false
  }
}

export function loadFromStorage(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY)
    if (!raw) return null
    return deserializeSave(raw)
  } catch {
    return null
  }
}
