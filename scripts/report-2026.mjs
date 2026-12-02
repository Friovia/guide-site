#!/usr/bin/env node
// report-2026.mjs — builds data/report-2026.json, the dated snapshot behind
// /supply-chain/report-2026 ("State of the liquid cooling supply chain").
//
// Inputs (all in-repo, no network, no paid data):
//   data/vendors.json              directory: segments x companies (segment membership, HQ)
//   data/vendor-profiles.json      profiles: founded, ownership, sourced facts
//   data/report-2026-curation.json hand-reviewed ownership buckets and verified deals
//
// Everything on the report page is derived here, so the page can be regenerated
// and every number traced back to a data-layer row. The ownership and deals
// sections are withheld until the review dates in the curation file are set.
//
//   node scripts/report-2026.mjs                     write data/report-2026.json
//   node scripts/report-2026.mjs --list-ownership    print every profile with its bucket (review pass)
//   node scripts/report-2026.mjs --list-deals        print deal candidates found by the rules (review pass)
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = rel => JSON.parse(readFileSync(join(ROOT, rel), 'utf8'))
const arg = process.argv.slice(2)
const today = new Date().toISOString().slice(0, 10)
const pct = (n, d) => (d > 0 ? Math.round((n / d) * 1000) / 10 : 0)

const vendors = read('data/vendors.json')
const profilesFile = read('data/vendor-profiles.json')
const profiles = profilesFile.profiles
const curation = read('data/report-2026-curation.json')

// ---------- geography ----------
// One region per ISO 3166-1 alpha-2 code. The script fails on a code it does not
// know, so a new country forces a deliberate region decision instead of a silent "other".
const REGIONS = [
  ['north-america', 'North America', ['US', 'CA']],
  ['europe', 'Europe', ['AT', 'BE', 'BG', 'CH', 'CZ', 'DE', 'DK', 'EE', 'ES', 'FI', 'FR', 'GB', 'GR', 'HR', 'HU', 'IE', 'IS', 'IT', 'LI', 'LT', 'LU', 'LV', 'MC', 'NL', 'NO', 'PL', 'PT', 'RO', 'RS', 'SE', 'SI', 'SK', 'SM', 'TR', 'UA']],
  ['greater-china', 'Greater China', ['CN', 'HK', 'MO', 'TW']],
  ['east-asia', 'Japan & Korea', ['JP', 'KR', 'MN']],
  ['south-se-asia', 'South & Southeast Asia', ['BD', 'BN', 'ID', 'IN', 'KH', 'LK', 'MM', 'MY', 'PH', 'PK', 'SG', 'TH', 'VN']],
  ['middle-east', 'Middle East', ['AE', 'BH', 'IL', 'JO', 'KW', 'OM', 'QA', 'SA', 'YE']],
  ['africa', 'Africa (incl. Egypt)', ['DZ', 'EG', 'ET', 'GH', 'KE', 'MA', 'NG', 'TN', 'ZA', 'ZW']],
  ['latin-america', 'Latin America', ['AR', 'BR', 'CL', 'CO', 'CR', 'EC', 'MX', 'PE', 'UY', 'VE']],
  ['oceania', 'Oceania', ['AU', 'NZ']],
]
const regionOfCode = new Map(REGIONS.flatMap(([id, , codes]) => codes.map(c => [c, id])))
const regionLabel = Object.fromEntries(REGIONS.map(([id, label]) => [id, label]))
const regionOrder = REGIONS.map(([id]) => id)

const codesOf = hq => (hq ?? '').split('/').filter(Boolean)
let names
try { names = new Intl.DisplayNames(['en'], { type: 'region' }) } catch { names = null }
const nameOf = code => (names ? names.of(code) : code)

// ---------- companies ----------
// A company with rows in several segments is one company with several memberships.
const byName = new Map()
for (const s of vendors.segments) {
  for (const c of s.companies) {
    if (!byName.has(c.name)) byName.set(c.name, { name: c.name, hq: c.hq ?? null, segments: [] })
    byName.get(c.name).segments.push(s.id)
  }
}
const companies = [...byName.values()]
const rows = vendors.segments.reduce((n, s) => n + s.companies.length, 0)
const multiSegment = companies.filter(c => c.segments.length > 1).length
const profileByName = new Map(profiles.map(p => [p.name, p]))

// ---------- segments ----------
const segmentStats = vendors.segments.map(s => ({
  id: s.id,
  label: s.label,
  short: s.short ?? s.label,
  companies: s.companies.length,
  withProfile: s.companies.filter(c => profileByName.has(c.name)).length,
}))

// ---------- geography ----------
// Region counts assign a company to its first listed HQ; dual-HQ companies are counted once.
const countryCount = new Map()
for (const c of companies) {
  for (const code of codesOf(c.hq)) countryCount.set(code, (countryCount.get(code) ?? 0) + 1)
}
const unknownHq = companies.filter(c => codesOf(c.hq).length === 0).length
const regionCount = new Map(regionOrder.map(id => [id, 0]))
for (const c of companies) {
  const first = codesOf(c.hq)[0]
  if (!first) continue
  if (!regionOfCode.has(first)) throw new Error(`No region for HQ code "${first}" (${c.name}) — add it to REGIONS`)
  regionCount.set(regionOfCode.get(first), regionCount.get(regionOfCode.get(first)) + 1)
}
const classified = companies.length - unknownHq
const geography = {
  countries: countryCount.size,
  dualHq: companies.filter(c => codesOf(c.hq).length > 1).length,
  unknownHq,
  top: [...countryCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([code, n]) => ({ code, name: nameOf(code), companies: n })),
  regions: regionOrder.map(id => ({ id, label: regionLabel[id], companies: regionCount.get(id), share: pct(regionCount.get(id), classified) })),
}

// ---------- age ----------
const yearOf = v => {
  const m = String(v ?? '').match(/\b(1[89]\d{2}|20\d{2})\b/)
  return m ? Number(m[1]) : null
}
const years = profiles.map(p => yearOf(p.founded)).filter(y => y !== null && y <= new Date().getFullYear())
const sorted = [...years].sort((a, b) => a - b)
const median = sorted.length ? (sorted.length % 2 ? sorted[(sorted.length - 1) / 2] : Math.round((sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2)) : null
const decade = y => `${Math.floor(y / 10) * 10}s`
const decadeCount = new Map()
for (const y of years) decadeCount.set(decade(y), (decadeCount.get(decade(y)) ?? 0) + 1)
const before2000 = years.filter(y => y < 2000).length
const since2015 = years.filter(y => y >= 2015).length
const age = {
  withYear: years.length,
  of: profiles.length,
  median,
  before2000: { n: before2000, share: pct(before2000, years.length) },
  since2015: { n: since2015, share: pct(since2015, years.length) },
  decades: [...decadeCount.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([label, n]) => ({ label, companies: n })),
}

// ---------- ownership (hand-reviewed buckets; rules only as a fallback) ----------
const BUCKETS = {
  'listed': 'Listed on an exchange',
  'listed-subsidiary': 'Owned by a listed group',
  'investor-backed': 'Controlled by an investment fund',
  'private': 'Private, independent',
  'private-group': 'Owned by a private group',
  'venture-backed': 'Venture-backed',
  'association': 'Association or public body',
  'other': 'Other (see profile)',
  'unknown': 'Not established',
}
const ruleBucket = text => {
  const t = String(text ?? '').trim()
  if (!t || t === 'NOT_FOUND') return 'unknown'
  if (/\blisted\b/i.test(t) && !/subsidiary of|business of|part of|arm;/i.test(t)) return 'listed'
  if (/KKR|Blackstone|EQT|Stonepeak|DigitalBridge|Permira|Carlyle|I Squared|portfolio company|PE investors|private equity/i.test(t)) return 'investor-backed'
  if (/subsidiary of|owned by|part of|business of/i.test(t)) return 'private-group'
  return 'private'
}
const reviewed = new Map()
for (const [bucket, slugs] of Object.entries(curation.ownershipBuckets ?? {})) {
  if (!(bucket in BUCKETS)) throw new Error(`Unknown ownership bucket "${bucket}"`)
  for (const slug of slugs) {
    if (reviewed.has(slug)) throw new Error(`"${slug}" is listed under two ownership buckets`)
    reviewed.set(slug, bucket)
  }
}
const known = new Set(profiles.map(p => p.slug))
for (const slug of reviewed.keys()) if (!known.has(slug)) throw new Error(`ownershipBuckets names a slug that does not exist: ${slug}`)

const stated = p => { const t = String(p.ownership ?? '').trim(); return t !== '' && t !== 'NOT_FOUND' }
const bucketOf = p => reviewed.get(p.slug) ?? ruleBucket(p.ownership)
if (curation.ownershipReviewedOn) {
  const missing = profiles.filter(p => stated(p) && !reviewed.has(p.slug)).map(p => p.slug)
  if (missing.length) throw new Error(`ownershipReviewedOn is set but ${missing.length} stated profiles have no reviewed bucket: ${missing.join(', ')}`)
}
const withOwnership = profiles.filter(stated)
const bucketCount = new Map(Object.keys(BUCKETS).map(id => [id, 0]))
for (const p of profiles) bucketCount.set(bucketOf(p), bucketCount.get(bucketOf(p)) + 1)
const ownership = {
  stated: withOwnership.length,
  of: profiles.length,
  // Shares are of the profiles that state an ownership; the "unknown" bucket is reported as a count only.
  buckets: Object.entries(BUCKETS).map(([id, label]) => ({ id, label, companies: bucketCount.get(id), share: id === 'unknown' ? null : pct(bucketCount.get(id), withOwnership.length) })),
  rows: profiles.map(p => ({ slug: p.slug, name: p.name, bucket: bucketOf(p), ownership: stated(p) ? p.ownership : null })),
}
const listedOrListedOwned = ['listed', 'listed-subsidiary'].reduce((n, id) => n + bucketCount.get(id), 0)

// ---------- deals (candidates by rule; published only when verified in curation) ----------
const DEAL_YEAR = /\b202[3-6]\b/
const DEAL_WORDS = /acquir|acquisition|takeover|merg|bought|sold to|sale to|majority stake|controlling stake|minority stake|strategic investment|spun off|spin-off|spin off|divest|carve-out|combine|combination|purchas|agreed to buy|agreed to acquire|transfer of|renamed|rebrand/i
const dealCandidates = profiles.flatMap(p => {
  const hits = []
  for (const f of p.facts ?? []) {
    if (DEAL_YEAR.test(String(f.year)) && DEAL_WORDS.test(f.text)) hits.push({ via: 'fact', year: String(f.year), text: f.text, source: f.source })
  }
  const own = p.ownership ?? ''
  if (DEAL_YEAR.test(own) && DEAL_WORDS.test(own)) hits.push({ via: 'ownership', year: null, text: own, source: null })
  return hits.length ? { slug: p.slug, name: p.name, hits } : null
}).filter(Boolean)

const DEAL_TYPES = ['acquisition', 'majority-stake', 'minority-stake', 'merger', 'spin-off', 'takeover-offer']
const BUYERS = ['strategic', 'financial', 'mixed']
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/
const deals = (curation.deals ?? []).map(source => {
  const p = profiles.find(x => x.slug === source.slug)
  if (!p) throw new Error(`deal slug does not exist: ${source.slug}`)
  if (!DEAL_TYPES.includes(source.type)) throw new Error(`deal type "${source.type}" is not one of ${DEAL_TYPES.join(', ')}`)
  if (!['completed', 'pending', 'unknown'].includes(source.status)) throw new Error(`deal status must be completed, pending or unknown: ${source.slug}`)
  if (!source.source || !/^https?:\/\//.test(source.source)) throw new Error(`deal without a source URL: ${source.slug}`)
  if (!source.verifiedOn) throw new Error(`deal without verifiedOn: ${source.slug}`)
  if (!source.announced || !ISO_DAY.test(source.announced)) throw new Error(`deal needs an announced date (YYYY-MM-DD): ${source.slug}`)
  if (source.closed !== null && !ISO_DAY.test(source.closed)) throw new Error(`deal closed must be YYYY-MM-DD or null: ${source.slug}`)
  if (source.type !== 'spin-off' && !source.acquirer) throw new Error(`deal without an acquirer: ${source.slug}`)
  if (source.buyer !== null && !BUYERS.includes(source.buyer)) throw new Error(`deal buyer must be strategic, financial, mixed or null: ${source.slug}`)
  // Tracker year: when the deal closed; for deals not yet closed, when it was announced.
  const year = Number(((source.status === 'completed' ? source.closed : null) ?? source.announced).slice(0, 4))
  if (year < 2023 || year > 2026) throw new Error(`deal falls outside 2023-2026: ${source.slug}`)
  return { ...source, year, name: p.name, segments: p.segments }
})
const dealSlugs = new Set(deals.map(d => d.slug))
if (dealSlugs.size !== deals.length) throw new Error('two deals for the same slug')
const unverifiedCandidates = dealCandidates.filter(c => !dealSlugs.has(c.slug))
const countBy = (list, keyOf) => [...list.reduce((m, x) => m.set(keyOf(x), (m.get(keyOf(x)) ?? 0) + 1), new Map()).entries()]
const withBuyer = deals.filter(d => d.buyer !== null)
const dealsSummary = {
  total: deals.length,
  byStatus: { completed: deals.filter(d => d.status === 'completed').length, pending: deals.filter(d => d.status === 'pending').length, unknown: deals.filter(d => d.status === 'unknown').length },
  byYear: [2023, 2024, 2025, 2026].map(year => ({ year, events: deals.filter(d => d.year === year).length })),
  buyers: { withBuyer: withBuyer.length, strategic: withBuyer.filter(d => d.buyer === 'strategic').length, financial: withBuyer.filter(d => d.buyer === 'financial').length, mixed: withBuyer.filter(d => d.buyer === 'mixed').length },
  // A fund that led two deals under different names is grouped by acquirerGroup.
  acquirers: countBy(withBuyer, d => d.acquirerGroup ?? d.acquirer).map(([name, events]) => ({ name, events })).sort((a, b) => b.events - a.events || a.name.localeCompare(b.name)),
}

const snapshot = {
  generatedAt: today,
  sources: { vendorsUpdated: vendors.updated, profilesUpdated: profilesFile.updated },
  scale: { rows, companies: companies.length, segments: vendors.segments.length, multiSegment, profiles: profiles.length },
  segments: segmentStats,
  geography,
  age,
  ownership: curation.ownershipReviewedOn ? { ...ownership, listedOrListedOwned, reviewedOn: curation.ownershipReviewedOn } : null,
  deals: curation.dealsReviewedOn
    ? {
        reviewedOn: curation.dealsReviewedOn,
        ...dealsSummary,
        events: [...deals].sort((a, b) => a.announced.localeCompare(b.announced) || a.name.localeCompare(b.name)),
      }
    : null,
}

if (arg.includes('--list-ownership')) {
  for (const p of [...profiles].sort((a, b) => bucketOf(a).localeCompare(bucketOf(b)) || a.name.localeCompare(b.name))) {
    const mark = reviewed.has(p.slug) ? ' ' : (stated(p) ? '!' : '?')
    console.log(`${mark}[${bucketOf(p)}]\t${p.slug}\t${String(p.ownership ?? '').slice(0, 150)}`)
  }
  console.log(`\n${profiles.length} profiles · ${withOwnership.length} with a stated ownership · ${reviewed.size} reviewed · "!" = stated but unreviewed`)
  process.exit(0)
}
if (arg.includes('--list-deals')) {
  for (const c of dealCandidates) {
    console.log(`\n${c.slug}\t${c.name}${dealSlugs.has(c.slug) ? '\t[CURATED]' : ''}`)
    for (const h of c.hits) console.log(`  (${h.via} ${h.year ?? ''}) ${h.text.slice(0, 200)}\n     ${h.source ?? ''}`)
  }
  console.log(`\n${dealCandidates.length} candidates · ${unverifiedCandidates.length} not in curation`)
  process.exit(0)
}

// ---------- downloadable company list (CC BY-SA 4.0, no internal notes) ----------
const segmentLabel = Object.fromEntries(vendors.segments.map(s => [s.id, s.label]))
const siteOf = new Map()
for (const s of vendors.segments) for (const c of s.companies) if (!siteOf.has(c.name)) siteOf.set(c.name, c.source)
const slugOf = new Map(profiles.map(p => [p.name, p.slug]))
const csvCell = v => { const s = String(v ?? ''); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s }
const csv = [
  ['Company', 'HQ (ISO 3166-1 alpha-2)', 'HQ (country)', 'Segment IDs', 'Segments', 'Profile URL', 'Official site', 'Data snapshot'],
  ...[...companies].sort((a, b) => a.name.localeCompare(b.name)).map(c => [
    c.name,
    codesOf(c.hq).join('/'),
    codesOf(c.hq).map(nameOf).join(' / '),
    c.segments.join(';'),
    c.segments.map(id => segmentLabel[id] ?? id).join(';'),
    slugOf.has(c.name) ? `https://liquidcoolingguide.com/supply-chain/${slugOf.get(c.name)}` : '',
    siteOf.get(c.name) ?? '',
    vendors.updated,
  ]),
].map(r => r.map(csvCell).join(',')).join('\n')
writeFileSync(join(ROOT, 'public', 'report-2026-companies.csv'), csv + '\n')

writeFileSync(join(ROOT, 'data', 'report-2026.json'), JSON.stringify(snapshot, null, 1) + '\n')
console.log(`report-2026.json written · ${companies.length} companies / ${vendors.segments.length} segments / ${profiles.length} profiles`)
console.log(`report-2026-companies.csv written · ${companies.length} rows`)
console.log(`ownership: ${snapshot.ownership ? 'published' : 'withheld (not reviewed)'} · deals: ${snapshot.deals ? snapshot.deals.events.length + ' published' : 'withheld (not reviewed), ' + unverifiedCandidates.length + ' unverified candidates'}`)
if (snapshot.deals) {
  const { byYear, byStatus, buyers, acquirers } = snapshot.deals
  console.log(`deals by year: ${byYear.map(y => y.year + '=' + y.events).join(' ')} · ${byStatus.completed} completed, ${byStatus.pending} pending, ${byStatus.unknown} no stated closing`)
  console.log(`buyers: ${buyers.strategic} strategic, ${buyers.financial} financial, ${buyers.mixed} mixed of ${buyers.withBuyer} · repeat buyers: ${acquirers.filter(a => a.events > 1).map(a => a.name + ' (' + a.events + ')').join(', ') || 'none'}`)
}
