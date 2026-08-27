import { profile, projects } from '../data/resume'

export type Repo = { name: string; url: string; language: string | null; updated?: string; live: boolean }

/** Known from the resume itself — used when the API is unavailable. */
const fallback: Repo[] = projects.map((p) => ({
  name: p.github.split('/').pop() ?? p.name,
  url: p.github,
  language: p.technologies[0] ?? null,
  live: false,
}))

/**
 * Public repositories, if GitHub answers quickly. The universe never waits on
 * this and never breaks without it: on any failure the resume's own repos are
 * used instead.
 */
export async function loadRepos(): Promise<Repo[]> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 3500)
  try {
    const res = await fetch(
      `https://api.github.com/users/${profile.githubUser}/repos?per_page=60&sort=updated`,
      { signal: controller.signal, headers: { Accept: 'application/vnd.github+json' } },
    )
    if (!res.ok) throw new Error(String(res.status))
    const json = (await res.json()) as {
      name: string
      html_url: string
      language: string | null
      updated_at: string
      fork: boolean
    }[]
    const repos = json
      .filter((r) => !r.fork)
      .slice(0, 24)
      .map((r) => ({
        name: r.name,
        url: r.html_url,
        language: r.language,
        updated: r.updated_at,
        live: true,
      }))
    return repos.length ? repos : fallback
  } catch {
    return fallback
  } finally {
    clearTimeout(timeout)
  }
}
