#!/usr/bin/env node
/**
 * gen-derived-data.mjs — small files derived from the data layers, written before every build:
 *
 *   data/vendor-profiles-index.json    per profile: slug, company name and a content hash.
 *                                      Committed; read on every page. It answers "is there a
 *                                      profile for this company?" and addresses the record.
 *   public/data/profiles/<slug>.json   the full record, one file per profile. Fetched by the
 *                                      browser only when a profile page is opened (gitignored).
 *   data/counts.json                   company and segment counts of the directory. Committed.
 *   data/report-2026-summary.json      the figures the report page's search listing and
 *                                      questions quote. Committed.
 *
 * Why: a page's search listing and questions are built when its module loads, and every page's
 * module loads with every page. Reading a data layer there puts it in the script every visitor
 * downloads — until 2026-12-09 that was the 1.26 MB profile dataset (profile route loader), the
 * 200 KB directory (home page counts) and the 78 KB report (report page questions).
 *
 * scripts/build.mjs runs this before vite, `pnpm dev` runs it before the dev server, and
 * scripts/check-nav.mjs verifies that the committed files match the data layers.
 */
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const PROFILE_INDEX = join(ROOT, 'data', 'vendor-profiles-index.json')
const COUNTS = join(ROOT, 'data', 'counts.json')
const REPORT_SUMMARY = join(ROOT, 'data', 'report-2026-summary.json')
const PARTS = join(ROOT, 'public', 'data', 'profiles')

const read = (f) => JSON.parse(readFileSync(join(ROOT, 'data', f), 'utf8'))

/** Short hash of one profile's content. The browser fetches `?<hash>`, so an edited profile is never read from an old cache. */
export const profileHash = (profile) => createHash('sha256').update(JSON.stringify(profile)).digest('hex').slice(0, 10)

export function buildProfileIndex(profiles) {
  return {
    _note: 'Derived from data/vendor-profiles.json by scripts/gen-derived-data.mjs (runs in every build) — do not edit by hand. Read by src/lib/vendor-profiles.ts.',
    updated: profiles.updated,
    profiles: profiles.profiles.map(p => ({ slug: p.slug, name: p.name, h: profileHash(p) })),
  }
}

/** A company active in several segments has a row in each table, so count names, not rows. */
export function buildCounts(vendors) {
  return {
    _note: 'Derived from data/vendors.json by scripts/gen-derived-data.mjs (runs in every build) — do not edit by hand. Read by src/lib/home-data.ts and the supply-chain route.',
    companies: new Set(vendors.segments.flatMap(s => s.companies.map(c => c.name))).size,
    segments: vendors.segments.length,
    updated: vendors.updated,
  }
}

/** The report's figures for its page's search listing and questions; the formulas live next to the page's types. */
export async function buildReportSummaryFile() {
  const { buildReportSummary } = await import('../src/lib/report-summary.ts')
  return buildReportSummary(read('report-2026.json'))
}

function writeProfileParts(profiles) {
  mkdirSync(PARTS, { recursive: true })
  const keep = new Set()
  for (const p of profiles.profiles) {
    const file = `${p.slug}.json`
    keep.add(file)
    writeFileSync(join(PARTS, file), JSON.stringify(p) + '\n')
  }
  // A profile removed from the data layer must not keep answering from the last build.
  for (const f of readdirSync(PARTS)) if (!keep.has(f)) rmSync(join(PARTS, f))
  return keep.size
}

const run = process.argv[1] && resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase()
if (run) {
  const profiles = read('vendor-profiles.json')
  writeFileSync(PROFILE_INDEX, JSON.stringify(buildProfileIndex(profiles), null, 2) + '\n')
  writeFileSync(COUNTS, JSON.stringify(buildCounts(read('vendors.json')), null, 2) + '\n')
  writeFileSync(REPORT_SUMMARY, JSON.stringify(await buildReportSummaryFile(), null, 2) + '\n')
  const n = writeProfileParts(profiles)
  console.log(`[gen-derived-data] vendor-profiles-index.json, counts.json, report-2026-summary.json and ${n} files in public/data/profiles/ written`)
}
