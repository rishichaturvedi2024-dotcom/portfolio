import { useSyncExternalStore } from 'react'
import type { RegionId } from '../data/universe'

/**
 * Tiny external store. Keeps 3D state out of React's render path so that
 * hovering a planet never re-renders the scene graph.
 */

export type Selection =
  | { kind: 'none' }
  | { kind: 'core' }
  | { kind: 'project'; id: string }
  | { kind: 'experience'; id: string }
  | { kind: 'education'; id: string }
  | { kind: 'achievement'; id: string }
  | { kind: 'skills' }
  | { kind: 'contact' }

export type Hovered = { label: string; sub?: string; meta?: string[] } | null

export type Phase = 'loading' | 'intro' | 'live'

type State = {
  phase: Phase
  progress: number
  region: RegionId
  selection: Selection
  hovered: Hovered
  /** Rendering budget; lowered on mobile / weak GPUs. */
  quality: 'high' | 'low'
  reduceMotion: boolean
  /** Bumped to request a camera move; consumed by the CameraRig. */
  flightToken: number
  flightTo: { region: RegionId; focus: Selection } | null
}

let state: State = {
  phase: 'loading',
  progress: 0,
  region: 'core',
  selection: { kind: 'none' },
  hovered: null,
  quality: 'high',
  reduceMotion: false,
  flightToken: 0,
  flightTo: null,
}

const listeners = new Set<() => void>()

function set(partial: Partial<State>) {
  state = { ...state, ...partial }
  listeners.forEach((l) => l())
}

function subscribe(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function getState() {
  return state
}

/**
 * True when something else is focused, so a body should recede. Keeps the
 * "dim everything but the subject" rule in one place.
 */
export function useDimmed(isSelf: boolean): boolean {
  return useStore((s) => s.selection.kind !== 'none' && !isSelf)
}

export function useStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => selector(state),
    () => selector(state),
  )
}

export const actions = {
  setProgress: (progress: number) => set({ progress: Math.min(1, progress) }),
  setPhase: (phase: Phase) => set({ phase }),
  setQuality: (quality: State['quality']) => set({ quality }),
  setReduceMotion: (reduceMotion: boolean) => set({ reduceMotion }),
  setHovered: (hovered: Hovered) => {
    if (hovered === state.hovered) return
    if (hovered && state.hovered && hovered.label === state.hovered.label) return
    set({ hovered })
  },
  /** Fly the camera to a region and optionally open a detail panel. */
  goTo(region: RegionId, focus: Selection = { kind: 'none' }) {
    set({
      region,
      selection: focus,
      hovered: null,
      flightTo: { region, focus },
      flightToken: state.flightToken + 1,
    })
  },
  select(selection: Selection) {
    set({ selection })
  },
  close() {
    set({ selection: { kind: 'none' } })
  },
}
