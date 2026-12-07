#!/usr/bin/env node
/**
 * gen-sitemap.mjs — writes public/sitemap.xml from the data layer. scripts/build.mjs
 * runs it before every build (local and Cloudflare), so the deployed sitemap always
 * matches the routes and data layers; the committed copy only changes when they do.
 *
 *   URLs     every route under src/routes + one per vendor profile (data/vendor-profiles.json)
 *   form     the URL that returns 200 — trailing slash, see canonicalPath in src/lib/seo.ts
 *   lastmod  data/page-dates.json (git history via scripts/page-dates.mjs), the data layers'
 *            own dates, and the news pipeline's date for the four pages that render the radar
 *   hreflang en / es / ar / x-default for the three routes that translate each other
 *
 * scripts/check-nav.mjs verifies the result against nav.json and the route files.
 */
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'public', 'sitemap.xml')
const SITE = 'https://liquidcoolingguide.com'
const read = (f) => JSON.parse(readFileSync(join(ROOT, 'data', f), 'utf8'))
const nav = read('nav.json')
const meta = read('meta.json')
const vendors = read('vendors.json')
const profiles = read('vendor-profiles.json')
const pageDates = read('page-dates.json').pages ?? {}
const report = existsSync(join(ROOT, 'data', 'report-2026.json')) ? read('report-2026.json') : null

const latest = (...dates) => dates.filter(Boolean).sort().pop()
const canonicalPath = (p) => (p === '/' ? '/' : p.endsWith('/') ? p : `${p}/`)
const day = (s) => (typeof s === 'string' ? s.slice(0, 10) : undefined)

// ---- routes (same walk as scripts/check-nav.mjs) ----
const routes = new Set()
function walk(dir, base) {
  for (const f of readdirSync(dir)) {
    const full = join(dir, f)
    const rel = base + '/' + f.replace(/\.tsx$/, '')
    if (statSync(full).isDirectory()) { walk(full, rel); continue }
    if (!f.endsWith('.tsx') || f === '__root.tsx' || f === 'routeTree.gen.tsx') continue
    if (f === '404.tsx') continue // the not-found page (becomes /404.html) — never listed
    if (rel.includes('/$')) continue // dynamic ($slug): profile URLs come from the data layer
    routes.add(f === 'index.tsx' ? (base === '' ? '/' : base) : rel)
  }
}
walk(join(ROOT, 'src/routes'), '')

// Order: home, locale landings, nav.json order, then any route nav.json does not list.
const navOrder = nav.sections.flatMap(s => s.items.map(i => i.path))
const ordered = ['/', '/es', '/ar', ...navOrder, ...[...routes].sort().filter(r => !navOrder.includes(r))]
const paths = [...new Set(ordered)].filter(r => routes.has(r))
const profilePaths = profiles.profiles.map(p => `/supply-chain/${p.slug}`)

// ---- lastmod ----
const RADAR_PAGES = new Set(['/', '/news', '/es', '/ar']) // all four render LatestRadar
function lastmod(path) {
  const d = pageDates[path] ?? {}
  if (path === '/supply-chain') return latest(d.modified, vendors.updated, profiles.updated)
  if (path === '/supply-chain/report-2026') return latest(d.modified, day(report?.generatedAt))
  return latest(d.modified, RADAR_PAGES.has(path) ? meta.datasets.news : undefined) ?? '2026-09-09'
}
const profileLastmod = () => latest(profiles.updated, pageDates['/supply-chain/*']?.modified) ?? '2026-09-09'

// ---- priority (crawling hint only; Google ignores it) ----
const PRIORITY = [
  ['1.0', ['/']],
  ['0.95', ['/news', '/ss726-liquid-cooling-standard', '/playground', '/playground/rack-builder', '/playground/derating', '/playground/room-load']],
  ['0.9', ['/what-is-liquid-cooling', '/what-is-a-cdu', '/cold-plate-vs-immersion', '/liquid-cooling-vs-air', '/engineering', '/coolant-flow-rate', '/heat-capture-split', '/tdp-to-rack-kw', '/room-ac-load', '/kw-to-tons', '/approach-temperature', '/pressure-drop', '/floor-loading', '/pue-math', '/ashrae-w-classes', '/wet-bulb-free-cooling', '/cabinet-comparison', '/liquid-cooling-hot-climates', '/room-load-calculation', '/supply-chain', '/supply-chain/report-2026', '/playground/configurator', '/liquid-to-air-vs-liquid-to-liquid']],
  ['0.85', ['/state-of-liquid-cooling-2026', '/rfq-scope-checklist', '/site-survey', '/commissioning', '/maintenance-schedule']],
  ['0.8', ['/liquid-cooling-cost', '/liquid-ready-servers', '/liquid-cooling-leaks', '/glossary', '/uqd-quick-disconnects', '/liquid-cooling-fluids', '/liquid-cooling-standards', '/what-is-a-micro-data-center', '/orv3-manifold']],
  ['0.6', ['/es', '/ar']],
  ['0.5', ['/changelog']],
]
const priorityOf = (path) => (PRIORITY.find(([, ps]) => ps.includes(path)) ?? ['0.9'])[0]

const HREFLANG = [
  ['en', '/'], ['es', '/es'], ['ar', '/ar'], ['x-default', '/'],
]
const isLanding = (path) => ['/', '/es', '/ar'].includes(path)

const entry = (path, lastmodDate, priority) => {
  const head = `  <url><loc>${SITE}${canonicalPath(path)}</loc><lastmod>${lastmodDate}</lastmod><priority>${priority}</priority>`
  if (!isLanding(path)) return `${head}</url>`
  return `${head}\n${HREFLANG.map(([lang, target]) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${SITE}${canonicalPath(target)}"/>`).join('\n')}\n  </url>`
}
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Generated by scripts/gen-sitemap.mjs from the data layer (routes, vendor-profiles.json, page-dates.json, meta.json). Do not edit by hand. -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${paths.map(p => entry(p, lastmod(p), priorityOf(p))).join('\n')}
${profilePaths.map(p => entry(p, profileLastmod(), '0.6')).join('\n')}
</urlset>
`
// Keep whatever line ending the committed file uses (autocrlf on Windows).
const eol = existsSync(OUT) && readFileSync(OUT, 'utf8').includes('\r\n') ? '\r\n' : '\n'
writeFileSync(OUT, xml.split('\n').join(eol))
console.log(`sitemap.xml generated: ${paths.length} routes + ${profilePaths.length} vendor profiles`)
