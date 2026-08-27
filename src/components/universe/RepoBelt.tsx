import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { actions, useDimmed } from '../../lib/store'
import { loadRepos, type Repo } from '../../lib/github'
import { satelliteOrbit, satellitePosition } from '../../data/universe'

/**
 * Public repositories as satellites on one wide, inclined ellipse well outside
 * the project bands. They are informational, so they get far more breathing
 * room than a moon: an orbit of their own, evenly spaced, never beside a
 * planet. Loaded from GitHub when it answers; otherwise the repositories named
 * in the résumé. Nothing else in the scene depends on it.
 */
export function RepoBelt() {
  const [repos, setRepos] = useState<Repo[]>([])
  const group = useRef<THREE.Group>(null)
  const dimmed = useDimmed(false)

  useEffect(() => {
    let alive = true
    loadRepos().then((r) => alive && setRepos(r.slice(0, satelliteOrbit.max)))
    return () => {
      alive = false
    }
  }, [])

  const bodies = useMemo(
    () =>
      repos.map((repo, i) => ({
        repo,
        index: i,
        size: 0.34 + (repo.live ? 0.06 : 0.1),
      })),
    [repos],
  )

  const tmp = useMemo(() => new THREE.Vector3(), [])

  useFrame((s, dt) => {
    const g = group.current
    if (!g) return
    const t = s.clock.elapsedTime
    g.children.forEach((child, i) => {
      satellitePosition(i, bodies.length, t, tmp)
      child.position.copy(tmp)
      child.rotation.y += dt * 0.4
    })
    g.children.forEach((child) => {
      const mesh = child as THREE.Mesh
      const m = mesh.material as THREE.MeshBasicMaterial
      if (m) m.opacity = THREE.MathUtils.lerp(m.opacity, dimmed ? 0.3 : 0.85, Math.min(1, dt * 3))
    })
  })

  if (!bodies.length) return null

  return (
    <group ref={group}>
      {bodies.map((body) => (
        <mesh
          key={body.repo.name}
          onPointerOver={(e) => {
            e.stopPropagation()
            document.body.style.cursor = 'pointer'
            actions.setHovered({
              label: body.repo.name,
              sub: body.repo.language ? `Primary language: ${body.repo.language}` : 'Public repository',
              meta: [body.repo.live ? 'SATELLITE · LIVE FROM GITHUB' : 'SATELLITE · REPOSITORY'],
            })
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto'
            actions.setHovered(null)
          }}
          onClick={(e) => {
            e.stopPropagation()
            window.open(body.repo.url, '_blank', 'noopener')
          }}
        >
          <icosahedronGeometry args={[body.size, 0]} />
          <meshBasicMaterial color="#9fbdf2" transparent opacity={0.85} />
        </mesh>
      ))}
    </group>
  )
}
