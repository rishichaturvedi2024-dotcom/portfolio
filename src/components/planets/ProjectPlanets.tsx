import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Line } from '@react-three/drei'
import { actions, useDimmed, useStore } from '../../lib/store'
import { budget } from '../../lib/device'
import { planetPosition, planets, type PlanetSpec } from '../../data/universe'
import { TouchTarget } from '../universe/TouchTarget'

/* --------------------------- planet surface --------------------------- */

const planetVert = /* glsl */ `
  varying vec3 vPos;
  varying vec3 vWorld;
  varying vec3 vNormalW;
  void main(){
    vPos = position;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const planetFrag = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform vec3 uAccent;
  uniform float uStyle;     // 0 banded, 1 crystalline, 2 terraced
  uniform float uActive;
  uniform float uDim;
  varying vec3 vPos;
  varying vec3 vWorld;
  varying vec3 vNormalW;

  vec3 hash3(vec3 p){
    p = vec3(dot(p, vec3(127.1, 311.7, 74.7)),
             dot(p, vec3(269.5, 183.3, 246.1)),
             dot(p, vec3(113.5, 271.9, 124.6)));
    return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
  }
  float snoise(vec3 p){
    vec3 i = floor(p); vec3 f = fract(p);
    vec3 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(dot(hash3(i), f),
                       dot(hash3(i + vec3(1,0,0)), f - vec3(1,0,0)), u.x),
                   mix(dot(hash3(i + vec3(0,1,0)), f - vec3(0,1,0)),
                       dot(hash3(i + vec3(1,1,0)), f - vec3(1,1,0)), u.x), u.y),
               mix(mix(dot(hash3(i + vec3(0,0,1)), f - vec3(0,0,1)),
                       dot(hash3(i + vec3(1,0,1)), f - vec3(1,0,1)), u.x),
                   mix(dot(hash3(i + vec3(0,1,1)), f - vec3(0,1,1)),
                       dot(hash3(i + vec3(1,1,1)), f - vec3(1,1,1)), u.x), u.y), u.z);
  }
  float fbm(vec3 p){
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * snoise(p); p *= 2.03; a *= 0.5; }
    return v;
  }

  void main(){
    vec3 n = normalize(vPos);
    float detail;
    if (uStyle < 0.5) {
      // Banded: latitudinal flow, like a modelled distribution.
      float bands = sin(n.y * 11.0 + fbm(n * 2.4 + uTime * 0.02) * 3.4);
      detail = 0.5 + 0.5 * bands;
    } else if (uStyle < 1.5) {
      // Crystalline: hard faceted cells, discrete like ledger blocks.
      float f = fbm(n * 4.5);
      detail = smoothstep(0.02, 0.06, abs(fract(f * 6.0) - 0.5));
    } else {
      // Terraced: stepped contours, like an efficiency surface.
      float f = fbm(n * 3.2 + 0.3);
      detail = floor((f * 0.5 + 0.5) * 6.0) / 6.0;
    }

    // Keep the planet's own hue; the accent only touches the highlights.
    vec3 base = mix(uColor * 0.24, uColor * 0.95, detail);
    base += uAccent * pow(detail, 3.0) * 0.22;

    // Lit by the core star at the origin.
    vec3 lightDir = normalize(-vWorld);
    float lambert = max(dot(normalize(vNormalW), lightDir), 0.0);
    float ambient = 0.14;
    vec3 col = base * (ambient + lambert * 1.15);

    // Terminator rim.
    float rim = pow(1.0 - lambert, 3.0) * 0.5;
    col += uColor * rim * (0.5 + uActive);
    col *= 1.0 + uActive * 0.28;
    // Recede while another body holds the focus.
    col *= 1.0 - uDim * 0.62;
    gl_FragColor = vec4(col, 1.0);
  }
`

const atmoVert = /* glsl */ `
  varying vec3 vNormalW;
  varying vec3 vWorld;
  varying vec3 vView;
  void main(){
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vec4 mv = viewMatrix * world;
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`

const atmoFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uActive;
  varying vec3 vNormalW;
  varying vec3 vWorld;
  varying vec3 vView;
  void main(){
    vec3 nw = normalize(vNormalW);
    float rim = pow(1.0 - max(dot(nw, normalize(vView)), 0.0), 2.6);
    float lit = max(dot(nw, normalize(-vWorld)), 0.0);
    gl_FragColor = vec4(uColor, rim * (0.18 + lit * 0.42) * (0.75 + uActive * 0.6));
  }
`

/* ------------------------------ one planet ---------------------------- */

function Planet({ spec }: { spec: PlanetSpec }) {
  const group = useRef<THREE.Group>(null)
  const body = useRef<THREE.Mesh>(null)
  const surfaceMat = useRef<THREE.ShaderMaterial>(null)
  const atmoMat = useRef<THREE.ShaderMaterial>(null)
  const moons = useRef<THREE.Group>(null)
  const belt = useRef<THREE.InstancedMesh>(null)
  const hovered = useRef(false)
  const selected = useStore((s) => s.selection.kind === 'project' && s.selection.id === spec.project.id)
  const anySelected = useStore((s) => s.selection.kind === 'project')
  const dimmed = useDimmed(selected)

  const surfaceUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(spec.color) },
      uAccent: { value: new THREE.Color(spec.accent) },
      uStyle: { value: spec.surface === 'banded' ? 0 : spec.surface === 'crystalline' ? 1 : 2 },
      uActive: { value: 0 },
      uDim: { value: 0 },
    }),
    [spec],
  )
  const atmoUniforms = useMemo(
    () => ({ uColor: { value: new THREE.Color(spec.color) }, uActive: { value: 0 } }),
    [spec],
  )

  const orbitPoints = useMemo(() => {
    const pts: THREE.Vector3[] = []
    for (let i = 0; i <= 128; i++) {
      const a = (i / 128) * Math.PI * 2
      pts.push(
        new THREE.Vector3(
          Math.cos(a) * spec.orbitRadius,
          spec.planeY + Math.sin(a) * spec.orbitRadius * Math.sin(spec.orbitTilt),
          Math.sin(a) * spec.orbitRadius * Math.cos(spec.orbitTilt),
        ),
      )
    }
    return pts
  }, [spec])

  const beltMatrix = useMemo(() => new THREE.Object3D(), [])
  const beltSeeds = useMemo(
    () =>
      spec.hasBelt
        ? Array.from({ length: budget.beltCount }, () => ({
            a: Math.random() * Math.PI * 2,
            r: spec.radius * (1.35 + Math.random() * 0.5),
            y: (Math.random() - 0.5) * spec.radius * 0.16,
            s: 0.012 + Math.random() * 0.028,
            sp: 0.25 + Math.random() * 0.4,
          }))
        : [],
    [spec],
  )

  useFrame((s, dt) => {
    const t = s.clock.elapsedTime
    const pos = planetPosition(spec, t)
    if (group.current) group.current.position.copy(pos)
    if (body.current) body.current.rotation.y = t * spec.spinSpeed
    const active = selected ? 1 : hovered.current ? 0.6 : 0
    if (surfaceMat.current) {
      surfaceMat.current.uniforms.uTime.value = t
      const u = surfaceMat.current.uniforms.uActive
      u.value += (active - u.value) * Math.min(1, dt * 5)
      const d = surfaceMat.current.uniforms.uDim
      d.value += ((dimmed ? 1 : 0) - d.value) * Math.min(1, dt * 3)
    }
    if (atmoMat.current) {
      const u = atmoMat.current.uniforms.uActive
      u.value += (active - u.value) * Math.min(1, dt * 5)
    }
    if (moons.current) {
      moons.current.children.forEach((child, i) => {
        const moon = spec.moons[i]
        if (!moon) return
        const a = moon.phase + t * moon.speed
        // The shell's tilt lives on the parent group, so the moon only needs
        // its own circle here — shells stay visually distinct.
        child.children[0]?.position.set(Math.cos(a) * moon.orbit, 0, Math.sin(a) * moon.orbit)
      })
    }
    if (belt.current) {
      for (let i = 0; i < beltSeeds.length; i++) {
        const b = beltSeeds[i]
        const a = b.a + t * b.sp * 0.35
        beltMatrix.position.set(Math.cos(a) * b.r, b.y, Math.sin(a) * b.r)
        beltMatrix.scale.setScalar(b.s * spec.radius)
        beltMatrix.updateMatrix()
        belt.current.setMatrixAt(i, beltMatrix.matrix)
      }
      belt.current.instanceMatrix.needsUpdate = true
    }
  })

  const open = (e: { stopPropagation: () => void }) => {
    e.stopPropagation()
    actions.goTo('projects', { kind: 'project', id: spec.project.id })
  }

  return (
    <>
      <Line
        points={orbitPoints}
        color={spec.color}
        transparent
        opacity={selected ? 0.4 : anySelected ? 0.05 : 0.11}
        lineWidth={1}
        raycast={() => null}
      />
      <group ref={group}>
        <mesh
          ref={body}
          onClick={open}
          onPointerOver={(e) => {
            e.stopPropagation()
            hovered.current = true
            document.body.style.cursor = 'pointer'
            actions.setHovered({
              label: spec.project.name,
              sub: spec.project.short,
              meta: spec.project.technologies,
            })
          }}
          onPointerOut={() => {
            hovered.current = false
            document.body.style.cursor = 'auto'
            actions.setHovered(null)
          }}
        >
          <sphereGeometry args={[spec.radius, budget.sphereSegments, budget.sphereSegments]} />
          <shaderMaterial
            ref={surfaceMat}
            uniforms={surfaceUniforms}
            vertexShader={planetVert}
            fragmentShader={planetFrag}
          />
        </mesh>

        <TouchTarget
          radius={spec.radius * 2.4}
          onSelect={open}
          onHover={() =>
            actions.setHovered({
              label: spec.project.name,
              sub: spec.project.short,
              meta: spec.project.technologies,
            })
          }
        />

        {spec.hasAtmosphere && (
          <mesh scale={1.14} raycast={() => null}>
            <sphereGeometry args={[spec.radius, 32, 32]} />
            <shaderMaterial
              ref={atmoMat}
              uniforms={atmoUniforms}
              vertexShader={atmoVert}
              fragmentShader={atmoFrag}
              transparent
              side={THREE.BackSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        )}

        {spec.hasRing && (
          <mesh rotation={[Math.PI / 2 - 0.32, 0, 0.18]} raycast={() => null}>
            <ringGeometry args={[spec.radius * 1.42, spec.radius * 2.02, 96]} />
            <meshBasicMaterial
              color={spec.color}
              transparent
              opacity={0.16}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        )}

        {spec.hasBelt && (
          <instancedMesh
            ref={belt}
            args={[undefined, undefined, budget.beltCount]}
            rotation={[0.22, 0, 0.1]}
            raycast={() => null}
          >
            <icosahedronGeometry args={[1, 0]} />
            <meshBasicMaterial color={spec.color} transparent opacity={0.55} />
          </instancedMesh>
        )}

        {/* Technologies orbit their project on separated shells. */}
        <group ref={moons}>
          {spec.moons.map((moon) => (
            <group key={moon.name} rotation={[moon.inclination, 0, 0]} userData={{ moon }}>
              <mesh
                onPointerOver={(e) => {
                  e.stopPropagation()
                  document.body.style.cursor = 'pointer'
                  actions.setHovered({
                    label: moon.name,
                    sub: `Used in ${spec.project.name}`,
                    meta: ['TECHNOLOGY'],
                  })
                }}
                onPointerOut={() => {
                  document.body.style.cursor = 'auto'
                  actions.setHovered(null)
                }}
                onClick={open}
              >
                <sphereGeometry args={[moon.radius, 18, 18]} />
                {/* Lit by the core star, so moons carry the same phase as
                    their planet and read as solid bodies. */}
                <meshStandardMaterial
                  color={spec.accent}
                  emissive={spec.accent}
                  emissiveIntensity={0.35}
                  roughness={0.95}
                  metalness={0}
                />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </>
  )
}

export function ProjectPlanets() {
  return (
    <>
      {planets.map((spec) => (
        <Planet key={spec.project.id} spec={spec} />
      ))}
    </>
  )
}
