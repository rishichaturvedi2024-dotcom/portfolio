import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { WorldLabel } from '../universe/WorldLabel'
import { actions, useStore } from '../../lib/store'
import { achievementSpecs, type AchievementSpec } from '../../data/universe'
import { TouchTarget } from '../universe/TouchTarget'
import { roundSprite } from '../../lib/sprite'

const beamVert = /* glsl */ `
  varying vec2 vUv;
  void main(){
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const beamFrag = /* glsl */ `
  uniform vec3 uColor;
  varying vec2 vUv;
  void main(){
    // vUv.y runs from the base at the star to the tip of the beam.
    float along = pow(1.0 - vUv.y, 2.2);
    float edge = pow(sin(vUv.x * 3.14159), 0.6);
    gl_FragColor = vec4(uColor, along * edge * 0.16);
  }
`

/* A pulsar: two beams sweeping a rotating axis. Used for the certification. */
function Pulsar({ spec }: { spec: AchievementSpec }) {
  const axis = useRef<THREE.Group>(null)
  const core = useRef<THREE.Mesh>(null)
  const selected = useStore((s) => s.selection.kind === 'achievement' && s.selection.id === spec.achievement.id)
  const beamUniforms = useMemo(() => ({ uColor: { value: new THREE.Color('#b9a7ff') } }), [])

  useFrame((s) => {
    const t = s.clock.elapsedTime
    if (axis.current) axis.current.rotation.y = t * 1.15
    if (core.current) {
      const p = 1 + Math.abs(Math.sin(t * 3.2)) * 0.35
      core.current.scale.setScalar(p * (selected ? 1.25 : 1))
    }
  })

  return (
    <group position={spec.position}>
      <mesh
        ref={core}
        onClick={(e) => {
          e.stopPropagation()
          actions.goTo('core', { kind: 'achievement', id: spec.achievement.id })
        }}
        onPointerOver={(e) => {
          e.stopPropagation()
          document.body.style.cursor = 'pointer'
          actions.setHovered({
            label: spec.achievement.title,
            sub: spec.achievement.issuer,
            meta: ['PULSAR · CERTIFICATION'],
          })
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto'
          actions.setHovered(null)
        }}
      >
        <sphereGeometry args={[0.85, 24, 24]} />
        <meshBasicMaterial color="#f0eaff" />
      </mesh>

      <TouchTarget
        radius={2.4}
        onSelect={(e) => {
          e.stopPropagation()
          actions.goTo('core', { kind: 'achievement', id: spec.achievement.id })
        }}
      />

      <group ref={axis} rotation={[0.5, 0, 0.35]}>
        {[1, -1].map((dir) => (
          <mesh key={dir} position={[0, dir * 3.75, 0]} rotation={[dir > 0 ? 0 : Math.PI, 0, 0]} raycast={() => null}>
            <coneGeometry args={[0.9, 7.5, 24, 1, true]} />
            <shaderMaterial
              uniforms={beamUniforms}
              vertexShader={beamVert}
              fragmentShader={beamFrag}
              transparent
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>

      <pointLight color="#c4b0ff" intensity={22} distance={30} decay={2} />
      <WorldLabel position={[0, 2.6, 0]} size={0.58} color="#d9cdff" near={12} far={48} active={selected}>
        PULSAR
      </WorldLabel>
    </group>
  )
}

/* A supernova remnant: an expanding shell of ejecta. Used for the CGPA. */
function Supernova({ spec }: { spec: AchievementSpec }) {
  const shell = useRef<THREE.Mesh>(null)
  const points = useRef<THREE.Points>(null)
  const selected = useStore((s) => s.selection.kind === 'achievement' && s.selection.id === spec.achievement.id)

  const geometry = useMemo(() => {
    const n = 900
    const pos = new Float32Array(n * 3)
    const speed = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const r = 1
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      pos[i * 3 + 1] = r * Math.cos(phi)
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
      speed[i] = 0.6 + Math.random() * 0.8
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aSpeed', new THREE.BufferAttribute(speed, 1))
    return g
  }, [])

  useFrame((s) => {
    const t = s.clock.elapsedTime
    // A slow 9.19s breathing cycle — the number itself sets the rhythm.
    const cycle = (t % 9.19) / 9.19
    const scale = 1.2 + cycle * 5.4
    if (shell.current) {
      shell.current.scale.setScalar(scale)
      const m = shell.current.material as THREE.MeshBasicMaterial
      m.opacity = (1 - cycle) * 0.22 * (selected ? 1.6 : 1)
    }
    if (points.current) {
      points.current.scale.setScalar(scale * 1.05)
      points.current.rotation.y = t * 0.05
      const m = points.current.material as THREE.PointsMaterial
      m.opacity = (1 - cycle) * 0.7
    }
  })

  return (
    <group position={spec.position}>
      <mesh
        onClick={(e) => {
          e.stopPropagation()
          actions.goTo('core', { kind: 'achievement', id: spec.achievement.id })
        }}
        onPointerOver={(e) => {
          e.stopPropagation()
          document.body.style.cursor = 'pointer'
          actions.setHovered({
            label: spec.achievement.title,
            sub: spec.achievement.issuer,
            meta: ['SUPERNOVA · ACADEMIC'],
          })
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto'
          actions.setHovered(null)
        }}
      >
        <sphereGeometry args={[1.05, 24, 24]} />
        <meshBasicMaterial color="#fff4e2" />
      </mesh>

      <TouchTarget
        radius={2.6}
        onSelect={(e) => {
          e.stopPropagation()
          actions.goTo('core', { kind: 'achievement', id: spec.achievement.id })
        }}
      />

      <mesh ref={shell} raycast={() => null}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial
          color="#ffd9a8"
          transparent
          opacity={0.2}
          side={THREE.BackSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <points ref={points} geometry={geometry} raycast={() => null}>
        <pointsMaterial
          size={0.11}
          map={roundSprite()}
          color="#ffe6c2"
          transparent
          opacity={0.6}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>

      <pointLight color="#ffd9a8" intensity={26} distance={34} decay={2} />
      <WorldLabel position={[0, 2.8, 0]} size={0.58} color="#ffe2bd" near={12} far={48} active={selected}>
        SUPERNOVA
      </WorldLabel>
    </group>
  )
}

export function Achievements() {
  return (
    <>
      {achievementSpecs.map((spec) =>
        spec.achievement.event === 'pulsar' ? (
          <Pulsar key={spec.achievement.id} spec={spec} />
        ) : (
          <Supernova key={spec.achievement.id} spec={spec} />
        ),
      )}
    </>
  )
}
