import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Billboard } from '@react-three/drei'
import { WorldLabel } from './WorldLabel'
import { actions, useDimmed, useStore } from '../../lib/store'
import { contactAnchor } from '../../data/universe'
import { TouchTarget } from './TouchTarget'
import { contactChannels } from '../../data/resume'

/** A relay dish: click to open the transmission channel. */
export function ContactRelay() {
  const rings = useRef<THREE.Group>(null)
  const pulse = useRef<THREE.Mesh>(null)
  const active = useStore((s) => s.selection.kind === 'contact')
  const dimmed = useDimmed(active)

  const ringDefs = useMemo(
    () =>
      contactChannels.map((c, i) => ({
        id: c.id,
        radius: 2.2 + i * 0.95,
        tilt: 0.4 + i * 0.35,
        speed: 0.25 - i * 0.04,
      })),
    [],
  )

  useFrame((s) => {
    const t = s.clock.elapsedTime
    if (rings.current) {
      rings.current.children.forEach((child, i) => {
        child.rotation.z = t * ringDefs[i].speed
      })
    }
    if (pulse.current) {
      const cycle = (t % 3) / 3
      pulse.current.scale.setScalar(1 + cycle * 5.5)
      ;(pulse.current.material as THREE.MeshBasicMaterial).opacity = (1 - cycle) * (dimmed ? 0.14 : 0.5)
    }
  })

  const open = (e: { stopPropagation: () => void }) => {
    e.stopPropagation()
    actions.goTo('contact', { kind: 'contact' })
  }

  return (
    <group position={contactAnchor}>
      <mesh
        onClick={open}
        onPointerOver={(e) => {
          e.stopPropagation()
          document.body.style.cursor = 'pointer'
          actions.setHovered({ label: 'Transmission relay', sub: 'Open contact channel', meta: ['CONTACT'] })
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto'
          actions.setHovered(null)
        }}
      >
        <icosahedronGeometry args={[1.2, 1]} />
        <meshBasicMaterial
          color={active ? '#bff5ea' : '#7fe8d8'}
          wireframe
          transparent
          opacity={dimmed ? 0.28 : 1}
        />
      </mesh>

      <TouchTarget radius={2.8} onSelect={open} />

      {/* An outgoing signal front rather than a glowing ball. */}
      <Billboard>
        <mesh ref={pulse} raycast={() => null}>
          <ringGeometry args={[1.1, 1.24, 96]} />
          <meshBasicMaterial
            color="#7fe8d8"
            transparent
            opacity={0.2}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </Billboard>

      <group ref={rings}>
        {ringDefs.map((r) => (
          <mesh key={r.id} rotation={[Math.PI / 2 - r.tilt, 0, 0]} raycast={() => null}>
            <torusGeometry args={[r.radius, 0.02, 8, 96]} />
            <meshBasicMaterial
              color="#7fe8d8"
              transparent
              opacity={dimmed ? 0.14 : 0.35}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>

      <pointLight color="#7fe8d8" intensity={dimmed ? 5 : 16} distance={24} decay={2} />

      <WorldLabel position={[0, 5.8, 0]} size={0.56} color="#9fe9dc" letterSpacing={0.24} near={14} far={55} active={active}>
        TRANSMISSION
      </WorldLabel>
    </group>
  )
}
