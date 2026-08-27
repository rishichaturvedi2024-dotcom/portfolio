import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Line } from '@react-three/drei'
import { WorldLabel } from '../universe/WorldLabel'
import { starFrag, starVert } from '../stars/starShader'
import { actions, useDimmed, useStore } from '../../lib/store'
import { budget } from '../../lib/device'
import { systems, type SystemSpec } from '../../data/universe'
import { TouchTarget } from '../universe/TouchTarget'

/** One employer = one solar system; its orbiting bodies are the work done there. */
function System({ spec }: { spec: SystemSpec }) {
  const star = useRef<THREE.Mesh>(null)
  const glow = useRef<THREE.Mesh>(null)
  const bodies = useRef<THREE.Group>(null)
  const starMat = useRef<THREE.ShaderMaterial>(null)
  const starUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uActive: { value: 0 },
      uExposure: { value: 0.62 },
      uCool: { value: new THREE.Color(0.3, 0.42, 0.78) },
      uWarm: { value: new THREE.Color(0.9, 0.93, 1.0) },
    }),
    [],
  )
  const selected = useStore(
    (s) => s.selection.kind === 'experience' && s.selection.id === spec.experience.id,
  )
  const inRegion = useStore((s) => s.region === 'experience')
  const dimmed = useDimmed(selected)

  const orbits = useMemo(
    () =>
      spec.bodies.map((b) => {
        const pts: THREE.Vector3[] = []
        for (let i = 0; i <= 72; i++) {
          const a = (i / 72) * Math.PI * 2
          pts.push(new THREE.Vector3(Math.cos(a) * b.orbit, Math.sin(a) * b.orbit * Math.sin(b.tilt), Math.sin(a) * b.orbit * Math.cos(b.tilt)))
        }
        return pts
      }),
    [spec],
  )

  useFrame((s, dt) => {
    const t = s.clock.elapsedTime
    if (star.current) star.current.rotation.y = t * 0.06
    if (starMat.current) {
      starMat.current.uniforms.uTime.value = t
      const e = starMat.current.uniforms.uExposure
      e.value += ((dimmed ? 0.3 : 0.62) - e.value) * Math.min(1, dt * 3)
      const a = starMat.current.uniforms.uActive
      a.value += ((selected ? 1 : 0) - a.value) * Math.min(1, dt * 4)
    }
    if (glow.current) {
      const target = selected ? 1.55 : 1.35
      glow.current.scale.lerp(new THREE.Vector3(target, target, target), Math.min(1, dt * 3))
    }
    if (bodies.current) {
      bodies.current.children.forEach((child, i) => {
        const b = spec.bodies[i]
        if (!b) return
        const a = b.phase + t * b.speed
        child.position.set(
          Math.cos(a) * b.orbit,
          Math.sin(a) * b.orbit * Math.sin(b.tilt),
          Math.sin(a) * b.orbit * Math.cos(b.tilt),
        )
      })
    }
  })

  const open = (e: { stopPropagation: () => void }) => {
    e.stopPropagation()
    actions.goTo('experience', { kind: 'experience', id: spec.experience.id })
  }

  return (
    <group position={spec.position}>
      <mesh
        ref={star}
        onClick={open}
        onPointerOver={(e) => {
          e.stopPropagation()
          document.body.style.cursor = 'pointer'
          actions.setHovered({
            label: spec.experience.organization,
            sub: `${spec.experience.role} · ${spec.experience.duration}`,
            meta: ['EXPERIENCE'],
          })
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto'
          actions.setHovered(null)
        }}
      >
        <sphereGeometry args={[spec.starRadius, budget.sphereSegments, budget.sphereSegments]} />
        <shaderMaterial
          ref={starMat}
          uniforms={starUniforms}
          vertexShader={starVert}
          fragmentShader={starFrag}
        />
      </mesh>

      <TouchTarget radius={spec.starRadius * 2} onSelect={open} />

      <mesh ref={glow} scale={1.35} raycast={() => null}>
        <sphereGeometry args={[spec.starRadius, 32, 32]} />
        <meshBasicMaterial
          color="#8ea8ff"
          transparent
          opacity={0.16}
          side={THREE.BackSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <pointLight
        color="#bacdff"
        intensity={(dimmed ? 40 : 90) * spec.prominence}
        distance={46}
        decay={2}
      />

      {orbits.map((pts, i) => (
        <Line
          key={i}
          points={pts}
          color="#8ea8ff"
          transparent
          opacity={selected ? 0.3 : dimmed ? 0.05 : 0.1}
          lineWidth={1}
          raycast={() => null}
        />
      ))}

      <group ref={bodies}>
        {spec.bodies.map((b) => (
          <mesh
            key={b.label}
            onClick={open}
            onPointerOver={(e) => {
              e.stopPropagation()
              document.body.style.cursor = 'pointer'
              actions.setHovered({
                label: b.label,
                sub: spec.experience.organization,
                meta: ['RESPONSIBILITY'],
              })
            }}
            onPointerOut={() => {
              document.body.style.cursor = 'auto'
              actions.setHovered(null)
            }}
          >
            <sphereGeometry args={[b.radius, 20, 20]} />
            <meshStandardMaterial
              color="#8ea6e2"
              emissive="#4a5f96"
              emissiveIntensity={0.35}
              roughness={0.95}
              metalness={0}
            />
          </mesh>
        ))}
      </group>

      <WorldLabel
        position={[0, spec.starRadius + 2.8, 0]}
        size={0.9}
        near={22}
        far={90}
        active={selected || inRegion}
      >
        {spec.experience.organization.toUpperCase()}
      </WorldLabel>
    </group>
  )
}

export function ExperienceSystems() {
  return (
    <>
      {systems.map((spec) => (
        <System key={spec.experience.id} spec={spec} />
      ))}
    </>
  )
}
