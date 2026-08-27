import { Canvas } from '@react-three/fiber'
import { Universe } from './components/universe/Universe'
import { Boot } from './components/hud/Boot'
import { Intro } from './components/hud/Intro'
import { HUD } from './components/hud/HUD'
import { Panel } from './components/hud/Panel'
import { actions } from './lib/store'
import { budget, lowPower } from './lib/device'

export default function App() {
  return (
    <>
      <div className="scene">
        <Canvas
          dpr={budget.dpr}
          gl={{
            antialias: false,
            powerPreference: 'high-performance',
            alpha: false,
            stencil: false,
            depth: true,
          }}
          camera={{ fov: lowPower ? 62 : 52, near: 0.1, far: 900, position: [0, 14, 190] }}
          raycaster={{ params: { Points: { threshold: 0.7 } } as never }}
          onPointerMissed={() => actions.close()}
        >
          <Universe />
        </Canvas>
      </div>

      <Boot />
      <Intro />
      <HUD />
      <Panel />
    </>
  )
}
