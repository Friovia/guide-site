// The numbers the report page's search listing and its questions quote, computed once at build
// time into data/report-2026-summary.json (scripts/gen-derived-data.mjs).
//
// That part of the page is built when its module loads — with every page — and reading the
// full report (78 KB) and the company directory (173 KB) there put both into the script every
// page loaded. The page reads the summary instead; the formulas live here so that the build
// script and the page cannot disagree about them. Pure: no imports at run time.
import type { Report } from './report-2026'

export interface ReportSummary {
  generatedAt: string
  sources: { vendorsUpdated: string; profilesUpdated: string }
  companies: number
  segments: number
  /** Segment memberships and the companies that hold more than one. */
  rows: number
  multiSegment: number
  /** Companies whose headquarters country is known. */
  classified: number
  countries: number
  /** Companies per ISO 3166-1 alpha-2 country code, for the countries the report lists. */
  top: Record<string, number>
  coreTotal: number
  /** Share of the classified companies held by North America, Europe and Greater China, in percent. */
  coreShare: number
  withYear: number
  median: number | null
  before2000: number
  since2015: number
  ownership: {
    stated: number
    listedShare: number
    /** Companies per ownership bucket id. */
    buckets: Record<string, number>
  } | null
  deals: {
    total: number
    strategic: number
    withBuyer: number
    y2023_24: number
    y2025_26: number
  } | null
}

const CORE_REGIONS = ['north-america', 'europe', 'greater-china']

export function buildReportSummary(report: Report): ReportSummary {
  const s = report.scale
  const g = report.geography
  const a = report.age
  const o = report.ownership
  const d = report.deals

  const coreTotal = g.regions.filter(r => CORE_REGIONS.includes(r.id)).reduce((n, r) => n + r.companies, 0)
  const classified = s.companies - g.unknownHq

  return {
    generatedAt: report.generatedAt,
    sources: report.sources,
    companies: s.companies,
    segments: s.segments,
    rows: s.rows,
    multiSegment: s.multiSegment,
    classified,
    countries: g.countries,
    top: Object.fromEntries(g.top.map(c => [c.code, c.companies])),
    coreTotal,
    coreShare: Math.round((coreTotal / classified) * 1000) / 10,
    withYear: a.withYear,
    median: a.median,
    before2000: a.before2000.share,
    since2015: a.since2015.share,
    ownership: o && {
      stated: o.stated,
      listedShare: Math.round((o.listedOrListedOwned / o.stated) * 1000) / 10,
      buckets: Object.fromEntries(o.buckets.map(b => [b.id, b.companies])),
    },
    deals: d && {
      total: d.total,
      strategic: d.buyers.strategic,
      withBuyer: d.buyers.withBuyer,
      y2023_24: d.byYear.filter(y => y.year <= 2024).reduce((n, y) => n + y.events, 0),
      y2025_26: d.byYear.filter(y => y.year >= 2025).reduce((n, y) => n + y.events, 0),
    },
  }
}
