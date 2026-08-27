import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { WorldLabel } from '../universe/WorldLabel'
import { actions, useDimmed, useStore } from '../../lib/store'
import { skillGroupAnchors, skillStars } from '../../data/universe'
import { roundSprite } from '../../lib/sprite'

/**
 * The skill sky. Stars a project or certification actually evidences burn
 * brighter than ones that are only listed — brightness carries meaning.
 */
export function SkillSky() {
  const points = useRef<THREE.Points>(null)
  const inRegion = useStore((s) => s.region === 'skills' || s.selection.kind === 'skills')
  const dimmed = useDimmed(inRegion)
  const hoverIndex = useRef(-1)

  const geometry = useMemo(() => {
    const n = skillStars.length
    const pos = new Float32Array(n * 3)
    const col = new Float32Array(n * 3)
    const size = new Float32Array(n)
    const applied = new THREE.Color('#e6f0ff')
    const listed = new THREE.Color('#6f8bc4')
    for (let i = 0; i < n; i++) {
      const s = skillStars[i]
      pos[i * 3] = s.position.x
      pos[i * 3 + 1] = s.position.y
      pos[i * 3 + 2] = s.position.z
      const c = s.applied ? applied : listed
      col[i * 3] = c.r
      col[i * 3 + 1] = c.g
      col[i * 3 + 2] = c.b
      size[i] = s.size
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    g.setAttribute('aSize', new THREE.BufferAttribute(size, 1))
    return g
  }, [])

  useFrame((s) => {
    if (points.current) {
      const m = points.current.material as THREE.PointsMaterial
      m.opacity = THREE.MathUtils.lerp(m.opacity, inRegion ? 1 : dimmed ? 0.3 : 0.6, 0.05)
      points.current.rotation.y = Math.sin(s.clock.elapsedTime * 0.02) * 0.05
    }
  })

  return (
    <group>
      <points
        ref={points}
        geometry={geometry}
        onPointerMove={(e) => {
          const i = e.index ?? -1
          if (i === hoverIndex.current) return
          hoverIndex.current = i
          const s = skillStars[i]
          if (!s) return
          document.body.style.cursor = 'pointer'
          actions.setHovered({
            label: s.name,
            sub: s.group,
            meta: [s.applied ? 'APPLIED IN PROJECT / CERTIFICATION' : 'IN TOOLKIT'],
          })
        }}
        onPointerOut={() => {
          hoverIndex.current = -1
          document.body.style.cursor = 'auto'
          actions.setHovered(null)
        }}
        onClick={(e) => {
          e.stopPropagation()
          actions.goTo('skills', { kind: 'skills' })
        }}
      >
        <pointsMaterial
          size={0.85}
          map={roundSprite()}
          alphaTest={0.01}
          vertexColors
          transparent
          opacity={0.62}
          depthWrite={false}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
        />
      </points>

      {skillGroupAnchors.map((g) => (
        <WorldLabel
          key={g.id}
          position={[g.position.x, g.position.y + 6.2, g.position.z]}
          size={1.15}
          color="#a9c2ee"
          letterSpacing={0.18}
          near={26}
          far={95}
          active={inRegion}
          maxOpacity={0.8}
        >
          {g.label.toUpperCase()}
        </WorldLabel>
      ))}
    </group>
  )
}
