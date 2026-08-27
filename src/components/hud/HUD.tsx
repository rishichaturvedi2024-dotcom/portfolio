import { useEffect, useRef, useState } from 'react'
import { actions, useStore } from '../../lib/store'
import type { RegionId } from '../../data/universe'
import { profile } from '../../data/resume'
import { isTouch } from '../../lib/device'

const nav: { id: RegionId; label: string }[] = [
  { id: 'core', label: 'Core' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
]

const regionNames: Record<RegionId, string> = {
  core: 'Core star',
  projects: 'Project orbits',
  experience: 'Employer system',
  skills: 'Skill sky',
  education: 'Constellation VIT',
  contact: 'Transmission relay',
}

const legend = [
  { color: '#8fb2ff', label: 'Projects — planets' },
  { color: '#dbe6ff', label: 'Experience — systems' },
  { color: '#e3d6ff', label: 'Achievements — rare events' },
  { color: '#7fe8d8', label: 'Contact — relay' },
]

/** Hover readout, positioned at the pointer. Never re-renders the canvas. */
function HoverCard() {
  const hovered = useStore((s) => s.hovered)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isTouch) return
    const move = (e: PointerEvent) => {
      const el = ref.current
      if (!el) return
      const x = Math.min(e.clientX, window.innerWidth - 320)
      const y = Math.min(e.clientY, window.innerHeight - 190)
      el.style.transform = `translate(${x + 16}px, ${y + 16}px)`
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [])

  if (!hovered || isTouch) return null

  return (
    <div className="hover-card" ref={ref} style={{ left: 0, top: 0 }}>
      <h4>{hovered.label}</h4>
      {hovered.sub && <p>{hovered.sub}</p>}
      {hovered.meta && hovered.meta.length > 0 && (
        <div className="tags">
          {hovered.meta.map((m) => (
            <span key={m}>{m}</span>
          ))}
        </div>
      )}
    </div>
  )
}

export function HUD() {
  const phase = useStore((s) => s.phase)
  const region = useStore((s) => s.region)
  const selection = useStore((s) => s.selection)
  const [helpOpen, setHelpOpen] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') actions.close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  if (phase !== 'live') return null

  return (
    <div className="overlay">
      <div className="hud-top">
        <div className="hud-id">
          <strong>{profile.name}</strong>
          <span className="mono">{profile.subtitle}</span>
        </div>
        <div className="hud-loc">
          <i />
          <span className="mono">{regionNames[region]}</span>
        </div>
      </div>

      <nav className="hud-nav" aria-label="Universe regions">
        {nav.map((n) => (
          <button
            key={n.id}
            className={region === n.id ? 'active' : ''}
            onClick={() =>
              actions.goTo(
                n.id,
                n.id === 'core'
                  ? { kind: 'core' }
                  : n.id === 'contact'
                    ? { kind: 'contact' }
                    : n.id === 'skills'
                      ? { kind: 'skills' }
                      : { kind: 'none' },
              )
            }
          >
            {n.label}
          </button>
        ))}
      </nav>

      <div className="hud-bottom">
        <div className="hud-actions">
          <button onClick={() => actions.goTo('core', { kind: 'core' })}>Return to core</button>
          <button onClick={() => actions.goTo(region, selection)}>Reset view</button>
          {isTouch && <button onClick={() => setHelpOpen((v) => !v)}>{helpOpen ? 'Hide' : 'Help'}</button>}
        </div>
        <div className="hud-legend" style={isTouch && helpOpen ? { display: 'flex' } : undefined}>
          {(isTouch ? (helpOpen ? legend : []) : legend).map((l) => (
            <span key={l.label} className="mono">
              <b style={{ background: l.color, boxShadow: `0 0 8px 1px ${l.color}66` }} />
              {l.label}
            </span>
          ))}
        </div>
      </div>

      <HoverCard />
    </div>
  )
}
