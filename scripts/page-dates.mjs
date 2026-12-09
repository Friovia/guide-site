#!/usr/bin/env node
/**
 * page-dates.mjs — regenerate data/page-dates.json from git history.
 *
 * For every route: the date of the last commit that touched its content (the route file
 * plus the data files and components that page renders), and its first-publication date.
 * Read by src/lib/page-dates.ts (TechArticle dateModified) and scripts/gen-sitemap.mjs
 * (sitemap lastmod) — one freshness source instead of hand-kept dates that went stale.
 *
 * Run locally before committing content changes:   node scripts/page-dates.mjs
 * CI checkouts are shallow, so the file is committed rather than rebuilt there.
 *
 * Rules:
 *   - Only commits on/after CONTENT_EPOCH count. The React port recreated every file
 *     on 2026-11-13 without changing the content; its commits are skipped by time window
 *     so that untouched pages do not look freshly rewritten.
 *   - A page with no later commit keeps the date its route declares (dateModified).
 *   - datePublished is never inferred from git (the port reset file history): it is
 *     carried over from the existing file, else taken from the route's datePublished.
 */
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'data', 'page-dates.json')
// Only content commits on/after this date count.
const CONTENT_EPOCH = '2026-11-10'
const DEFAULT_MODIFIED = '2026-09-09' // articleJsonLd's default when a route declares no date
// Routes that declare no date and whose content history is not under this path.
const BASELINE = { '/es': '2026-11-09', '/ar': '2026-11-09', '/playground/room-load': '2026-10-08' }

// ---- routes (same walk as scripts/check-nav.mjs) ----
const routes = new Set()
function walkRoutes(dir, base) {
  for (const f of readdirSync(dir)) {
    const full = join(dir, f)
    const rel = base + '/' + f.replace(/\.tsx$/, '')
    if (statSync(full).isDirectory()) { walkRoutes(full, rel); continue }
    if (!f.endsWith('.tsx') || f === '__root.tsx' || f === 'routeTree.gen.tsx') continue
    if (f === '404.tsx') continue // the not-found page has no content date
    if (f === 'index.tsx') { routes.add(base === '' ? '/' : base); continue }
    if (rel.includes('/$')) continue // dynamic ($slug): the aggregate below covers profile pages
    routes.add(rel)
  }
}
walkRoutes(join(ROOT, 'src/routes'), '')
const routeFile = (r) => {
  const direct = join(ROOT, 'src/routes', `${r === '/' ? 'index' : r.slice(1)}.tsx`)
  const index = join(ROOT, 'src/routes', r === '/' ? 'index' : r.slice(1), 'index.tsx')
  return existsSync(direct) ? direct : index
}
const rel = (abs) => abs.slice(ROOT.length + 1).split('\\').join('/')

// Files beyond the route file that a page renders. Anything listed here bumps the page.
const EXTRA = {
  '/': ['src/components/HeroChart.tsx', 'src/components/LatestRadar.tsx', 'data/meta.json', 'data/vendors.json'],
  '/news': ['src/components/LatestRadar.tsx'],
  '/supply-chain': ['src/components/ChainCanvas.tsx', 'data/vendors.json', 'data/vendor-profiles.json', 'src/lib/vendor-profiles.ts'],
  '/supply-chain/report-2026': ['src/lib/report-2026.ts', 'data/report-2026.json', 'data/report-2026-curation.json', 'scripts/report-2026.mjs', 'data/report-2026-summary.json', 'src/lib/report-summary.ts'],
  '/cabinet-comparison': ['data/products.json', 'data/hardware.json'],
  '/playground': ['src/components/LoopSim.tsx'],
  '/playground/configurator': ['src/lib/configurator.ts', 'data/hardware.json', 'src/components/PumpChart.tsx'],
  '/playground/rack-builder': ['data/hardware.json'],
  '/playground/derating': ['data/products.json', 'data/hardware.json'],
  '/es': ['src/components/LocaleLanding.tsx', 'data/locales.json'],
  '/ar': ['src/components/LocaleLanding.tsx', 'data/locales.json'],
}
// Vendor profile pages (/supply-chain/<slug>) share one data layer.
const PROFILES_KEY = '/supply-chain/*'
const PROFILE_FILES = ['data/vendor-profiles.json', 'src/routes/supply-chain/$slug.tsx', 'src/lib/vendor-profiles.ts']

// ---- git: newest commit per file ----
// The React port (2026-11-13, 17:00–23:00) recreated every source file without changing the
// content; those commits are skipped, except the de-CJK pass, which did edit page text.
const PORT_WINDOW = ['2026-11-13T17:00', '2026-11-13T23:59']
const inPortWindow = (when, subject) => when >= PORT_WINDOW[0] && when <= PORT_WINDOW[1] && !/^de-CJK/.test(subject)
// Commits that changed only head metadata, JSON-LD wording or the spelling of link addresses,
// not what a reader sees on the page. They must not make every page look freshly rewritten.
const METADATA_ONLY = [/^Search titles and descriptions within 60/, /^Vendor profiles: take the research process/, /^Internal links name the address that serves the page/, /^Pages download their own code/, /^Structured data: the publisher described once/]
const isMetadataOnly = (subject) => METADATA_ONLY.some(re => re.test(subject ?? ''))
const log = execFileSync('git', ['log', '--no-merges', '--format=%x01%aI%x02%s', '--name-only'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 })
const lastCommit = new Map()
for (const record of log.split('\x01')) {
  const nl = record.indexOf('\n')
  if (nl < 0) continue
  const [when, subject] = record.slice(0, nl).split('\x02')
  const date = when.slice(0, 10)
  if (inPortWindow(when, subject ?? '') || isMetadataOnly(subject)) continue
  for (let file of record.slice(nl + 1).split('\n')) {
    file = file.trim().replace(/^"|"$/g, '')
    if (!file || lastCommit.has(file)) continue
    // rename records: "old => new" or "{prefix => suffix}/rest"
    if (file.includes(' => ')) file = file.split(' => ').pop()
    file = file.replace(/\{[^}]*=> ([^}]*)\}/g, '$1')
    if (file.startsWith(ROOT)) file = rel(file)
    lastCommit.set(file, date)
  }
}
// Uncommitted edits count too, so the file can be regenerated in the same commit as the
// content change it describes. (The news-bot workflow rewrites data/news.json and
// data/meta.json every day; those two are handled at build time and are not "dirty" here.)
const TODAY = new Date().toISOString().slice(0, 10)
const NEWS_FILES = new Set(['data/news.json', 'data/meta.json', 'public/newsfeed.xml'])
const dirty = new Set(execFileSync('git', ['status', '--porcelain', '--untracked-files=all'], { cwd: ROOT, encoding: 'utf8' })
  .split('\n').map(l => l.slice(3).trim().replace(/^"|"$/g, '')).filter(f => f && !NEWS_FILES.has(f)))
const lastContentCommit = (files) => {
  let newest
  for (const abs of files) {
    const path = rel(abs)
    const d = lastCommit.get(path)
    if (d && d >= CONTENT_EPOCH && (!newest || d > newest)) newest = d
    if (dirty.has(path) && (!newest || TODAY > newest)) newest = TODAY
  }
  return newest
}

const previous = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')).pages ?? {} : {}
const literal = (src, key) => (src.match(new RegExp(`${key}:\\s*'(\\d{4}-\\d{2}-\\d{2})'`)) || [])[1]

const pages = {}
const put = (path, files, declared) => {
  const src = existsSync(routeFile(path)) ? readFileSync(routeFile(path), 'utf8') : ''
  const declaredModified = declared ?? literal(src, 'dateModified') ?? DEFAULT_MODIFIED
  const modified = lastContentCommit(files) ?? BASELINE[path] ?? declaredModified
  const published = previous[path]?.published ?? literal(src, 'datePublished') ?? (BASELINE[path] && modified === BASELINE[path] ? BASELINE[path] : undefined)
  pages[path] = { ...(published ? { published } : {}), modified }
}
// Content history before the port lives under the Nuxt paths (pages/<route>.vue); the
// files are gone but git still dates their last edit, so each route also watches its own.
const legacyFile = (r) => join(ROOT, 'pages', `${r === '/' ? 'index' : r.slice(1)}.vue`)
for (const r of [...routes].sort()) put(r, [routeFile(r), legacyFile(r), ...(EXTRA[r] ?? []).map(f => join(ROOT, f))].filter(Boolean))
put(PROFILES_KEY, PROFILE_FILES.map(f => join(ROOT, f)))

writeFileSync(OUT, JSON.stringify({
  _note: 'Per-route content dates, generated from git history by scripts/page-dates.mjs — do not edit by hand; re-run the script. Read by src/lib/page-dates.ts and scripts/gen-sitemap.mjs.',
  generatedAt: new Date().toISOString().slice(0, 10),
  pages,
}, null, 2) + '\n')
console.log(`page-dates.json written: ${Object.keys(pages).length} routes (content commits since ${CONTENT_EPOCH})`)
