import { useEffect, useState } from 'react'
import { actions, useStore } from '../../lib/store'
import { profile, projects, experience, achievements } from '../../data/resume'
import { isTouch } from '../../lib/device'

/** Title sequence. Short by design — the universe is the point. */
export function Intro() {
  const phase = useStore((s) => s.phase)
  const [leaving, setLeaving] = useState(false)

  const enter = () => {
    if (leaving) return
    setLeaving(true)
    setTimeout(() => actions.setPhase('live'), 900)
  }

  // Enter on any key press too, so keyboard users are never stuck.
  useEffect(() => {
    if (phase !== 'intro') return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') enter()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (phase !== 'intro') return null

  const bodies = projects.length + experience.length + achievements.length + 1

  return (
    <div className={`intro${leaving ? ' leaving' : ''}`}>
      <div>
        <h1 className="intro-name">{profile.name}</h1>
        <p className="intro-sub">{profile.subtitle}</p>
        <div>
          <button className="intro-cta" onClick={enter}>
            Explore the universe
            <svg width="16" height="8" viewBox="0 0 16 8" fill="none" aria-hidden>
              <path d="M0 4h14M11 1l3 3-3 3" stroke="currentColor" strokeWidth="1" />
            </svg>
          </button>
        </div>
        <p className="mono intro-hint">
          {bodies} mapped bodies · {isTouch ? 'drag to orbit · tap to open' : 'drag to orbit · scroll to zoom'}
        </p>
      </div>
    </div>
  )
}
