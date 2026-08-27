import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Billboard } from '@react-three/drei'
import { actions, useDimmed, useStore } from '../../lib/store'
import { budget } from '../../lib/device'
import { profile } from '../../data/resume'
import { coreRadius } from '../../data/universe'
import { roundSprite } from '../../lib/sprite'
import { coronaFrag, coronaVert, starFrag, starVert } from './starShader'

const glowVert = /* glsl */ `
  varying vec2 vUv;
  void main(){
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const glowFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uTime;
  varying vec2 vUv;
  void main(){
    float r = length(vUv - 0.5) * 2.0;
    float falloff = pow(max(1.0 - r, 0.0), 3.2);
    float breathe = 0.9 + 0.1 * sin(uTime * 0.6);
    gl_FragColor = vec4(uColor, falloff * uOpacity * breathe * 0.55);
  }
`

/** The person. Everything else in the universe is positioned relative to it. */
export function CoreStar() {
  const surface = useRef<THREE.ShaderMaterial>(null)
  const corona = useRef<THREE.ShaderMaterial>(null)
  const halo = useRef<THREE.Points>(null)
  const group = useRef<THREE.Group>(null)
  const selected = useStore((s) => s.selection.kind === 'core')
  const dimmed = useDimmed(selected)
  const hoverRef = useRef(false)

  const surfaceUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uActive: { value: 0 },
      uExposure: { value: 0.72 },
      uCool: { value: new THREE.Color(0.22, 0.42, 0.95) },
      uWarm: { value: new THREE.Color(0.85, 0.93, 1.0) },
    }),
    [],
  )
  const coronaUniforms = useMemo(
    () => ({ uTime: { value: 0 }, uColor: { value: new THREE.Color('#6f9dff') }, uOpacity: { value: 0.9 } }),
    [],
  )
  const outerUniforms = useMemo(
    () => ({ uTime: { value: 0 }, uColor: { value: new THREE.Color('#5c8ae8') }, uOpacity: { value: 0.85 } }),
    [],
  )

  // A shell of particles held by the star: the fields the resume says he works in.
  const haloGeometry = useMemo(() => {
    const n = budget.coreParticles
    const pos = new Float32Array(n * 3)
    const seed = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      // The halo stays well inside the core's clearance shell.
      const r = coreRadius * 1.25 + Math.pow(Math.random(), 2) * coreRadius * 0.75
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      pos[i * 3 + 1] = r * Math.cos(phi) * 0.5
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
      seed[i] = Math.random()
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    return g
  }, [])

  useFrame((s, dt) => {
    const t = s.clock.elapsedTime
    if (surface.current) {
      surface.current.uniforms.uTime.value = t
      const target = selected || hoverRef.current ? 1 : 0
      surface.current.uniforms.uActive.value +=
        (target - surface.current.uniforms.uActive.value) * Math.min(1, dt * 4)
      const e = surface.current.uniforms.uExposure
      e.value += ((dimmed ? 0.3 : 0.72) - e.value) * Math.min(1, dt * 3)
    }
    if (corona.current) {
      corona.current.uniforms.uTime.value = t
      const o = corona.current.uniforms.uOpacity
      o.value += ((dimmed ? 0.28 : 0.9) - o.value) * Math.min(1, dt * 3)
    }
    outerUniforms.uTime.value = t
    outerUniforms.uOpacity.value +=
      ((dimmed ? 0.22 : 0.85) - outerUniforms.uOpacity.value) * Math.min(1, dt * 3)
    if (halo.current) {
      const m = halo.current.material as THREE.PointsMaterial
      m.opacity = THREE.MathUtils.lerp(m.opacity, dimmed ? 0.18 : 0.55, Math.min(1, dt * 3))
    }
    if (halo.current) {
      halo.current.rotation.y = t * 0.035
      halo.current.rotation.x = Math.sin(t * 0.08) * 0.12
    }
    if (group.current) group.current.rotation.y = t * 0.02
  })

  return (
    <group>
      <group ref={group}>
        <mesh
          onClick={(e) => {
            e.stopPropagation()
            actions.goTo('core', { kind: 'core' })
          }}
          onPointerOver={(e) => {
            e.stopPropagation()
            hoverRef.current = true
            document.body.style.cursor = 'pointer'
            actions.setHovered({ label: profile.name, sub: profile.subtitle, meta: ['CORE'] })
          }}
          onPointerOut={() => {
            hoverRef.current = false
            document.body.style.cursor = 'auto'
            actions.setHovered(null)
          }}
        >
          <sphereGeometry args={[coreRadius, budget.sphereSegments, budget.sphereSegments]} />
          <shaderMaterial
            ref={surface}
            uniforms={surfaceUniforms}
            vertexShader={starVert}
            fragmentShader={starFrag}
          />
        </mesh>
      </group>

      <mesh scale={1.22} raycast={() => null}>
        <sphereGeometry args={[coreRadius, 48, 48]} />
        <shaderMaterial
          ref={corona}
          uniforms={coronaUniforms}
          vertexShader={coronaVert}
          fragmentShader={coronaFrag}
          transparent
          side={THREE.BackSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Wide halo as a camera-facing sprite: a sphere shell would read as a
          hard-edged ball rather than light falling off into the dark. */}
      <Billboard raycast={() => null}>
        <mesh raycast={() => null}>
          <planeGeometry args={[coreRadius * 5, coreRadius * 5]} />
          <shaderMaterial
            uniforms={outerUniforms}
            vertexShader={glowVert}
            fragmentShader={glowFrag}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </Billboard>

      <points ref={halo} geometry={haloGeometry} raycast={() => null} frustumCulled={false}>
        <pointsMaterial
          size={0.12}
          map={roundSprite()}
          color="#bfd8ff"
          transparent
          opacity={0.55}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>

      <pointLight color="#7fa8ff" intensity={420} distance={220} decay={2} />
    </group>
  )
}
