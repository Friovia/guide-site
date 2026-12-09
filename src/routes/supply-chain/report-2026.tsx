import { Fragment, type ReactNode } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { pageRoute, withFaq } from '~/lib/page'
import { SITE, datasetJsonLd } from '~/lib/seo'
import { PageToc } from '~/components/PageToc'
import { report, fmt, DEAL_TYPE_LABEL } from '~/lib/report-2026'
import { profileSlugFor } from '~/lib/vendor-profiles'
import data from '~/data/vendors.json'
import summaryJson from '~/data/report-2026-summary.json'
import type { ReportSummary } from '~/lib/report-summary'

type DirectorySegment = { id: string; label: string; note: string; companies: { name: string; hq?: string | null; note: string; source: string }[] }
const segments = data.segments as DirectorySegment[]

const s = report.scale
const g = report.geography
const a = report.age
const o = report.ownership
const d = report.deals

const pctText = (n: number) => `${n}%`
const bucket = (id: string) => o?.buckets.find(b => b.id === id)?.companies ?? 0
const CORE_REGIONS = ['north-america', 'europe', 'greater-china']
const core = g.regions.filter(r => CORE_REGIONS.includes(r.id))
const coreTotal = core.reduce((n, r) => n + r.companies, 0)
const classified = s.companies - g.unknownHq
const coreShare = Math.round((coreTotal / classified) * 1000) / 10
const countryOf = (code: string) => g.top.find(c => c.code === code)?.companies ?? 0
const shareOfCompanies = (n: number) => Math.round((n / classified) * 1000) / 10
const listedShare = o ? Math.round((o.listedOrListedOwned / o.stated) * 1000) / 10 : 0

// Segment pairings among companies that work in more than one segment.
const memberships = new Map<string, Set<string>>()
for (const seg of segments) for (const c of seg.companies) {
  if (!memberships.has(c.name)) memberships.set(c.name, new Set())
  memberships.get(c.name)!.add(seg.id)
}
const pairCount = new Map<string, number>()
for (const set of memberships.values()) {
  if (set.size < 2) continue
  const ids = [...set].sort()
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    const key = `${ids[i]}|${ids[j]}`
    pairCount.set(key, (pairCount.get(key) ?? 0) + 1)
  }
}
// "CDUs" and "OEM/ODM" keep their capitals; "Cold plates" does not when it follows "plus".
const shortLabel = (id: string) => (report.segments.find(x => x.id === id)?.short ?? id).split(' — ')[0]
// The head of a short label ("Cold plates" out of "Cold plates & in-server cooling") for running text.
const coreName = (id: string) => shortLabel(id).split(' (')[0].split(' & ')[0]
const lowerFirst = (label: string) => (/^[A-Z]{2,}/.test(label) ? label : label.charAt(0).toLowerCase() + label.slice(1))
const topPair = [...pairCount.entries()].sort((x, y) => y[1] - x[1])[0]

const bySize = [...report.segments].sort((x, y) => y.companies - x.companies)
const micro = segments.find(x => x.id === 'micro-dc')
const microCount = micro?.companies.length ?? 0
const microShare = Math.round((microCount / s.companies) * 1000) / 10
// Micro DC is thin, not the thinnest: chips, standards bodies and a few nine-company segments
// hold fewer companies, so the page names them rather than calling it the smallest.
const segmentCount = (id: string) => report.segments.find(x => x.id === id)?.companies ?? 0
const thinner = [...report.segments].filter(x => x.companies < microCount).sort((x, y) => x.companies - y.companies)
const tied = report.segments.filter(x => x.companies === microCount && x.id !== 'micro-dc')
const joined = (labels: string[]) => (labels.length <= 1 ? labels[0] : `${labels.slice(0, -1).join(', ')} and ${labels[labels.length - 1]}`)
const thinnerText = [...new Set(thinner.map(x => x.companies))].map(n => {
  const labels = thinner.filter(x => x.companies === n).map(x => lowerFirst(shortLabel(x.id)))
  return `${joined(labels)} (${n}${labels.length > 1 ? ' each' : ''})`
})
const nextUp = [...report.segments].filter(x => x.companies > microCount).sort((x, y) => x.companies - y.companies)[0]
const early = a.decades.filter(x => x.label < '1990s').reduce((n, x) => n + x.companies, 0)
const y2324 = d ? d.byYear.filter(y => y.year <= 2024).reduce((n, y) => n + y.events, 0) : 0
const y2526 = d ? d.byYear.filter(y => y.year >= 2025).reduce((n, y) => n + y.events, 0) : 0
const repeatBuyers = d ? d.acquirers.filter(x => x.events > 1) : []
const closedText = (e: { status: 'completed' | 'pending' | 'unknown'; closed: string | null }) =>
  e.status === 'pending' ? 'pending' : e.status === 'unknown' ? 'not stated' : (e.closed ?? 'not dated')

// The search listing and the questions are built when this module loads — with every page —
// so they read the build-time summary of the report, not the report and the directory.
const summary = summaryJson as unknown as ReportSummary
const faqs = [
  {
    q: 'How many companies are in the data center liquid cooling supply chain?',
    a: `The Liquid Cooling Guide supply chain map lists ${fmt(summary.companies)} distinct companies across ${summary.segments} segments as of its ${summary.sources.vendorsUpdated} snapshot, from chip and cold-plate makers to CDU vendors, integrators and the operators that buy from them. ${fmt(summary.rows)} segment memberships cover those companies because ${fmt(summary.multiSegment)} of them work in more than one segment.`,
  },
  {
    q: 'Which countries have the most liquid cooling companies?',
    a: `Of the ${fmt(summary.classified)} companies in the Liquid Cooling Guide supply chain map with a known headquarters (${summary.sources.vendorsUpdated} snapshot), the United States hosts ${summary.top.US}, mainland China ${summary.top.CN} and Taiwan ${summary.top.TW}. North America, Europe and Greater China together hold ${summary.coreTotal} companies, ${pctText(summary.coreShare)} of the total; ${summary.countries} countries are represented.`,
  },
  {
    q: 'Are liquid cooling companies young startups?',
    a: `Mostly not. Of the ${fmt(summary.withYear)} companies in the Liquid Cooling Guide supply chain map with a stated founding year (${summary.sources.vendorsUpdated} snapshot), the median founding year is ${summary.median}; ${pctText(summary.before2000)} were founded before 2000 and only ${pctText(summary.since2015)} in 2015 or later.`,
  },
  ...(summary.ownership ? [{
    q: 'How many liquid cooling companies are publicly listed?',
    a: `Of the ${fmt(summary.ownership.stated)} companies whose ownership the Liquid Cooling Guide records (${summary.sources.profilesUpdated} snapshot), ${fmt(summary.ownership.buckets.listed)} are listed on an exchange and ${fmt(summary.ownership.buckets['listed-subsidiary'])} are owned by a listed group, ${pctText(summary.ownership.listedShare)} together. ${fmt(summary.ownership.buckets['investor-backed'])} are controlled by investment funds and ${fmt(summary.ownership.buckets.private)} are private and independent.`,
  }] : []),
  ...(summary.deals ? [{
    q: 'Is the liquid cooling supply chain consolidating?',
    a: `The Liquid Cooling Guide deals tracker records ${summary.deals.total} ownership changes involving supply chain companies since 2023, each checked against an official press release or filing. ${summary.deals.y2025_26} fall in 2025 or 2026 against ${summary.deals.y2023_24} in 2023 and 2024, and ${summary.deals.strategic} of the ${summary.deals.withBuyer} with a buyer were made by operating companies rather than investment funds.`,
  }] : []),]

export const Route = createFileRoute('/supply-chain/report-2026')({
  ...pageRoute({
    path: '/supply-chain/report-2026',
    title: `State of the liquid cooling supply chain 2026 — ${fmt(summary.companies)} companies, ${summary.segments} segments`,
    description: `A dated, reproducible count of the data center liquid cooling supply chain: ${fmt(summary.companies)} companies across ${summary.segments} segments, where they are headquartered${summary.ownership ? `, who owns them (${pctText(summary.ownership.listedShare)} listed or owned by listed groups)` : ''} and the ownership changes of 2023-2026, each traced to an official source.`,
    seo: {
      title: 'Liquid cooling supply chain report 2026',
      description: `A dated, reproducible count of the liquid cooling supply chain: ${fmt(summary.companies)} companies in ${summary.segments} segments — where they are headquartered, who owns them and who bought whom.`,
    },
    article: { title: 'State of the liquid cooling supply chain, 2026', description: 'A dated count of who makes data center liquid cooling.', datePublished: '2026-12-02', dateModified: summary.generatedAt },
    faq: faqs,
    // The company list the page offers for download, described as a dataset.
    jsonLd: [datasetJsonLd({
      name: 'Liquid cooling supply chain: companies, 2026',
      description: `The company list behind this report: ${fmt(summary.companies)} companies across ${summary.segments} segments of the data center liquid cooling supply chain, each with its headquarters, segments, profile page and official site. A dated, reproducible count from the site's directory, a snapshot of ${summary.sources.vendorsUpdated}.`,
      datePublished: '2026-12-02',
      dateModified: summary.generatedAt,
      temporalCoverage: `${summary.sources.vendorsUpdated}/${summary.sources.vendorsUpdated}`,
      csvUrl: `${SITE.url}/report-2026-companies.csv`,
      csvName: 'Companies of the liquid cooling supply chain, 2026 (CSV)',
      columns: ['Company', 'HQ (ISO 3166-1 alpha-2)', 'HQ (country)', 'Segment IDs', 'Segments', 'Profile URL', 'Official site', 'Data snapshot'],
    })],
  }),
  component: withFaq(faqs, ReportPage),
})

function Bars({ rows, label, heat }: { rows: { label: string; value: number; text: string }[]; label: string; heat?: boolean }) {
  const max = Math.max(...rows.map(r => r.value), 1)
  return (
    <div className="rp-bars" role="img" aria-label={label}>
      {rows.map(r => (
        <Fragment key={r.label}>
          <span className="rp-label" title={r.label}>{r.label}</span>
          <span className="rp-track"><span className={heat ? 'rp-fill heat' : 'rp-fill'} style={{ width: `${(r.value / max) * 100}%` }} /></span>
          <span className="rp-value">{r.text}</span>
        </Fragment>
      ))}
    </div>
  )
}

function Figure({ n, children }: { n: ReactNode; children: ReactNode }) {
  return (
    <div className="rp-figure">
      <b>{n}</b>
      <span>{children}</span>
    </div>
  )
}

function ReportPage() {
  return (
    <main className="container" style={{ padding: '40px 20px' }}>
      <p className="updated">Data report · directory v{report.sources.vendorsUpdated} · {fmt(s.companies)} companies</p>
      <h1>State of the liquid cooling supply chain, 2026</h1>
      <p>
        A dated count of the companies that build data center liquid cooling, drawn from this site&apos;s{' '}
        <a href="/supply-chain/">supply chain map</a>. Every figure is computed from the public directory and profile
        data, so any number here can be traced back to a listed company. It is a census of one curated directory,
        not a market-sizing study: there are no revenue, market-share or growth estimates on this page.
      </p>

      <div className="card-grid" style={{ gridTemplateColumns: '1fr' }}>
        <div className="card">
          <h3>TL;DR</h3>
          <p>
            {fmt(s.companies)} companies make up the mapped chain, from chip makers to the operators that buy from
            them.
            {o && <> {listedShare >= 60 && listedShare < 75 ? 'Two in three' : 'Most'} of the
            companies that state an ownership ({pctText(listedShare)}) are listed or belong to a listed group.</>}
            {' '}They are mostly established firms: {pctText(a.before2000.share)} of the {fmt(a.withYear)} with a stated
            founding year were founded before 2000. They cluster in
            North America, Europe and Greater China, which together hold {pctText(coreShare)} of the companies with a
            known headquarters.
            {d && <> Consolidation has sped up: of the {d.total} ownership changes tracked since 2023,{' '}
            {y2526} fall in 2025 or 2026, and {d.buyers.strategic} of the {d.buyers.withBuyer} with a buyer were made by
            operating companies.</>}
          </p>
        </div>
      </div>

      <div className="rp-figures">
        <Figure n={fmt(s.companies)}>
          companies across {s.segments} segments · {fmt(s.rows)} memberships · {fmt(s.multiSegment)} companies in more than one segment
        </Figure>
        <Figure n={pctText(coreShare)}>
          of companies with a known headquarters sit in North America, Europe and Greater China ({coreTotal} of {classified})
        </Figure>
        {o && (
          <Figure n={pctText(listedShare)}>
            of the {fmt(o.stated)} companies that state an ownership are listed or owned by a listed group ({o.listedOrListedOwned})
          </Figure>
        )}
        <Figure n={pctText(a.before2000.share)}>
          were founded before 2000 · median founding year {a.median}, of {fmt(a.withYear)} with a stated year
        </Figure>
        {d && (
          <Figure n={fmt(d.total)}>
            ownership changes since 2023 involving a directory company · {d.byStatus.completed} completed, {d.byStatus.pending} pending, each checked against an official release
          </Figure>
        )}
      </div>

      <PageToc />

      <h2>Scope and method</h2>
      <ul>
        <li><b>What is counted.</b> A company enters the directory when an official source — a product page, datasheet or dated release — states its liquid-cooling role, and it is placed in one or more of {s.segments} segments. {fmt(s.profiles)} of the {fmt(s.companies)} companies also carry a profile page with sourced facts.</li>
        <li><b>Companies, not rows.</b> A company that works in several segments has several rows on the map. This report counts the company once and its memberships separately: {fmt(s.rows)} memberships for {fmt(s.companies)} companies.</li>
        <li><b>Headquarters.</b> Country is the ISO code recorded in the directory. For the {g.dualHq} companies with two listed headquarters the first is used in region totals; {g.unknownHq} company publishes no headquarters and is left out of geographic shares.</li>
        <li><b>Ownership and deals.</b> Ownership comes from each profile&apos;s ownership line, which cites a company source; every line was sorted by hand into the groups below (reviewed {o?.reviewedOn ?? 'in progress'}). A deal is listed only when an official press release or filing was opened and quoted (reviewed {d?.reviewedOn ?? 'in progress'}).</li>
        <li><b>Limits.</b> The directory is curated, not exhaustive. It skews toward companies with an English-language web presence and toward suppliers relevant to direct-to-chip cooling, and it records no revenue, headcount or market share.</li>
        <li><b>Reproduce it.</b> <span className="mono">node scripts/report-2026.mjs</span> in the <a href="https://github.com/friovia/guide-site">public repository</a> rebuilds every figure from the directory, the profile data and the reviewed <span className="mono">data/report-2026-curation.json</span>.</li>
      </ul>

      <h2>The shape of the chain</h2>
      <p>
        The chain is widest where it meets the buyer and where the liquid loop itself is built: {shortLabel(bySize[0].id)} ({bySize[0].companies}),
        {' '}{shortLabel(bySize[1].id)} ({bySize[1].companies}) and {lowerFirst(shortLabel(bySize[2].id))} ({bySize[2].companies})
        are the three largest segments. {fmt(s.multiSegment)} companies ({pctText(Math.round((s.multiSegment / s.companies) * 1000) / 10)}) work in more than one segment;
        the most common pairing is {topPair ? `${coreName(topPair[0].split('|')[0])} plus ${lowerFirst(coreName(topPair[0].split('|')[1]))} (${topPair[1]} companies)` : 'none'}.
      </p>
      <figure className="fig">
        <Bars
          label="Companies per segment"
          rows={bySize.map(x => ({ label: shortLabel(x.id), value: x.companies, text: `${x.companies} (${x.withProfile} with a profile)` }))}
        />
        <figcaption className="src">Segment labels as on the supply chain map. The number in brackets is how many of them carry a profile page.</figcaption>
      </figure>

      <h2>Where the companies are</h2>
      <p>
        Headquarters concentrate in three regions. {core[0].label} ({core[0].companies}, {pctText(core[0].share)}),
        {' '}{core[1].label} ({core[1].companies}, {pctText(core[1].share)}) and {core[2].label} ({core[2].companies}, {pctText(core[2].share)})
        together hold {coreTotal} of the {classified} companies with a known headquarters ({pctText(coreShare)}). The
        United States alone accounts for {countryOf('US')} ({pctText(shareOfCompanies(countryOf('US')))}), mainland China
        for {countryOf('CN')} and Taiwan for {countryOf('TW')}. {g.countries} countries are represented in total.
      </p>
      <figure className="fig">
        <Bars
          label="Companies per region"
          rows={g.regions.map(r => ({ label: r.label, value: r.companies, text: `${r.companies} · ${pctText(r.share)}` }))}
        />
        <figcaption className="src">A company with two listed headquarters is counted once, under the first.</figcaption>
      </figure>
      <figure className="fig" style={{ marginInline: 0 }}>
        <table className="rp-table" style={{ maxWidth: "520px" }}>
          <thead>
            <tr><th>Country</th><th className="rp-num">Companies</th><th className="rp-num">Share</th></tr>
          </thead>
          <tbody>
            {g.top.map(c => (
              <tr key={c.code}>
                <td>{c.name}</td>
                <td className="rp-num">{c.companies}</td>
                <td className="rp-num">{pctText(shareOfCompanies(c.companies))}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <figcaption className="src">Ten largest countries by number of headquartered companies; shares are of the {classified} with a known headquarters, and a company with two listed headquarters appears under both.</figcaption>
      </figure>

      <h2>How old the companies are</h2>
      <p>
        {fmt(a.withYear)} of {fmt(a.of)} profile pages state a founding year. The median is {a.median}; {a.before2000.n} companies
        ({pctText(a.before2000.share)}) were founded before 2000 and only {a.since2015.n} ({pctText(a.since2015.share)}) in 2015 or
        later. Liquid cooling is therefore mostly supplied by established firms — {early} of the {a.withYear} predate 1990.
      </p>
      <figure className="fig">
        <Bars
          label="Companies by founding decade"
          rows={a.decades.map(x => ({ label: x.label, value: x.companies, text: String(x.companies) }))}
        />
        <figcaption className="src">Founding decade of the {fmt(a.withYear)} companies with a stated year; the {a.of - a.withYear} without one are not shown.</figcaption>
      </figure>

      {o && (
        <>
          <h2>Who owns them</h2>
          <p>
            Of the {fmt(o.stated)} profiles that state an ownership, {bucket('listed')} companies are listed on an exchange
            and {bucket('listed-subsidiary')} are owned by a listed group — {pctText(listedShare)} together.
            {' '}{bucket('investor-backed')} are controlled by an investment fund, {bucket('private')} are private and
            independent, {bucket('private-group')} belong to a private group, {bucket('venture-backed')} are
            venture-backed, {bucket('association')} are associations or public bodies and {bucket('other')} fall outside these
            groups. {bucket('unknown')} profiles state no ownership and are left as not established.
          </p>
          <figure className="fig" style={{ marginInline: 0 }}>
            <table className="rp-table" style={{ maxWidth: "620px" }}>
              <thead>
                <tr><th>Ownership group</th><th className="rp-num">Companies</th><th className="rp-num">Share</th></tr>
              </thead>
              <tbody>
                {o.buckets.filter(b => b.id !== 'unknown').map(b => (
                  <tr key={b.id}>
                    <td>{b.label}</td>
                    <td className="rp-num">{b.companies}</td>
                    <td className="rp-num">{pctText(b.share ?? 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <figcaption className="src">
              Shares are of the {fmt(o.stated)} profiles with a stated ownership. A further {bucket('unknown')} state none. Ownership lines were reviewed one by one on {o.reviewedOn}.
            </figcaption>
          </figure>
          <details>
            <summary className="rp-sum">Listed companies ({bucket('listed')})</summary>
            <figure className="fig" style={{ marginInline: 0 }}>
              <table className="rp-table">
                <thead>
                  <tr><th>Company</th><th>Listing</th></tr>
                </thead>
                <tbody>
                  {o.rows.filter(r => r.bucket === 'listed').sort((x, y) => x.name.localeCompare(y.name)).map(r => (
                    <tr key={r.slug}>
                      <td><a href={`/supply-chain/${r.slug}/`}>{r.name}</a></td>
                      <td>{r.ownership}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </figure>
          </details>
        </>
      )}

      {d && (
        <>
          <h2>Deals tracker, 2023–2026</h2>
          <p>
            The tracker lists ownership changes since January 2023 in which a company from the directory changed hands,
            merged or was spun off. {d.total} events are recorded: {d.byStatus.completed} had completed and{' '}
            {d.byStatus.pending} were still pending on {d.reviewedOn}
            {d.byStatus.unknown > 0 && <>; for the remaining {d.byStatus.unknown} no closing date is stated</>}. {y2526} fall in 2025 or
            2026 against {y2324} in 2023 and 2024. Most buyers are operating companies: of the {d.buyers.withBuyer} events
            with a buyer, {d.buyers.strategic} were made by operating companies, {d.buyers.financial} by investment
            funds and {d.buyers.mixed} by both.
            {repeatBuyers.length > 0
              ? <> No buyer appears more than {repeatBuyers[0].events === 2 ? 'twice' : `${repeatBuyers[0].events} times`}: {repeatBuyers.map(x => `${x.name} (${x.events})`).join(' and ')}; every other buyer accounts for one event.</>
              : ' Each buyer accounts for one event.'}
          </p>
          <figure className="fig">
            <Bars
              label="Ownership changes per year"
              heat
              rows={d.byYear.map(y => ({ label: String(y.year), value: y.events, text: `${y.events} events` }))}
            />
            <figcaption className="src">
              A completed deal sits in the year it closed; a pending deal or one with no stated closing date sits in the year it was announced.
              Each row of the table was checked against the linked official release on {d.reviewedOn}.
            </figcaption>
          </figure>
          <figure className="fig" style={{ marginInline: 0 }}>
            <div className="rp-scroll rp-wide">
              <table className="rp-table">
                <thead>
                  <tr><th>Company</th><th>Counterparty</th><th>Type</th><th>Announced</th><th>Closed</th><th></th></tr>
                </thead>
                <tbody>
                  {d.events.map(e => (
                    <tr key={e.id}>
                      <td><a href={`/supply-chain/${e.slug}/`}>{e.target}</a></td>
                      <td>{e.acquirer ?? '—'}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{DEAL_TYPE_LABEL[e.type]}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{e.announced}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{closedText(e)}</td>
                      <td style={{ whiteSpace: 'nowrap' }}><a className="src" href={e.source}>release ↗</a></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <figcaption className="src">
              The company links to its profile; the counterparty is the acquirer or investor, and a spin-off names the former parent. Dates are as stated in the linked release.<span className="rp-scroll-hint"> On a narrow screen, scroll the table sideways.</span>
            </figcaption>
          </figure>
        </>
      )}

      <h2>The thin end</h2>
      <p>
        Micro data centers are one of the thin segments of the chain: {microCount} companies ({pctText(microShare)} of all
        companies), against {segmentCount('cdus')} in CDUs and {segmentCount('cold-plates')} in cold plates. They are{' '}
        {(micro?.companies ?? []).map((c, i, arr) => {
          const slug = profileSlugFor(c.name)
          const name = slug ? <a key={c.name} href={`/supply-chain/${slug}/`}>{c.name}</a> : <span key={c.name}>{c.name}</span>
          return i === arr.length - 1 && arr.length > 1 ? <Fragment key={`${c.name}-and`}> and {name}</Fragment> : <Fragment key={`${c.name}-sep`}>{i > 0 ? ', ' : ''}{name}</Fragment>
        })}.
      </p>
      {thinner.length > 0 && (
        <p>
          It is not the smallest: {thinner.length} segment{thinner.length === 1 ? ' is' : 's are'} thinner — {thinnerText.join('; ')} —
          {tied.length > 0 && <> and {joined(tied.map(x => lowerFirst(shortLabel(x.id))))} {tied.length === 1 ? 'is' : 'are'} the same size ({microCount})</>}
          {nextUp && <>. The next segment up, {lowerFirst(shortLabel(nextUp.id))}, has {nextUp.companies}</>}.
        </p>
      )}
      <p>
        A small supplier base is not the same thing as a product gap, and this report measures neither. What the
        directory does show is where the suppliers are. For what the smallest systems offer in cooling capacity, see
        the <a href="/cabinet-comparison/">cabinet comparison</a>.
      </p>

      <h2>Download, citation and corrections</h2>
      <p>
        The full company list — name, headquarters, segments and official site, without internal notes — is available
        as <a href="/report-2026-companies.csv">CSV ({fmt(s.companies)} rows)</a> under the site&apos;s CC BY-SA 4.0 content license.
      </p>
      <div className="formula rp-cite">
        Liquid Cooling Guide ({report.generatedAt.slice(0, 4)}). State of the liquid cooling supply chain, 2026.<br />
        https://liquidcoolingguide.com/supply-chain/report-2026 — directory snapshot {report.sources.vendorsUpdated}.<br />
        CC BY-SA 4.0 · published by Friovia.
      </div>
      <p>
        Wrong or missing? Email <a href="mailto:vendors@liquidcoolingguide.com">vendors@liquidcoolingguide.com</a> with a
        source; every data-layer change is recorded in the <a href="/changelog/">changelog</a>. The guide is published by
        Friovia, a liquid-cooling cabinet maker that is itself one of the {fmt(s.companies)} listed companies. Listing is
        free and there is no paid placement.
      </p>

      <h2>Related</h2>
      <p>
        <a href="/supply-chain/">Supply chain map</a>{' · '}<a href="/cabinet-comparison/">Cabinet comparison</a>{' · '}<a href="/state-of-liquid-cooling-2026/">State of liquid cooling 2026</a>{' · '}<a href="/changelog/">Changelog</a>
      </p>

      <h2>Sources &amp; policy</h2>
      <p className="src">
        Counts computed {report.generatedAt} from directory layer v{report.sources.vendorsUpdated} and profile layer v{report.sources.profilesUpdated}
        {o ? `; ownership groups reviewed ${o.reviewedOn}` : ''}{d ? `; deals reviewed ${d.reviewedOn}` : ''}.
        No revenue, market-size or share claims — out of this site&apos;s facts-policy scope. Corrections via the{' '}
        <a href="/changelog/">changelog</a>.
      </p>
    </main>
  )
}
