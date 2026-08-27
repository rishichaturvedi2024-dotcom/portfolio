import { Suspense, useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import { EffectComposer, Bloom, Vignette, SMAA } from '@react-three/postprocessing'
import { KernelSize } from 'postprocessing'
import * as THREE from 'three'
import { Starfield, Dust } from './Starfield'
import { CameraRig } from './CameraRig'
import { ContactRelay } from './ContactRelay'
import { RepoBelt } from './RepoBelt'
import { CoreStar } from '../stars/CoreStar'
import { TechBridges } from '../stars/TechBridges'
import { SkillSky } from '../stars/SkillSky'
import { Constellation } from '../stars/Constellation'
import { Achievements } from '../stars/Achievements'
import { ProjectPlanets } from '../planets/ProjectPlanets'
import { ExperienceSystems } from '../systems/ExperienceSystems'
import { budget, lowPower } from '../../lib/device'
import { actions, useStore } from '../../lib/store'

function SceneSetup() {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping
    gl.toneMappingExposure = 1.05
    scene.fog = new THREE.FogExp2('#03050b', 0.0021)
    // Report readiness once the first frame is compiled.
    const id = requestAnimationFrame(() => actions.setProgress(1))
    return () => cancelAnimationFrame(id)
  }, [gl, scene])
  return null
}

export function Universe() {
  const revealed = useStore((s) => s.phase === 'live')
  return (
    <Suspense fallback={null}>
      <SceneSetup />
      <color attach="background" args={['#03050b']} />
      <ambientLight intensity={0.16} />

      <Starfield />
      <Dust />

      <CoreStar />

      {/* The rest of the universe resolves only once the visitor enters, so the
          opening really is a single point of light. */}
      {revealed && (
        <>
          <RepoBelt />
          <ProjectPlanets />
          <TechBridges />
          <ExperienceSystems />
          <Constellation />
          <SkillSky />
          <Achievements />
          <ContactRelay />
        </>
      )}

      <CameraRig />

      <EffectComposer multisampling={0} enableNormalPass={false}>
        <Bloom
          intensity={budget.bloom}
          luminanceThreshold={0.18}
          luminanceSmoothing={0.5}
          mipmapBlur
          kernelSize={lowPower ? KernelSize.SMALL : KernelSize.LARGE}
        />
        <Vignette offset={0.28} darkness={0.72} eskil={false} />
        {(lowPower ? [] : [<SMAA key="smaa" />]) as never}
      </EffectComposer>
    </Suspense>
  )
}

