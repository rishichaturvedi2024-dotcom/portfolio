/**
 * Art direction for the universe, in one place.
 *
 * Every distance, band radius and clearance rule the scene uses lives here so
 * the composition can be tuned without touching rendering code. Nothing in
 * this file is random: positions come from fixed bands, the golden angle and a
 * deterministic separation pass, so a given project always lands in the same
 * place.
 */
import * as THREE from 'three'
import { tier, type Tier } from '../lib/device'

/** 137.507°, the angle that spaces successive items most evenly on a disc. */
export const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))

const DEG = Math.PI / 180

type LayoutSpec = {
  /** Radius of the core star, and the empty shell no major body may enter. */
  coreRadius: number
  coreClearance: number

  /** Radial bands the project planets sit on, nearest first. */
  projectBands: number[]
  /** Inclination of each band's orbital plane, radians. */
  projectInclinations: number[]
  /** Vertical offset of each band's plane — bands are not coplanar. */
  projectPlaneY: number[]
  /** Angle of the first planet; the rest follow by the golden angle. */
  projectStartAngle: number
  /** Body radius for the most and least prominent project. */
  projectSizeRange: [number, number]

  /** Free space each planet owns, as a multiple of its own radius. */
  planetTerritory: number
  /** Hard floor on centre-to-centre distance between two major bodies. */
  minimumPlanetDistance: number

  /** Moons orbit on discrete shells, as multiples of the planet radius. */
  moonShells: number[]
  /** Smallest allowed angular gap between two moons on the same shell. */
  minimumMoonAngle: number

  /** Satellites (repositories) ride one wide, inclined ellipse. */
  satellite: { semiMajor: number; semiMinor: number; inclination: number; y: number; max: number }

  /** Region anchors: direction on the disc (degrees) and distance from core. */
  regions: {
    experience: { angle: number; radius: number; y: number; spacing: number }
    education: { angle: number; radius: number; y: number }
    achievements: { angle: number; radius: number; y: number }[]
    contact: { angle: number; radius: number; y: number }
    skills: { y: number; spread: number; rowGap: number; depth: number }
    /** Shared-technology bridge stars sit above the project bands. */
    bridge: { radius: number; y: number }
  }

  /** How far the camera sits back, as a multiple of the subject's radius. */
  focusDistance: { planet: number; system: number; event: number; minimum: number }
}

const desktop: LayoutSpec = {
  coreRadius: 4.6,
  coreClearance: 15,

  projectBands: [26, 50, 72],
  projectInclinations: [9 * DEG, -14 * DEG, 6 * DEG],
  projectPlaneY: [2, -9, 11],
  projectStartAngle: 28 * DEG,
  projectSizeRange: [3.5, 2.2],

  planetTerritory: 3.2,
  minimumPlanetDistance: 12,

  moonShells: [2.3, 3.4, 4.6],
  minimumMoonAngle: 42 * DEG,

  satellite: { semiMajor: 106, semiMinor: 90, inclination: 24 * DEG, y: -10, max: 18 },

  regions: {
    experience: { angle: 205 * DEG, radius: 112, y: 20, spacing: 38 },
    education: { angle: 68 * DEG, radius: 122, y: 60 },
    achievements: [
      { angle: 296 * DEG, radius: 70, y: -44 },
      { angle: 142 * DEG, radius: 76, y: -28 },
    ],
    contact: { angle: 342 * DEG, radius: 82, y: -56 },
    skills: { y: 104, spread: 20, rowGap: 22, depth: 7 },
    bridge: { radius: 22, y: 34 },
  },

  focusDistance: { planet: 8, system: 7.2, event: 9, minimum: 16 },
}

/** Tablet: same composition, slightly opened up and pulled back. */
const tablet: LayoutSpec = {
  ...desktop,
  coreClearance: 16,
  projectBands: [26, 52, 76],
  planetTerritory: 3.4,
  minimumPlanetDistance: 13,
  satellite: { ...desktop.satellite, semiMajor: 112, semiMinor: 96, max: 14 },
  regions: {
    ...desktop.regions,
    skills: { y: 106, spread: 19, rowGap: 23, depth: 6 },
  },
  focusDistance: { planet: 9, system: 8, event: 10, minimum: 18 },
}

/**
 * Mobile: a deliberately sparser universe. Fewer satellites, wider gaps and
 * bigger bodies, because a phone shows a narrow slice of the scene at once.
 */
const mobile: LayoutSpec = {
  ...desktop,
  coreRadius: 4.8,
  coreClearance: 17,
  projectBands: [30, 60, 88],
  projectInclinations: [7 * DEG, -11 * DEG, 5 * DEG],
  projectPlaneY: [2, -8, 10],
  projectSizeRange: [4, 2.7],
  planetTerritory: 3.6,
  minimumPlanetDistance: 14,
  moonShells: [2.6, 3.9],
  minimumMoonAngle: 60 * DEG,
  satellite: { semiMajor: 126, semiMinor: 108, inclination: 22 * DEG, y: -10, max: 9 },
  regions: {
    ...desktop.regions,
    experience: { angle: 205 * DEG, radius: 130, y: 22, spacing: 40 },
    education: { angle: 68 * DEG, radius: 140, y: 66 },
    achievements: [
      { angle: 296 * DEG, radius: 86, y: -50 },
      { angle: 142 * DEG, radius: 92, y: -32 },
    ],
    contact: { angle: 342 * DEG, radius: 96, y: -62 },
    skills: { y: 118, spread: 18, rowGap: 24, depth: 5 },
    bridge: { radius: 26, y: 38 },
  },
  focusDistance: { planet: 10, system: 9.5, event: 12, minimum: 22 },
}

const byTier: Record<Tier, LayoutSpec> = { desktop, tablet, mobile }

export const universeLayout = byTier[tier]

/* ------------------------------------------------------------------ */
/* Deterministic placement helpers                                     */
/* ------------------------------------------------------------------ */

/** A point on a tilted, vertically offset orbital plane around the core. */
export function orbitalPoint(
  radius: number,
  angle: number,
  inclination: number,
  planeY: number,
  out = new THREE.Vector3(),
): THREE.Vector3 {
  return out.set(
    Math.cos(angle) * radius,
    planeY + Math.sin(angle) * radius * Math.sin(inclination),
    Math.sin(angle) * radius * Math.cos(inclination),
  )
}

/** Polar placement for a whole region: an angle on the disc plus a height. */
export function regionAnchor(angle: number, radius: number, y: number): THREE.Vector3 {
  return new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius)
}

/**
 * Pushes points apart until each pair clears `minDistance`, and keeps every
 * point outside `clearance` of the origin. Deterministic: same input, same
 * output, no randomness anywhere in the loop.
 */
export function separate(
  points: THREE.Vector3[],
  minDistance: number,
  { clearance = 0, iterations = 48 } = {},
): THREE.Vector3[] {
  const p = points.map((v) => v.clone())
  const delta = new THREE.Vector3()
  for (let it = 0; it < iterations; it++) {
    let moved = false
    for (let i = 0; i < p.length; i++) {
      for (let j = i + 1; j < p.length; j++) {
        delta.subVectors(p[j], p[i])
        const d = delta.length()
        if (d >= minDistance || d === 0) continue
        const push = (minDistance - d) / 2
        delta.normalize().multiplyScalar(push)
        p[i].sub(delta)
        p[j].add(delta)
        moved = true
      }
    }
    if (clearance > 0) {
      for (const v of p) {
        const d = v.length()
        if (d > 0 && d < clearance) {
          v.multiplyScalar(clearance / d)
          moved = true
        }
      }
    }
    if (!moved) break
  }
  return p
}

/**
 * Reports the closest pair among the major bodies. Used by the layout audit in
 * development so a spacing regression is visible rather than silent.
 */
export function closestPair(points: { label: string; position: THREE.Vector3 }[]) {
  let best = { a: '', b: '', distance: Infinity }
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      const d = points[i].position.distanceTo(points[j].position)
      if (d < best.distance) best = { a: points[i].label, b: points[j].label, distance: d }
    }
  }
  return best
}
