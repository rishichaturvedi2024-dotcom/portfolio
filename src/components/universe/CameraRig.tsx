import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import * as THREE from 'three'
import { actions, getState, useStore } from '../../lib/store'
import { framings, planetPosition, planets, systems, achievementSpecs, coreRadius } from '../../data/universe'
import { universeLayout as L } from '../../data/layout'
import { isTouch, prefersReducedMotion } from '../../lib/device'

const easeInOutCubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)

type Flight = {
  from: THREE.Vector3
  fromTarget: THREE.Vector3
  elapsed: number
  duration: number
}

/**
 * Owns all camera motion: cinematic flights between regions, follow-cam for
 * orbiting planets, and the opening approach to the core star.
 */
export function CameraRig() {
  const controls = useRef<OrbitControlsImpl>(null)
  const camera = useThree((s) => s.camera)
  const flight = useRef<Flight | null>(null)
  const token = useStore((s) => s.flightToken)
  const phase = useStore((s) => s.phase)
  const followed = useRef<{ id: string; last: THREE.Vector3 } | null>(null)

  const endPos = useMemo(() => new THREE.Vector3(), [])
  const endTarget = useMemo(() => new THREE.Vector3(), [])
  const tmp = useMemo(() => new THREE.Vector3(), [])
  const right = useMemo(() => new THREE.Vector3(), [])

  /**
   * Portrait screens see far less horizontally, so every framing is pulled
   * back and the subject is lifted above the bottom sheet.
   */
  const fitToViewport = (aspect: number) => {
    if (aspect >= 1) {
      // A detail panel occupies the right edge: slide the whole framing right so
      // the object it describes sits in the clear space beside it.
      if (getState().selection.kind !== 'none') {
        const dist = tmp.copy(endPos).sub(endTarget).length()
        const fov = ((camera as THREE.PerspectiveCamera).fov * Math.PI) / 180
        const shift = Math.tan(fov / 2) * dist * aspect * 0.26
        right.setFromMatrixColumn(camera.matrixWorld, 0).normalize()
        endPos.addScaledVector(right, shift)
        endTarget.addScaledVector(right, shift)
      }
      return
    }
    const pull = THREE.MathUtils.clamp(1 / aspect, 1, 2.4)
    const offset = tmp.copy(endPos).sub(endTarget)
    const distance = offset.length() * pull * 1.05
    offset.normalize()
    endPos.copy(endTarget).addScaledVector(offset, distance)
    // The subject is raised only while a bottom sheet covers the lower two
    // thirds; with no panel open the composition stays centred.
    if (getState().selection.kind === 'none') return
    // Both offsets are taken from the final distance, so the subject lands in
    // the same place on a phone and on a tablet: about a sixth down the screen.
    endPos.y += distance * 0.25
    endTarget.y -= distance * 0.82
  }

  /**
   * Where the camera should end up. Distance always scales with the subject's
   * own size and territory, and each body is approached from its own angle, so
   * no two focused views look like the same shot.
   */
  const resolveDestination = (t: number) => {
    const { region, selection } = getState()

    if (selection.kind === 'project') {
      const spec = planets.find((p) => p.project.id === selection.id)
      if (spec) {
        planetPosition(spec, t, endTarget)
        // Distance covers the planet, its moon shells and room to breathe.
        const dist = Math.max(
          L.focusDistance.minimum,
          spec.radius * L.focusDistance.planet + spec.territory * 0.9,
        )
        // Swung well past the radial line and lifted, so the core star lands
        // beside the planet rather than directly behind it — and so no two
        // planets are ever approached from the same angle.
        const outward = tmp.copy(endTarget).setY(0).normalize()
        const swing = 1.75 + spec.rank * 0.3
        endPos
          .copy(endTarget)
          .addScaledVector(outward, Math.cos(swing) * dist * 0.72)
          .addScaledVector(
            new THREE.Vector3(-outward.z, 0, outward.x),
            Math.sin(swing) * dist * 0.72,
          )
        endPos.y += dist * (0.36 + spec.rank * 0.06)
        return
      }
    }

    if (selection.kind === 'experience') {
      const sys = systems.find((s) => s.experience.id === selection.id)
      if (sys) {
        endTarget.copy(sys.position)
        const dist = Math.max(
          L.focusDistance.minimum,
          sys.starRadius * L.focusDistance.system + 12,
        )
        // Approached from further out, so the core system stays in frame behind.
        const outward = tmp.copy(sys.position).setY(0).normalize()
        endPos
          .copy(sys.position)
          .addScaledVector(outward, dist * 0.62)
          .add(new THREE.Vector3(-outward.z * dist * 0.42, dist * 0.3, outward.x * dist * 0.42))
        return
      }
    }

    if (selection.kind === 'achievement') {
      const spec = achievementSpecs.find((a) => a.achievement.id === selection.id)
      if (spec) {
        endTarget.copy(spec.position)
        const dist = L.focusDistance.event + L.focusDistance.minimum
        const outward = tmp.copy(spec.position).setY(0).normalize()
        endPos
          .copy(spec.position)
          .addScaledVector(outward, dist * 0.68)
          .add(new THREE.Vector3(-outward.z * dist * 0.4, dist * 0.26, outward.x * dist * 0.4))
        return
      }
    }

    const framing = framings[region]
    endPos.copy(framing.position)
    endTarget.copy(framing.target)
  }

  // Opening approach: start far out, drift in while the title holds.
  useEffect(() => {
    camera.position.set(0, 16, 260)
    camera.lookAt(0, 0, 0)
  }, [camera])

  // Development-only composition probe: place the camera anywhere to review
  // the layout from an arbitrary angle. Stripped from production builds.
  useEffect(() => {
    if (!import.meta.env.DEV) return
    ;(window as unknown as Record<string, unknown>).__planetIds = planets.map((pl) => pl.project.id)
    ;(window as unknown as Record<string, unknown>).__focusProject = (id: string) =>
      actions.goTo('projects', { kind: 'project', id })
    ;(window as unknown as Record<string, unknown>).__subjectScreen = () => {
      const sel = getState().selection
      if (sel.kind !== 'project') return null
      const spec = planets.find((pl) => pl.project.id === sel.id)
      if (!spec) return null
      const v = planetPosition(spec, performance.now() / 1000, new THREE.Vector3()).project(camera)
      return { x: (v.x * 0.5 + 0.5) * 100, y: (-v.y * 0.5 + 0.5) * 100 }
    }
    ;(window as unknown as Record<string, unknown>).__view = (
      pos: [number, number, number],
      target: [number, number, number] = [0, 0, 0],
    ) => {
      flight.current = null
      followed.current = null
      camera.position.set(...pos)
      controls.current?.target.set(...target)
      controls.current?.update()
    }
  }, [camera])

  useEffect(() => {
    if (phase !== 'live') return
    actions.goTo('core')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  useEffect(() => {
    if (token === 0) return
    const c = controls.current
    flight.current = {
      from: camera.position.clone(),
      fromTarget: c ? c.target.clone() : new THREE.Vector3(),
      elapsed: 0,
      // Visitors who ask for reduced motion get the destination, not the ride.
      duration: prefersReducedMotion ? 0.45 : 1.7,
    }
    followed.current = null
  }, [token, camera])

  useFrame((state, delta) => {
    const c = controls.current
    const t = state.clock.elapsedTime
    // Clamped so a stalled tab cannot teleport the camera, but loose enough
    // that a slow device still finishes a flight in roughly the same time.
    const dt = Math.min(delta, 0.1)

    if (phase !== 'live') {
      // Slow approach toward the star during the title sequence.
      camera.position.z = THREE.MathUtils.damp(camera.position.z, L.coreClearance * 3.4, 0.5, dt)
      camera.lookAt(0, 0, 0)
      if (c) c.target.set(0, 0, 0)
      return
    }

    if (!c) return

    if (flight.current) {
      const f = flight.current
      f.elapsed += dt
      const k = easeInOutCubic(Math.min(1, f.elapsed / f.duration))
      resolveDestination(t)
      fitToViewport(state.size.width / state.size.height)
      camera.position.lerpVectors(f.from, endPos, k)
      c.target.lerpVectors(f.fromTarget, endTarget, k)
      c.enabled = false
      if (f.elapsed >= f.duration) {
        flight.current = null
        c.enabled = true
        const sel = getState().selection
        if (sel.kind === 'project') {
          // Track the planet itself, not the (possibly offset) look-at point,
          // so follow-mode preserves the framing the flight just established.
          const spec = planets.find((pp) => pp.project.id === sel.id)
          if (spec) followed.current = { id: sel.id, last: planetPosition(spec, t, new THREE.Vector3()) }
        }
      }
    } else if (followed.current) {
      // Keep an orbiting planet framed without fighting the user's orbit.
      const spec = planets.find((p) => p.project.id === followed.current!.id)
      if (spec) {
        planetPosition(spec, t, tmp)
        const d = tmp.clone().sub(followed.current.last)
        camera.position.add(d)
        c.target.add(d)
        followed.current.last.copy(tmp)
      }
    }

    c.update()
  })

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.055}
      rotateSpeed={isTouch ? 0.5 : 0.42}
      zoomSpeed={0.7}
      panSpeed={0.5}
      enablePan={!isTouch}
      minDistance={coreRadius * 1.9}
      maxDistance={280}
      enabled={phase === 'live'}
    />
  )
}
