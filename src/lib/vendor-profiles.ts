// Per-vendor profile layer: types + a small index over data/vendor-profiles.json.
// The directory (vendors.json) stays authoritative for segment membership and the
// listing; profiles only deepen rows that already exist there.
//
// The full records are not bundled. Until 2026-12-09 they were — 1.26 MB of the script every
// page loaded — because the profile route's loader and head need them at navigation time.
// What this module reads is data/vendor-profiles-index.json (slug, company name and a content
// hash per profile); a profile page loads the one record it shows through loadProfile().
// The directory itself (vendors.json) is read through src/lib/directory.ts by the pages that
// show it — not here, because this module is loaded with every page.
import index from '~/data/vendor-profiles-index.json'

export interface ProfileProductLine { name: string; note: string; source: string }
export interface ProfileFact { year: string; text: string; source: string }
export interface VendorProfile {
  slug: string
  name: string
  segments: string[]
  tagline: string
  /** "NOT_FOUND" in the data means researched-but-unpublished → renders as not-published, never guessed. */
  hq?: string
  founded?: number | string
  ownership?: string
  website: string
  productLines?: ProfileProductLine[]
  facts?: ProfileFact[]
  ocp?: string
  faq?: { q: string, a: string }[]
  placeholder?: boolean
}

type ProfileIndexEntry = { slug: string; name: string; h: string }
const entries = (index as { updated: string, profiles: ProfileIndexEntry[] }).profiles
const bySlug = new Map(entries.map(e => [e.slug, e]))
const byName = new Map(entries.map(e => [e.name, e]))

export const profilesUpdated: string = index.updated

export const profileCount: number = entries.length

/** The full record for one profile, or undefined for a slug that has none. On the server
 *  (prerender) it comes from the bundled dataset; in the browser it is fetched — one small
 *  file, addressed by its content hash so an edited record is never read from an old cache. */
export async function loadProfile(slug: string): Promise<VendorProfile | undefined> {
  if (import.meta.env.SSR) {
    const data = (await import('~/data/vendor-profiles.json')).default
    return (data.profiles as VendorProfile[]).find(p => p.slug === slug)
  }
  const entry = bySlug.get(slug)
  if (!entry) return undefined
  const res = await fetch(`/data/profiles/${encodeURIComponent(slug)}.json?v=${entry.h}`)
  if (!res.ok) return undefined
  return (await res.json()) as VendorProfile
}

/** Slug for a company name, if a profile page exists for it (drives the directory-table deep links). */
export function profileSlugFor(name: string): string | undefined {
  return byName.get(name)?.slug
}

/** Facts-policy rendering: NOT_FOUND → "not published" red light; absent field → row hidden. */
export function factValue(v: string | number | undefined): string | null {
  if (v === undefined || v === '') return null
  if (v === 'NOT_FOUND') return 'not published'
  return String(v)
}
