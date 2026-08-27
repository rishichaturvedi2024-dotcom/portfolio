import type { ReactNode } from 'react'
import { actions, useStore } from '../../lib/store'
import {
  achievements,
  contactChannels,
  education,
  experience,
  profile,
  projects,
  skillGroups,
} from '../../data/resume'
import { planets } from '../../data/universe'

function Shell({
  kicker,
  title,
  sub,
  children,
}: {
  kicker: string
  title: string
  sub?: string
  children: ReactNode
}) {
  return (
    <aside className="panel" role="dialog" aria-label={title}>
      <header className="panel-head">
        <div>
          <span className="mono">{kicker}</span>
          <h2>{title}</h2>
          {sub && <p>{sub}</p>}
        </div>
        <button className="panel-close" onClick={actions.close} aria-label="Close">
          ✕
        </button>
      </header>
      <div className="panel-body">{children}</div>
    </aside>
  )
}

function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="section">
      <span className="mono">{label}</span>
      {children}
    </div>
  )
}

function Chips({ items, applied }: { items: readonly string[]; applied?: Set<string> }) {
  return (
    <div className="chips">
      {items.map((i) => (
        <span key={i} className={`chip${applied ? (applied.has(i) ? ' on' : '') : ' on'}`}>
          {i}
        </span>
      ))}
    </div>
  )
}

const appliedSkills = new Set<string>([
  ...projects.flatMap((p) => p.technologies),
  ...achievements.flatMap((a) => a.tags ?? []),
])

/* ------------------------------- about ------------------------------- */

function About() {
  return (
    <Shell kicker="Core star" title={profile.name} sub={profile.subtitle}>
      <Section label="Signal">
        <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.75, color: '#c8d4ec' }}>{profile.summary}</p>
        <p style={{ marginTop: 14, fontSize: 13.5, lineHeight: 1.75, color: '#c8d4ec' }}>{profile.focus}</p>
      </Section>

      <Section label="Vitals">
        <div className="kv">
          {profile.vitals.map((v) => (
            <div key={v.label}>
              <span className="mono">{v.label}</span>
              <strong>{v.value}</strong>
            </div>
          ))}
        </div>
      </Section>

      <Section label="How to read this universe">
        <ul className="bullets">
          <li>
            {projects.length} planets orbit this star — one per project. Their moons are the technologies each one
            uses.
          </li>
          <li>
            {experience.length} separate solar system{experience.length === 1 ? '' : 's'} — the organisation
            {experience.length === 1 ? '' : 's'} worked with, orbited by the work done there.
          </li>
          <li>A constellation holds the degree, CGPA and coursework at VIT Vellore.</li>
          <li>
            Satellites on the wide outer ellipse are the public GitHub repositories — read live when GitHub
            responds, otherwise the ones named in the résumé.
          </li>
          <li>
            {achievements.length} rare events — a pulsar and a supernova — mark the certification and academic
            standing.
          </li>
        </ul>
      </Section>

      <Section label="Direct channels">
        <div className="links">
          <a className="link-btn" href={profile.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a className="link-btn" href={profile.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <a className="link-btn" href={`mailto:${profile.email}`}>
            Email
          </a>
        </div>
      </Section>
    </Shell>
  )
}

/* ------------------------------ project ------------------------------ */

function ProjectPanel({ id }: { id: string }) {
  const project = projects.find((p) => p.id === id)
  const spec = planets.find((p) => p.project.id === id)
  if (!project) return null
  const sharedWith = project.technologies.filter((t) =>
    projects.some((p) => p.id !== project.id && p.technologies.includes(t)),
  )

  return (
    <Shell kicker={`Planet · ${project.kind}`} title={project.name} sub={project.short}>
      <Section label="What it does">
        <ul className="bullets">
          {project.highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
      </Section>

      <Section label={`Technologies · ${project.technologies.length} moons`}>
        <Chips items={project.technologies} />
        {sharedWith.length > 0 && (
          <p style={{ margin: '12px 0 0', fontSize: 12, color: 'var(--ink-dim)', lineHeight: 1.6 }}>
            {sharedWith.join(' and ')} {sharedWith.length === 1 ? 'is' : 'are'} shared with another project — the
            faint lines in the scene are those links.
          </p>
        )}
      </Section>

      {spec && (
        <Section label="Body profile">
          <div className="kv">
            <div>
              <span className="mono">Classification</span>
              <strong>{project.kind}</strong>
            </div>
            <div>
              <span className="mono">Orbital radius</span>
              <strong>{spec.orbitRadius.toFixed(1)} units</strong>
            </div>
          </div>
        </Section>
      )}

      <Section label="Source">
        <div className="links">
          <a className="link-btn" href={project.github} target="_blank" rel="noreferrer">
            View on GitHub
          </a>
          {project.demo && (
            <a className="link-btn" href={project.demo} target="_blank" rel="noreferrer">
              Live demo
            </a>
          )}
        </div>
      </Section>
    </Shell>
  )
}

/* ---------------------------- experience ----------------------------- */

function ExperiencePanel({ id }: { id: string }) {
  const exp = experience.find((e) => e.id === id)
  if (!exp) return null
  return (
    <Shell kicker="Solar system" title={exp.organization} sub={`${exp.role} · ${exp.location}`}>
      <Section label="Duration">
        <div className="kv">
          <div>
            <span className="mono">Role</span>
            <strong>{exp.role}</strong>
          </div>
          <div>
            <span className="mono">Period</span>
            <strong>{exp.duration}</strong>
          </div>
        </div>
      </Section>

      <Section label="Responsibilities & outcomes">
        <ul className="bullets">
          {exp.responsibilities.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      </Section>

      <Section label="Orbiting bodies">
        <Chips items={exp.technologies} />
      </Section>
    </Shell>
  )
}

/* ----------------------------- education ----------------------------- */

function EducationPanel({ id }: { id: string }) {
  const edu = education.find((e) => e.id === id) ?? education[0]
  return (
    <Shell kicker="Constellation" title={edu.institution} sub={`${edu.degree} · ${edu.location}`}>
      <Section label="Duration">
        <div className="kv">
          <div>
            <span className="mono">Programme</span>
            <strong>{edu.degree}</strong>
          </div>
          <div>
            <span className="mono">Years</span>
            <strong>{edu.duration}</strong>
          </div>
        </div>
      </Section>

      <Section label="Details">
        <ul className="bullets">
          {edu.details.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      </Section>

      <Section label="Standing">
        <div className="meter">
          <span className="mono">CGPA</span>
          <span className="track">
            <i style={{ width: `${(9.19 / 10) * 100}%` }} />
          </span>
          <span className="mono">9.19 / 10</span>
        </div>
      </Section>
    </Shell>
  )
}

/* ---------------------------- achievement ---------------------------- */

function AchievementPanel({ id }: { id: string }) {
  const a = achievements.find((x) => x.id === id)
  if (!a) return null
  return (
    <Shell
      kicker={a.event === 'pulsar' ? 'Pulsar · rare event' : 'Supernova · rare event'}
      title={a.title}
      sub={a.issuer}
    >
      <Section label="Record">
        <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.75, color: '#c8d4ec' }}>{a.detail}</p>
      </Section>
      {a.tags && (
        <Section label="Covered">
          <Chips items={a.tags} />
        </Section>
      )}
      {a.link && (
        <Section label="Verification">
          <div className="links">
            <a className="link-btn" href={a.link} target="_blank" rel="noreferrer">
              View certificate
            </a>
          </div>
        </Section>
      )}
    </Shell>
  )
}

/* ------------------------------- skills ------------------------------ */

function SkillsPanel() {
  return (
    <Shell
      kicker="Skill sky"
      title="Toolkit"
      sub="Brighter stars are technologies evidenced by a project or certification; dimmer ones are in the toolkit."
    >
      {skillGroups.map((g) => (
        <Section key={g.id} label={`${g.label} · ${g.items.length}`}>
          <Chips items={g.items} applied={appliedSkills} />
        </Section>
      ))}
    </Shell>
  )
}

/* ------------------------------ contact ------------------------------ */

function ContactPanel() {
  return (
    <Shell
      kicker="Transmission channel"
      title="Open a channel"
      sub={`Signals reach ${profile.name.split(' ')[0]} at any of these coordinates.`}
    >
      <Section label="Channels">
        <div>
          {contactChannels.map((c) => (
            <a
              key={c.id}
              className="channel"
              href={c.href}
              target={c.href.startsWith('http') ? '_blank' : undefined}
              rel="noreferrer"
            >
              <span>
                <span className="mono" style={{ display: 'block', marginBottom: 5 }}>
                  {c.label}
                </span>
                <span className="val">{c.value}</span>
              </span>
              <span className="go">Send →</span>
            </a>
          ))}
        </div>
      </Section>
      <Section label="Origin">
        <p style={{ margin: 0, fontSize: 13, lineHeight: 1.7, color: 'var(--ink-dim)' }}>{profile.location}</p>
      </Section>
    </Shell>
  )
}

/* ------------------------------ dispatch ----------------------------- */

export function Panel() {
  const selection = useStore((s) => s.selection)
  const phase = useStore((s) => s.phase)
  if (phase !== 'live') return null

  switch (selection.kind) {
    case 'core':
      return <About />
    case 'project':
      return <ProjectPanel id={selection.id} />
    case 'experience':
      return <ExperiencePanel id={selection.id} />
    case 'education':
      return <EducationPanel id={selection.id} />
    case 'achievement':
      return <AchievementPanel id={selection.id} />
    case 'skills':
      return <SkillsPanel />
    case 'contact':
      return <ContactPanel />
    default:
      return null
  }
}
