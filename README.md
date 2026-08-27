# Career Universe — Rishi Chaturvedi

An interactive portfolio in which a résumé is rendered as an explorable universe.
Built with React, TypeScript, Three.js (React Three Fiber, drei, postprocessing) and Vite.

## Running it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production bundle in dist/
npm run preview  # serve the production bundle
```

No API keys, environment variables or backend are required.

## How the résumé becomes a universe

| Résumé section | Celestial mapping |
| --- | --- |
| The person | The core star at the origin |
| Projects | Planets orbiting the core; size, surface, rings, belts and moon count derive from the project |
| Technologies | Moons orbiting the project that uses them; technologies shared by two projects also appear as a bridge star linked to both |
| Experience | A separate solar system per organisation, orbited by the work done there |
| Education | A constellation — institution, degree, CGPA, coursework |
| Certification / CGPA | Rare celestial events: a pulsar and a supernova |
| Skills | A distant sky, grouped by category; skills evidenced by a project or certification burn brighter |
| GitHub repositories | Satellites on a wide, inclined outer ellipse, live from the GitHub API when available |
| Contact | A transmission relay |

## Spatial composition

Layout is art-directed, not random. Every distance lives in `src/data/layout.ts`:

```ts
universeLayout = {
  coreRadius, coreClearance,          // the star and the empty shell around it
  projectBands, projectInclinations,  // radial bands, each on its own tilted plane
  projectPlaneY, projectSizeRange,
  planetTerritory,                    // free space a planet owns, in its own radii
  minimumPlanetDistance,              // hard floor between major bodies
  moonShells, minimumMoonAngle,       // moons on separated shells, never crowded
  satellite,                          // the wide, inclined repository ellipse
  regions,                            // direction + distance + height per region
  focusDistance,                      // camera distance per subject type
}
```

Rules the layout follows:

- **Radial, not grid.** Projects sit on three bands and are spaced by the golden
  angle (137.5°), so they never line up. Band order, body size and moon budget come
  from how much the résumé documents about each project — hierarchy is earned.
- **Deterministic.** Positions derive from bands, the golden angle and a separation
  pass. `Math.random()` appears only in decorative particles; the same project
  always appears in the same place.
- **Depth.** Each band has its own inclination and vertical offset, regions are
  placed by direction *and* height, and the skill sky sits high above the ecliptic.
- **Breathing room.** Nothing major enters the core's clearance shell; the halo and
  glow are sized to stay inside it.
- **Per tier.** Desktop, tablet and mobile each get their own spacing, with mobile
  deliberately sparser and further apart rather than a shrunken desktop scene.

### Layout audit

The rules are checked, not assumed. In the browser console:

```js
__layoutAudit()   // every spacing rule, with distance vs minimum and pass/fail
```

It samples planet orbits over time (so conjunctions count), and checks planets,
bridge stars, satellites and every region anchor against the minimum distances.
In a dev build, `__view([x,y,z],[tx,ty,tz])`, `__focusProject(id)` and
`__subjectScreen()` are also available for reviewing framings from any angle.

## Structure

```
src/
  data/resume.ts      all résumé content — the single source of truth
  data/universe.ts    derives positions, sizes and colours from that content
  lib/                store, device budgets, GitHub loader
  components/
    universe/         canvas assembly, camera rig, starfield, relay, labels
    planets/          project planets, moons, rings, belts
    stars/            core star, constellation, achievements, skill sky, tech bridges
    systems/          experience solar systems
    hud/              boot screen, intro, HUD, detail panels
```

To use a different résumé, edit `src/data/resume.ts`. Layout, planet traits, orbits and
panel copy are all derived from it — no rendering code hard-codes content.

## Performance

Particle counts, sphere tessellation, device pixel ratio, bloom kernel size and
antialiasing are chosen at startup in `src/lib/device.ts` based on screen size,
CPU cores and device memory. Animation runs on refs inside `useFrame`; React never
re-renders during interaction. Starfields and belts use a single draw call
(points / instanced meshes).

## GitHub data

`src/lib/github.ts` requests public repositories with a 3.5s timeout. Any failure,
rate limit or offline state falls back to the repositories named in the résumé, so the
site behaves identically without network access.
