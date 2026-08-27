import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { actions, useDimmed } from '../../lib/store'
import { bridgeStars, planetPosition, planets } from '../../data/universe'

/**
 * Only technologies used by MORE THAN ONE project get a bridge star.
 * The line is the fact: "these two projects share this technology."
 */
const shared = bridgeStars.filter((b) => b.shared)

function Bridge({ star }: { star: (typeof bridgeStars)[number] }) {
  const lines = useRef<THREE.LineSegments>(null)
  const marker = useRef<THREE.Mesh>(null)
  const dimmed = useDimmed(false)
  const specs = useMemo(
    () => planets.filter((p) => star.projectIds.includes(p.project.id)),
    [star],
  )

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(specs.length * 6), 3))
    return g
  }, [specs.length])

  const tmp = useMemo(() => new THREE.Vector3(), [])

  useFrame((s) => {
    const t = s.clock.elapsedTime
    const arr = geometry.getAttribute('position') as THREE.BufferAttribute
    specs.forEach((spec, i) => {
      planetPosition(spec, t, tmp)
      arr.setXYZ(i * 2, star.position.x, star.position.y, star.position.z)
      arr.setXYZ(i * 2 + 1, tmp.x, tmp.y, tmp.z)
    })
    arr.needsUpdate = true
    if (marker.current) {
      const pulse = 1 + Math.sin(t * 1.4 + star.position.x) * 0.12
      marker.current.scale.setScalar(pulse)
    }
    if (lines.current) {
      const m = lines.current.material as THREE.LineBasicMaterial
      m.opacity = THREE.MathUtils.lerp(m.opacity, dimmed ? 0.035 : 0.085, 0.06)
    }
    if (marker.current) {
      const m = marker.current.material as THREE.MeshBasicMaterial
      m.opacity = THREE.MathUtils.lerp(m.opacity, dimmed ? 0.3 : 0.9, 0.06)
    }
  })

  return (
    <group>
      <lineSegments ref={lines} geometry={geometry} raycast={() => null} frustumCulled={false}>
        <lineBasicMaterial
          color="#7ea6ff"
          transparent
          opacity={0.13}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>
      <mesh
        ref={marker}
        position={star.position}
        onPointerOver={(e) => {
          e.stopPropagation()
          document.body.style.cursor = 'pointer'
          actions.setHovered({
            label: star.name,
            sub: `Shared across ${star.projectIds.length} projects`,
            meta: ['SHARED TECHNOLOGY'],
          })
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto'
          actions.setHovered(null)
        }}
        onClick={(e) => {
          e.stopPropagation()
          actions.goTo('skills', { kind: 'skills' })
        }}
      >
        <octahedronGeometry args={[0.34, 0]} />
        <meshBasicMaterial color="#cfe0ff" transparent opacity={0.9} />
      </mesh>
    </group>
  )
}

export function TechBridges() {
  return (
    <>
      {shared.map((star) => (
        <Bridge key={star.name} star={star} />
      ))}
    </>
  )
}
