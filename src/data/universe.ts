/**
 * Derives the spatial composition of the universe from the résumé data.
 *
 * Placement rules — never ad-hoc coordinates:
 *   · projects sit on fixed radial bands, spaced by the golden angle;
 *   · each region owns a direction on the disc and a height, so the six
 *     regions read as separate places inside one connected galaxy;
 *   · a deterministic separation pass guarantees the minimum distances
 *     declared in `layout.ts`.
 * Randomness is confined to decorative particles, never to a portfolio object.
 */
import * as THREE from 'three'
import { achievements, experience, projects, skillGroups, type Project } from './resume'
import { GOLDEN_ANGLE, orbitalPoint, regionAnchor, separate, universeLayout as L } from './layout'

export type RegionId = 'core' | 'projects' | 'experience' | 'skills' | 'education' | 'contact'

/** Deterministic hash -> [0,1). Used only for grain, never for placement. */
function hash01(str: string, salt = 0): number {
  let h = 2166136261 ^ salt
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return ((h >>> 0) % 100000) / 100000
}

export const palette = {
  core: '#cfe4ff',
  coreGlow: '#5b8dff',
  ml: '#7fb2ff',
  solar: '#e8c98a',
  schedule: '#a78bfa',
  skill: '#9fd0ff',
  education: '#bcd4ff',
  experience: '#8ea8ff',
  achievement: '#e3d6ff',
  contact: '#7fe8d8',
}

export const coreRadius = L.coreRadius

/* ------------------------------------------------------------------ */
/* Visual hierarchy                                                    */
/* ------------------------------------------------------------------ */

/**
 * How prominent each project is, 0 = most. Derived from how much the résumé
 * says about it: documented outcomes weigh double the technology count. That
 * ranking decides band, size and moon budget, so hierarchy is earned rather
 * than asserted.
 */
const rankedProjectIds = projects
  .map((p) => ({ id: p.id, weight: p.highlights.length * 2 + p.technologies.length }))
  .sort((a, b) => b.weight - a.weight)
  .map((r) => r.id)

const rankOf = (id: string) => rankedProjectIds.indexOf(id)

/* ------------------------------------------------------------------ */
/* Projects → planets                                                  */
/* ------------------------------------------------------------------ */

export type MoonSpec = {
  name: string
  /** Absolute distance from the planet centre. */
  orbit: number
  radius: number
  inclination: number
  phase: number
  speed: number
}

export type PlanetSpec = {
  project: Project
  /** Orbit radius from the core star. */
  orbitRadius: number
  orbitSpeed: number
  orbitTilt: number
  orbitPhase: number
  /** Vertical offset of this planet's orbital plane. */
  planeY: number
  radius: number
  /** Free space the planet owns; also the camera's framing radius. */
  territory: number
  /** 0 = most prominent project. */
  rank: number
  color: string
  accent: string
  spinSpeed: number
  /** Visual traits, each justified by a real property of the project. */
  hasRing: boolean
  hasAtmosphere: boolean
  hasBelt: boolean
  surface: 'banded' | 'crystalline' | 'terraced'
  moons: MoonSpec[]
}

const projectStyle: Record<
  string,
  Pick<PlanetSpec, 'color' | 'accent' | 'hasRing' | 'hasAtmosphere' | 'hasBelt' | 'surface'>
> = {
  // Support assistant: a dense atmosphere, because everything passes through a guard layer.
  'support-assistant': {
    color: palette.ml,
    accent: '#dbe9ff',
    hasRing: false,
    hasAtmosphere: true,
    hasBelt: false,
    surface: 'banded',
  },
  // Solar monitor: ringed and warm, since it studies energy from a star.
  'solar-monitor': {
    color: palette.solar,
    accent: '#fff2d6',
    hasRing: true,
    hasAtmosphere: true,
    hasBelt: false,
    surface: 'terraced',
  },
  // Scheduler: a belt of separate bodies that must never collide.
  'or-scheduler': {
    color: palette.schedule,
    accent: '#e6dcff',
    hasRing: false,
    hasAtmosphere: false,
    hasBelt: true,
    surface: 'crystalline',
  },
}

/**
 * Technologies orbit their project on discrete shells, spread by the golden
 * angle and then widened until no two on a shell sit closer than the minimum
 * angle. The innermost shell clears the planet's surface and any ring, so a
 * moon can never intersect the body it belongs to.
 */
function buildMoons(technologies: string[], planetRadius: number): MoonSpec[] {
  const shells = L.moonShells
  const byShell: string[][] = shells.map(() => [])
  technologies.forEach((tech, i) => byShell[i % shells.length].push(tech))

  return byShell.flatMap((names, shellIndex) => {
    if (!names.length) return []
    const angles = names.map((_, i) => (i * GOLDEN_ANGLE) % (Math.PI * 2)).sort((a, b) => a - b)
    const target = Math.min(L.minimumMoonAngle, (Math.PI * 2) / names.length)
    for (let pass = 0; pass < 24 && names.length > 1; pass++) {
      let moved = false
      for (let i = 0; i < angles.length; i++) {
        const j = (i + 1) % angles.length
        let gap = angles[j] - angles[i]
        if (gap < 0) gap += Math.PI * 2
        if (gap < target - 1e-4) {
          const push = (target - gap) / 2
          angles[i] -= push
          angles[j] += push
          moved = true
        }
      }
      if (!moved) break
    }

    const orbit = planetRadius * shells[shellIndex]
    return names.map((name, i) => ({
      name,
      orbit,
      radius: Math.min(0.36, planetRadius * 0.11) + hash01(name, 7) * 0.05,
      // Each shell is tipped differently, so the shells read as separate paths.
      inclination: (shellIndex - (shells.length - 1) / 2) * 0.36 + (hash01(name, 13) - 0.5) * 0.1,
      phase: angles[i],
      // Inner shells move faster, as real satellites do.
      speed: 0.26 / (1 + shellIndex * 0.55),
    }))
  })
}

export const planets: PlanetSpec[] = projects.map((project) => {
  const style = projectStyle[project.id]
  const rank = rankOf(project.id)
  const band = Math.min(rank, L.projectBands.length - 1)
  const [big, small] = L.projectSizeRange
  const t = projects.length > 1 ? rank / (projects.length - 1) : 0
  const radius = big + (small - big) * t

  return {
    project,
    orbitRadius: L.projectBands[band],
    // Outer bands drift more slowly, so the composition stays legible.
    orbitSpeed: 0.05 / (1 + band * 0.8),
    orbitTilt: L.projectInclinations[band],
    // Golden-angle separation keeps the planets from ever lining up.
    orbitPhase: L.projectStartAngle + rank * GOLDEN_ANGLE,
    planeY: L.projectPlaneY[band],
    radius,
    territory: radius * L.planetTerritory,
    rank,
    spinSpeed: 0.09 + hash01(project.id, 17) * 0.08,
    moons: buildMoons(project.technologies, radius),
    ...style,
  }
})

/** Position of a planet at time t (seconds). Shared by render + camera. */
export function planetPosition(p: PlanetSpec, t: number, out = new THREE.Vector3()) {
  return orbitalPoint(p.orbitRadius, p.orbitPhase + t * p.orbitSpeed, p.orbitTilt, p.planeY, out)
}

/** Worst-case approach between two planets, sampled over a long window. */
function closestApproach(a: PlanetSpec, b: PlanetSpec): number {
  const pa = new THREE.Vector3()
  const pb = new THREE.Vector3()
  let min = Infinity
  for (let step = 0; step < 720; step++) {
    const t = (step / 720) * 1200
    planetPosition(a, t, pa)
    planetPosition(b, t, pb)
    min = Math.min(min, pa.distanceTo(pb))
  }
  return min
}

/* ------------------------------------------------------------------ */
/* Technologies → bridge stars linking the projects that share them    */
/* ------------------------------------------------------------------ */

const techToProjects = new Map<string, string[]>()
for (const p of projects) {
  for (const t of p.technologies) {
    techToProjects.set(t, [...(techToProjects.get(t) ?? []), p.id])
  }
}

export type BridgeStar = {
  name: string
  projectIds: string[]
  position: THREE.Vector3
  shared: boolean
}

/** Only technologies used by more than one project are placed. */
const sharedTech = [...techToProjects.entries()].filter(([, ids]) => ids.length > 1)

export const bridgeStars: BridgeStar[] = (() => {
  const { radius, y } = L.regions.bridge
  // Above the inner band, on the opposite side from the first planet, then
  // separated so the two markers never crowd each other or the core.
  const raw = sharedTech.map((_, i) =>
    regionAnchor(L.projectStartAngle + Math.PI / 2 + i * GOLDEN_ANGLE, radius, y + i * 4.5),
  )
  const spaced = separate(raw, L.minimumPlanetDistance, { clearance: L.coreClearance })
  return sharedTech.map(([name, ids], i) => ({
    name,
    projectIds: ids,
    shared: true,
    position: spaced[i],
  }))
})()

/* ------------------------------------------------------------------ */
/* Experience → solar systems                                          */
/* ------------------------------------------------------------------ */

export type SystemSpec = {
  experience: (typeof experience)[number]
  position: THREE.Vector3
  starRadius: number
  /** Recent / only experience is the most prominent. */
  prominence: number
  bodies: { label: string; radius: number; orbit: number; speed: number; tilt: number; phase: number }[]
}

export const systems: SystemSpec[] = experience.map((exp, i) => {
  const prominence = 1 - i * 0.28
  const cfg = L.regions.experience
  // Successive roles step further out along the same direction, so the
  // employer region reads as one place with a timeline running through it.
  const position = regionAnchor(cfg.angle + i * 0.22, cfg.radius + i * cfg.spacing, cfg.y - i * 12)
  const bodies = exp.technologies.map((label, j) => ({
    label,
    radius: 0.5 + hash01(label, 3) * 0.16,
    // Two clear shells rather than one crowded ring.
    orbit: 6.5 + (j % 2) * 4 + Math.floor(j / 2) * 1.6,
    speed: 0.24 / (1 + (j % 2) * 0.5),
    tilt: (j % 2 === 0 ? 1 : -1) * 0.3 + (hash01(label, 9) - 0.5) * 0.14,
    phase: j * GOLDEN_ANGLE,
  }))
  return {
    experience: exp,
    position,
    starRadius: 3.4 * prominence + 0.8,
    prominence,
    bodies,
  }
})

/* ------------------------------------------------------------------ */
/* Education → constellation                                           */
/* ------------------------------------------------------------------ */

export const educationAnchor = regionAnchor(
  L.regions.education.angle,
  L.regions.education.radius,
  L.regions.education.y,
)

/** A deliberate constellation figure, not a random scatter. */
const constellationShape: [number, number, number][] = [
  [0, 8.5, 0],
  [-8.6, 3.2, 2.6],
  [8.4, 3.8, -2.4],
  [-4.6, -3.4, 1.4],
  [4.8, -3, -1.5],
  [0, -8.8, 0.8],
  [-12.6, -6.8, 3.6],
  [12.4, -7.3, -3.4],
]

export const constellationEdges: [number, number][] = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 4],
  [3, 5],
  [4, 5],
  [3, 6],
  [4, 7],
]

export type ConstellationStar = {
  position: THREE.Vector3
  size: number
  label: string
  sub?: string
}

/** Node 0 is the institution; the rest carry degree, dates and coursework. */
export const constellationStars: ConstellationStar[] = (() => {
  const edu = {
    institution: 'Vellore Institute of Technology (VIT)',
    duration: '2024 — 2028 (Expected)',
  }
  const labels: { label: string; sub?: string; size: number }[] = [
    { label: edu.institution, sub: 'Vellore, Tamil Nadu', size: 1.6 },
    { label: 'B.Tech CSE (IoT)', sub: 'Degree programme', size: 0.95 },
    { label: 'CGPA 9.19 / 10', sub: 'Cumulative', size: 1.2 },
    { label: edu.duration, sub: 'Duration', size: 0.8 },
    { label: 'Machine Learning', sub: 'Coursework', size: 0.7 },
    { label: 'Artificial Intelligence', sub: 'Coursework', size: 0.7 },
    { label: 'Data Structures & Algorithms', sub: 'Coursework', size: 0.7 },
    { label: 'Operating Systems · DBMS · Networks', sub: 'Coursework', size: 0.7 },
  ]
  return constellationShape.map((p, i) => ({
    position: new THREE.Vector3(...p).add(educationAnchor),
    size: labels[i].size,
    label: labels[i].label,
    sub: labels[i].sub,
  }))
})()

/* ------------------------------------------------------------------ */
/* Skills → a sky above the whole composition                          */
/* ------------------------------------------------------------------ */

export type SkillStar = {
  name: string
  group: string
  groupId: string
  position: THREE.Vector3
  size: number
  /** Bright if the skill is evidenced by a project or certification. */
  applied: boolean
}

const appliedNames = new Set<string>([
  ...projects.flatMap((p) => p.technologies),
  ...achievements.flatMap((a) => a.tags ?? []),
])

export const skillsAnchor = new THREE.Vector3(0, L.regions.skills.y, 0)

/**
 * Groups sit on two clearly separated rows so no two category labels ever
 * collide from the region's framing.
 */
const skillGroupLayout = skillGroups.map((group, gi) => {
  const perRow = Math.ceil(skillGroups.length / 2)
  const row = gi < perRow ? 0 : 1
  const col = gi - row * perRow
  const cols = row === 0 ? perRow : skillGroups.length - perRow
  const { spread, rowGap, depth } = L.regions.skills
  const x = cols === 1 ? 0 : -spread + (col / (cols - 1)) * spread * 2
  const y = row === 0 ? rowGap / 2 : -rowGap / 2
  const z = ((gi % 3) - 1) * depth
  return { group, position: new THREE.Vector3(x, y, z).add(skillsAnchor) }
})

export const skillStars: SkillStar[] = skillGroupLayout.flatMap(({ group, position }) => {
  // A golden-angle spiral inside each group, then separated so none overlap.
  const raw = group.items.map((name, si) => {
    const a = si * GOLDEN_ANGLE
    const r = 2 + (si / Math.max(group.items.length - 1, 1)) * 2.8
    return new THREE.Vector3(Math.cos(a) * r, (hash01(name, 29) - 0.5) * 2.4, Math.sin(a) * r * 0.85)
  })
  const spaced = separate(raw, 1.5)
  return group.items.map((name, si) => ({
    name,
    group: group.label,
    groupId: group.id,
    position: spaced[si].clone().add(position),
    size: appliedNames.has(name) ? 0.46 : 0.26,
    applied: appliedNames.has(name),
  }))
})

export const skillGroupAnchors = skillGroupLayout.map(({ group, position }) => ({
  id: group.id,
  label: group.label,
  count: group.items.length,
  position,
}))

/* ------------------------------------------------------------------ */
/* Achievements → rare celestial events, in the outer region           */
/* ------------------------------------------------------------------ */

export type AchievementSpec = {
  achievement: (typeof achievements)[number]
  position: THREE.Vector3
}

export const achievementSpecs: AchievementSpec[] = achievements.map((a, i) => {
  const cfg = L.regions.achievements[Math.min(i, L.regions.achievements.length - 1)]
  return { achievement: a, position: regionAnchor(cfg.angle, cfg.radius, cfg.y) }
})

/* ------------------------------------------------------------------ */
/* Satellites → repositories on one wide, inclined ellipse             */
/* ------------------------------------------------------------------ */

export const satelliteOrbit = L.satellite

/**
 * Satellites are informational, so they get a whole orbit of their own: far
 * outside the project bands, tilted well off the ecliptic, evenly spaced.
 */
export function satellitePosition(index: number, count: number, t: number, out = new THREE.Vector3()) {
  const { semiMajor, semiMinor, inclination, y } = L.satellite
  const a = (index / Math.max(count, 1)) * Math.PI * 2 + t * 0.018
  return out.set(
    Math.cos(a) * semiMajor,
    y + Math.sin(a) * semiMinor * Math.sin(inclination),
    Math.sin(a) * semiMinor * Math.cos(inclination),
  )
}

/* ------------------------------------------------------------------ */
/* Contact → transmission relay, the most distant region               */
/* ------------------------------------------------------------------ */

export const contactAnchor = regionAnchor(
  L.regions.contact.angle,
  L.regions.contact.radius,
  L.regions.contact.y,
)

/* ------------------------------------------------------------------ */
/* Camera framings per region                                          */
/* ------------------------------------------------------------------ */

export type Framing = { position: THREE.Vector3; target: THREE.Vector3 }

/**
 * A framing is a direction to view a region from plus a distance, so all six
 * share one camera language instead of six hand-set positions.
 */
function framing(target: THREE.Vector3, dir: THREE.Vector3, distance: number): Framing {
  return {
    target: target.clone(),
    position: target.clone().addScaledVector(dir.clone().normalize(), distance),
  }
}

const outerBand = L.projectBands[L.projectBands.length - 1]

/**
 * Outlying regions are always approached from further out, with a slight
 * sideways swing. Looking back at the subject therefore keeps the core system
 * in the background: the regions read as places in one galaxy, never as
 * separate pages on a black screen.
 */
function fromOutside(target: THREE.Vector3, distance: number, swing = 0.32, lift = 0.28): Framing {
  const outward = target.clone().setY(0).normalize()
  const tangent = new THREE.Vector3(-outward.z, 0, outward.x)
  const dir = outward
    .multiplyScalar(1)
    .addScaledVector(tangent, swing)
    .add(new THREE.Vector3(0, lift, 0))
  return framing(target, dir, distance)
}

export const framings: Record<RegionId, Framing> = {
  // Close enough that the star dominates, far enough that its clearance reads.
  // Looked down on from three-quarters: the star sits clear of its planets
  // instead of lining up with whichever one happens to be behind it.
  // High enough that the inner orbit projects as a wide ellipse below the
  // star: whichever planet is currently passing never overlaps it.
  core: framing(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.1, 0.78, 1), L.projectBands[0] * 3),
  // Three-quarter view from above: the bands separate by depth, not overlap.
  projects: framing(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0.16, 0.75, 1), outerBand * 1.8),
  experience: fromOutside(systems[0].position, systems[0].starRadius * L.focusDistance.system + 16, 0.42, 0.24),
  skills: framing(skillsAnchor, new THREE.Vector3(0, -0.12, 1), L.regions.skills.spread * 3.4),
  education: fromOutside(educationAnchor, 56, 0.26, 0.12),
  contact: fromOutside(contactAnchor, 34, 0.3, 0.3),
}

export const universeRadius = 210

/* ------------------------------------------------------------------ */
/* Layout audit                                                        */
/* ------------------------------------------------------------------ */

export type AuditRow = { pair: string; distance: number; minimum: number; ok: boolean }

/**
 * Verifies the composition honours its own spacing rules: planets against each
 * other across their whole orbits, planets against the core's clearance, and
 * every major body against every other. Available as `window.__layoutAudit()`.
 */
export function layoutAudit(): AuditRow[] {
  const rows: AuditRow[] = []

  for (let i = 0; i < planets.length; i++) {
    for (let j = i + 1; j < planets.length; j++) {
      const d = closestApproach(planets[i], planets[j])
      const minimum = L.minimumPlanetDistance + (planets[i].territory + planets[j].territory) / 2
      rows.push({
        pair: `${planets[i].project.id} <-> ${planets[j].project.id}`,
        distance: d,
        minimum,
        ok: d >= minimum,
      })
    }
  }

  for (const p of planets) {
    const d = p.orbitRadius - p.radius
    rows.push({
      pair: `core <-> ${p.project.id}`,
      distance: d,
      minimum: L.coreClearance,
      ok: d >= L.coreClearance,
    })
  }

  // Bridge stars and satellites must also stay clear of every planet orbit.
  for (const b of bridgeStars) {
    for (const p of planets) {
      let min = Infinity
      const pos = new THREE.Vector3()
      for (let step = 0; step < 180; step++) {
        planetPosition(p, (step / 180) * 1200, pos)
        min = Math.min(min, pos.distanceTo(b.position))
      }
      rows.push({
        pair: `bridge:${b.name} <-> ${p.project.id}`,
        distance: min,
        minimum: L.minimumPlanetDistance,
        ok: min >= L.minimumPlanetDistance,
      })
    }
  }

  {
    const count = L.satellite.max
    const sat = new THREE.Vector3()
    const pos = new THREE.Vector3()
    let worst = Infinity
    for (let i = 0; i < count; i++) {
      for (let step = 0; step < 120; step++) {
        const t = (step / 120) * 1200
        satellitePosition(i, count, t, sat)
        for (const p of planets) {
          planetPosition(p, t, pos)
          worst = Math.min(worst, pos.distanceTo(sat))
        }
      }
    }
    rows.push({
      pair: 'satellites <-> planets',
      distance: worst,
      minimum: L.minimumPlanetDistance,
      ok: worst >= L.minimumPlanetDistance,
    })
  }

  const majorPositions: { label: string; position: THREE.Vector3 }[] = [
    ...systems.map((sy) => ({ label: `system:${sy.experience.id}`, position: sy.position })),
    ...achievementSpecs.map((a) => ({ label: `event:${a.achievement.id}`, position: a.position })),
    { label: 'education', position: educationAnchor },
    { label: 'contact', position: contactAnchor },
  ]
  {
    const count = L.satellite.max
    const sat = new THREE.Vector3()
    for (const m of majorPositions) {
      let worst = Infinity
      for (let i = 0; i < count; i++) {
        for (let step = 0; step < 90; step++) {
          satellitePosition(i, count, (step / 90) * 1200, sat)
          worst = Math.min(worst, sat.distanceTo(m.position))
        }
      }
      rows.push({
        pair: `satellites <-> ${m.label}`,
        distance: worst,
        minimum: L.minimumPlanetDistance,
        ok: worst >= L.minimumPlanetDistance,
      })
    }
  }

  const majors: { label: string; position: THREE.Vector3 }[] = [
    ...systems.map((s) => ({ label: `system:${s.experience.id}`, position: s.position })),
    ...achievementSpecs.map((a) => ({ label: `event:${a.achievement.id}`, position: a.position })),
    { label: 'education', position: educationAnchor },
    { label: 'contact', position: contactAnchor },
    ...bridgeStars.map((b) => ({ label: `bridge:${b.name}`, position: b.position })),
  ]
  for (let i = 0; i < majors.length; i++) {
    for (let j = i + 1; j < majors.length; j++) {
      const d = majors[i].position.distanceTo(majors[j].position)
      rows.push({
        pair: `${majors[i].label} <-> ${majors[j].label}`,
        distance: d,
        minimum: L.minimumPlanetDistance,
        ok: d >= L.minimumPlanetDistance,
      })
    }
  }

  return rows
}

if (typeof window !== 'undefined') {
  ;(window as unknown as Record<string, unknown>).__layoutAudit = layoutAudit
}
