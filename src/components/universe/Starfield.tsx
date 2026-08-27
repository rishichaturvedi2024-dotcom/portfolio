import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { budget } from '../../lib/device'
import { universeRadius } from '../../data/universe'
import { roundSprite } from '../../lib/sprite'

const vertex = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vTwinkle;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float tw = 0.65 + 0.35 * sin(uTime * 0.7 + aPhase * 6.2831);
    vTwinkle = tw;
    vColor = aColor;
    gl_PointSize = aSize * uPixelRatio * (300.0 / max(-mv.z, 1.0)) * tw;
  }
`

const fragment = /* glsl */ `
  varying vec3 vColor;
  varying float vTwinkle;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float core = smoothstep(0.5, 0.0, d);
    float halo = pow(core, 3.0);
    gl_FragColor = vec4(vColor * (0.55 + halo), halo * vTwinkle);
  }
`

/** Deep background stars. One draw call, no per-star JS animation. */
export function Starfield() {
  const mat = useRef<THREE.ShaderMaterial>(null)

  const geometry = useMemo(() => {
    const n = budget.starfield
    const pos = new Float32Array(n * 3)
    const size = new Float32Array(n)
    const phase = new Float32Array(n)
    const color = new Float32Array(n * 3)
    const c = new THREE.Color()
    for (let i = 0; i < n; i++) {
      // Shell distribution so stars sit far behind everything else.
      const r = universeRadius * (0.85 + Math.random() * 0.9)
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      pos[i * 3 + 1] = r * Math.cos(phi) * 0.75
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
      size[i] = 0.6 + Math.pow(Math.random(), 3) * 3.2
      phase[i] = Math.random()
      // Mostly white, a minority drifting blue or faintly warm.
      const t = Math.random()
      if (t > 0.88) c.setHSL(0.62, 0.5, 0.78)
      else if (t > 0.8) c.setHSL(0.09, 0.25, 0.82)
      else c.setHSL(0.6, 0.08, 0.9)
      color[i * 3] = c.r
      color[i * 3 + 1] = c.g
      color[i * 3 + 2] = c.b
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aSize', new THREE.BufferAttribute(size, 1))
    g.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1))
    g.setAttribute('aColor', new THREE.BufferAttribute(color, 3))
    return g
  }, [])

  useFrame((s) => {
    if (mat.current) mat.current.uniforms.uTime.value = s.clock.elapsedTime
  })

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    }),
    [],
  )

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        vertexShader={vertex}
        fragmentShader={fragment}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

/** Nearby drifting dust; gives parallax so depth reads correctly. */
export function Dust() {
  const ref = useRef<THREE.Points>(null)
  const geometry = useMemo(() => {
    const n = budget.dust
    const pos = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      const r = 20 + Math.random() * 75
      const theta = Math.random() * Math.PI * 2
      pos[i * 3] = Math.cos(theta) * r
      pos[i * 3 + 1] = (Math.random() - 0.5) * 60
      pos[i * 3 + 2] = Math.sin(theta) * r
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return g
  }, [])

  useFrame((_s, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.004
  })

  return (
    <points ref={ref} geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        size={0.16}
        map={roundSprite()}
        color="#9db8e8"
        transparent
        opacity={0.32}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}
