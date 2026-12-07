// Freshness source shared by structured data (page.tsx) and the sitemap (scripts/gen-sitemap.mjs).
// data/page-dates.json holds, per route, the date of the last commit that touched its content
// (regenerate locally with `node scripts/page-dates.mjs`; CI checkouts are shallow). Pages
// that render the news radar also take the news date from data/meta.json, so they stay
// current in CI, where git history is unavailable.
import dates from '~/data/page-dates.json'
import meta from '~/data/meta.json'

type PageDate = { published?: string; modified?: string }
const pages = (dates as { pages: Record<string, PageDate> }).pages

/** Pages that render the news radar band and therefore change on every news commit. */
const RADAR_PAGES = new Set(['/', '/news', '/es', '/ar'])

/** Newest of the given ISO dates (undefined when there is none). */
export function latest(...candidates: (string | undefined)[]): string | undefined {
  return candidates.filter((d): d is string => !!d).sort().pop()
}

/** Content dates for a route path, written as in nav.json (no trailing slash). */
export function pageDate(path: string): PageDate {
  const d = pages[path] ?? {}
  const modified = RADAR_PAGES.has(path) ? latest(d.modified, meta.datasets.news) : d.modified
  return { published: d.published, modified }
}
