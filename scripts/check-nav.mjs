#!/usr/bin/env node
/**
 * check-nav.mjs — IA consistency guard (runs as part of `npm run generate`).
 *
 * Fails the build when:
 *   - a page exists in pages/ but is missing from data/nav.json (orphan — the
 *     "empty site" failure mode this repo refactored away from)
 *   - nav.json points at a route that doesn't exist (dead sidebar link)
 *   - sitemap.xml is missing a page or points at a ghost route
 *
 * Excludes: dynamic/ignored routes. Playground index handled via directory convention.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join, relative } from 'node:path'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const errors = []

// Locale landings mirror '/' via data/locales.json — orphan-check exempt, sitemap-exempt
const localesJson = JSON.parse(readFileSync(join(ROOT, 'data/locales.json'), 'utf8'))
const LOCALE_CODES = localesJson.list.map(l => l.code).filter(c => c !== 'en')
const IGNORED = new Set(LOCALE_CODES.map(c => '/' + c))
const isLocalePath = (p) => {
  const seg = p.split('/')[1] ?? ''
  return LOCALE_CODES.includes(seg)
}

// ---- collect routes from src/routes/ (React port; previously pages/*.vue) ----
// __root.tsx is the layout, not a route; 404.tsx is the not-found page (kept out of nav.json
// and the sitemap on purpose); routeTree.gen.ts is generated.
const routes = new Set()
function walk(dir, base) {
  for (const f of readdirSync(dir)) {
    const full = join(dir, f)
    const rel = base + '/' + f.replace(/\.tsx$/, '')
    if (statSync(full).isDirectory()) { walk(full, rel); continue }
    if (!f.endsWith('.tsx') || f === '__root.tsx' || f === '404.tsx' || f === 'routeTree.gen.ts') continue
    if (f === 'index.tsx') { routes.add(base === '' ? '/' : base); continue }
    routes.add(rel)
  }
}
walk(join(ROOT, 'src/routes'), '')
const dynamicRoutes = new Set() // e.g. /supply-chain/$slug — real URLs derive from the data layer below
for (const r of [...routes]) if (r.includes('/$')) { dynamicRoutes.add(r); routes.delete(r) }
for (const r of [...routes]) if (r.startsWith('/zh/')) routes.delete(r) // zh mirrors: nav zhPath covers them
for (const ig of IGNORED) routes.delete(ig) // locale landings are mirrors of '/'

// ---- nav.json ----
const nav = JSON.parse(readFileSync(join(ROOT, 'data/nav.json'), 'utf8'))
const navPaths = new Set()
for (const s of nav.sections) for (const it of s.items) navPaths.add(it.path)

for (const r of routes) if (!navPaths.has(r)) errors.push(`orphan page (missing from nav.json): ${r}`)
for (const p of navPaths) if (!routes.has(p)) errors.push(`nav.json points at nonexistent route: ${p}`)

// ---- sitemap ----
// Written by scripts/gen-sitemap.mjs. URLs carry the trailing slash Cloudflare Pages serves;
// route paths in nav.json and the route files do not — compare without it.
const stripSlash = (u) => (u !== '/' && u.endsWith('/') ? u.slice(0, -1) : u)
const sitemap = readFileSync(join(ROOT, 'public/sitemap.xml'), 'utf8')
const locs = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => stripSlash(m[1].replace('https://liquidcoolingguide.com', '') || '/')))
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1])
for (const u of sitemapUrls) {
  if (u === 'https://liquidcoolingguide.com/' || u.endsWith('/')) continue
  errors.push(`sitemap.xml URL without trailing slash (it would 308): ${u}`)
}
for (const r of routes) if (!locs.has(r)) errors.push(`page missing from sitemap.xml: ${r}`)
for (const l of locs) {
  // /supply-chain/* subpages are vendor profiles — validated against the data layer below
  if (routes.has(l) || IGNORED.has(l) || l.startsWith('/zh/') || (l.startsWith('/supply-chain/') && l !== '/supply-chain')) continue
  errors.push(`sitemap.xml has ghost route: ${l}`)
}

// ---- vendor profile pages (dynamic routes: /supply-chain/<slug> from data layer) ----
// Conservation both ways: every profile must be in sitemap+llms.txt, and no
// /supply-chain/* URL may exist in either without a profile behind it.
const vendorProfiles = JSON.parse(readFileSync(join(ROOT, 'data/vendor-profiles.json'), 'utf8'))
const vendorPaths = new Set(vendorProfiles.profiles.map(p => `/supply-chain/${p.slug}`))
for (const p of vendorPaths) if (!locs.has(p)) errors.push(`vendor profile missing from sitemap.xml: ${p}`)
for (const l of locs) {
  // /supply-chain/report-2026 is a static route that lives under the same prefix as the profiles.
  if (l.startsWith('/supply-chain/') && l !== '/supply-chain' && !routes.has(l) && !vendorPaths.has(l)) {
    errors.push(`sitemap.xml has vendor page without a profile: ${l}`)
  }
}
const vendorsJson = JSON.parse(readFileSync(join(ROOT, 'data/vendors.json'), 'utf8'))
for (const p of vendorProfiles.profiles) {
  const listed = vendorsJson.segments.some(s => s.companies.some(c => c.name === p.name))
  if (!listed) errors.push(`vendor profile has no row in vendors.json (directory is authoritative): ${p.slug}`)
}

// ---- derived data ----
// data/vendor-profiles-index.json, data/counts.json and data/report-2026-summary.json are
// committed but written by scripts/gen-derived-data.mjs; a build must not ship a copy that
// lags the data layers.
import { buildCounts, buildProfileIndex, buildReportSummaryFile } from './gen-derived-data.mjs'
for (const [file, expected] of [
  ['data/vendor-profiles-index.json', buildProfileIndex(vendorProfiles)],
  ['data/counts.json', buildCounts(vendorsJson)],
]) {
  const actual = JSON.parse(readFileSync(join(ROOT, file), 'utf8'))
  if (JSON.stringify(actual) !== JSON.stringify(expected)) errors.push(`${file} lags the data layer — run node scripts/gen-derived-data.mjs`)
}
{
  const file = 'data/report-2026-summary.json'
  const actual = JSON.parse(readFileSync(join(ROOT, file), 'utf8'))
  if (JSON.stringify(actual) !== JSON.stringify(await buildReportSummaryFile())) errors.push(`${file} lags data/report-2026.json — run node scripts/gen-derived-data.mjs`)
}

// ---- llms.txt presence (warning-level) ----
const llms = readFileSync(join(ROOT, 'public/llms.txt'), 'utf8')
for (const p of navPaths) {
  const slug = p === '/' ? '' : p
  if (slug && !llms.includes(`liquidcoolingguide.com${slug}`)) errors.push(`page missing from llms.txt: ${p}`)
}
for (const p of vendorPaths) {
  if (!llms.includes(`liquidcoolingguide.com${p}`)) errors.push(`vendor profile missing from llms.txt: ${p}`)
}

if (errors.length) {
  console.error('✗ IA check failed:\n  ' + errors.join('\n  '))
  process.exit(1)
}
console.log(`✓ IA check passed: ${routes.size} routes (+${vendorPaths.size} vendor profiles), nav and sitemap and llms.txt in sync`)
