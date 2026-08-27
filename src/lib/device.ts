/** Device / capability detection, evaluated once at startup. */

export const isTouch =
  typeof window !== 'undefined' &&
  (window.matchMedia?.('(hover: none) and (pointer: coarse)').matches ?? false)

export const prefersReducedMotion =
  typeof window !== 'undefined' &&
  (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)

export type Tier = 'desktop' | 'tablet' | 'mobile'

/** Screen class, decided once. Drives both the spatial layout and the budgets. */
function detectTier(): Tier {
  if (typeof window === 'undefined') return 'desktop'
  const w = Math.min(window.innerWidth, window.innerHeight)
  if (w < 620) return 'mobile'
  if (w < 900 || isTouch) return 'tablet'
  return 'desktop'
}

export const tier: Tier = detectTier()

function detectLowPower(): boolean {
  if (typeof window === 'undefined') return false
  if (tier !== 'desktop') return true
  const cores = navigator.hardwareConcurrency ?? 8
  if (cores <= 4) return true
  const mem = (navigator as unknown as { deviceMemory?: number }).deviceMemory
  if (mem !== undefined && mem <= 4) return true
  return false
}

export const lowPower = detectLowPower()

/** Particle / geometry budgets. Every count in the scene comes from here. */
export const budget = lowPower
  ? {
      starfield: 2600,
      dust: 500,
      coreParticles: 700,
      beltCount: 90,
      sphereSegments: 24,
      dpr: [1, 1.5] as [number, number],
      bloom: 0.55,
      trails: false,
    }
  : {
      starfield: 7000,
      dust: 1600,
      coreParticles: 2200,
      beltCount: 260,
      sphereSegments: 48,
      dpr: [1, 2] as [number, number],
      bloom: 0.85,
      trails: true,
    }
