import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Line } from '@react-three/drei'
import { WorldLabel } from '../universe/WorldLabel'
import { actions, useDimmed, useStore } from '../../lib/store'
import { constellationEdges, constellationStars, educationAnchor } from '../../data/universe'
import { education } from '../../data/resume'

/** Education drawn as a named constellation: institution at the apex. */
export function Constellation() {
  const group = useRef<THREE.Group>(null)
  const selected = useStore((s) => s.selection.kind === 'education')
  const region = useStore((s) => s.region === 'education')
  const active = selected || region
  const dimmed = useDimmed(active)

  const segments = useMemo(
    () =>
      constellationEdges.map(([a, b]) => [
        constellationStars[a].position.clone(),
        constellationStars[b].position.clone(),
      ]),
    [],
  )

  useFrame((s) => {
    if (group.current) {
      const t = s.clock.elapsedTime
      group.current.rotation.y = Math.sin(t * 0.05) * 0.06
      group.current.rotation.x = Math.cos(t * 0.04) * 0.03
    }
  })

  const open = (e: { stopPropagation: () => void }) => {
    e.stopPropagation()
    actions.goTo('education', { kind: 'education', id: education[0].id })
  }

  return (
    <group ref={group} position={educationAnchor} >
      <group position={educationAnchor.clone().negate()}>
        {segments.map((pts, i) => (
          <Line
            key={i}
            points={pts}
            color="#bcd4ff"
            transparent
            opacity={active ? 0.45 : dimmed ? 0.07 : 0.2}
            lineWidth={1}
            raycast={() => null}
          />
        ))}

        {constellationStars.map((star, i) => (
          <group key={star.label} position={star.position}>
            <mesh
              onClick={open}
              onPointerOver={(e) => {
                e.stopPropagation()
                document.body.style.cursor = 'pointer'
                actions.setHovered({ label: star.label, sub: star.sub, meta: ['EDUCATION'] })
              }}
              onPointerOut={() => {
                document.body.style.cursor = 'auto'
                actions.setHovered(null)
              }}
            >
              <sphereGeometry args={[star.size * 0.34, 18, 18]} />
              <meshBasicMaterial color={i === 0 ? '#ffffff' : '#cfe0ff'} />
            </mesh>
            <mesh scale={2.4} raycast={() => null}>
              <sphereGeometry args={[star.size * 0.34, 16, 16]} />
              <meshBasicMaterial
                color="#8fb6ff"
                transparent
                opacity={active ? 0.18 : dimmed ? 0.03 : 0.09}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
            <WorldLabel
              position={[0, star.size * 1.5 + 0.5, 0]}
              size={i === 0 ? 0.72 : 0.56}
              color="#d7e4ff"
              letterSpacing={0.06}
              near={14}
              far={54}
              active={active}
              maxOpacity={i === 0 || star.size > 1 ? 0.95 : 0.6}
            >
              {star.label}
            </WorldLabel>
          </group>
        ))}
      </group>
    </group>
  )
}
