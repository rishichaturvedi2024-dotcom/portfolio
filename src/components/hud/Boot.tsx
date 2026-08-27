import { useEffect, useState } from 'react'
import { actions, getState, useStore } from '../../lib/store'

const stages = [
  'Charting stellar coordinates',
  'Placing project bodies',
  'Linking shared technologies',
  'Igniting the core star',
]

/** Lightweight boot screen. Ticks toward 92%, then waits for the real scene. */
export function Boot() {
  const progress = useStore((s) => s.progress)
  const phase = useStore((s) => s.phase)
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = (now - last) / 1000
      last = now
      const current = getState().progress
      if (current < 0.92) actions.setProgress(Math.min(0.92, current + dt * 0.6))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  useEffect(() => {
    if (progress < 1 || phase !== 'loading') return
    const t = setTimeout(() => actions.setPhase('intro'), 300)
    return () => clearTimeout(t)
  }, [progress, phase])

  useEffect(() => {
    if (phase === 'loading') return
    const t = setTimeout(() => setHidden(true), 1000)
    return () => clearTimeout(t)
  }, [phase])

  if (hidden) return null

  const pct = Math.round(progress * 100)
  const stage = stages[Math.min(stages.length - 1, Math.floor(progress * stages.length))]

  return (
    <div className={`boot${phase !== 'loading' ? ' done' : ''}`} aria-hidden={phase !== 'loading'}>
      <div className="boot-inner">
        <div className="boot-dot" />
        <div className="boot-bar">
          <span style={{ width: `${pct}%` }} />
        </div>
        <div className="boot-label">
          <span>{stage}</span>
          <span>{String(pct).padStart(3, '0')}%</span>
        </div>
      </div>
    </div>
  )
}
