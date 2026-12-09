import { createFileRoute } from '@tanstack/react-router'
import { pageRoute, withFaq } from '~/lib/page'
import { SITE } from '~/lib/seo'
import { PageToc } from '~/components/PageToc'
import { AboutIndex } from '~/components/AboutIndex'

const faqs = [
  {
    q: 'Does the Liquid Cooling Guide use AI to write its pages?',
    a: 'Yes, for research and first drafts. An AI agent assembles a page or a data table from the sources, and the draft is reviewed against those sources before it is published. The industry radar is collected by a script as well; its dated items are not read by an editor before they appear.',
  },
  {
    q: 'What sources does the Liquid Cooling Guide accept?',
    a: 'Manufacturer pages, datasheets and manuals for product figures; the texts of standards for interfaces and classes; official company announcements and regulatory filings for ownership; trade press for context and dates. Forum posts, ranking sites and summaries that give a figure without a source are not used.',
  },
  {
    q: 'What happens when a specification is not published?',
    a: 'The page marks the gap. A missing number stays missing: the guide does not estimate a manufacturer’s specification. An estimate appears only when the page shows the calculation behind it, as the calculators do with the visitor’s own inputs.',
  },
  {
    q: 'How is a company added to the supply chain map?',
    a: `Only on public evidence: an official page that names the product and its liquid-cooling role. A submission from a company is checked the same way as research done by the guide, and listings are free. The address to write to is on the contact page.`,
  },
]

export const Route = createFileRoute('/methodology')({
  ...pageRoute({
    path: '/methodology',
    title: 'How this guide is made',
    description: 'The facts policy behind the Liquid Cooling Guide: which sources count, what happens when a figure cannot be found, how AI is used, and how pages stay current.',
    seo: { type: 'website' },
    webPage: { datePublished: '2026-12-09' },
    faq: faqs,
  }),
  component: withFaq(faqs, MethodologyPage),
})

function MethodologyPage() {
  return (
    <main className="container" style={{ padding: '40px 20px' }}>
      <p className="updated">Methodology · sources, verification, freshness</p>
      <h1>How this guide is made</h1>

      <p style={{ maxWidth: '680px' }}>
        A reader who doubts a number on this site should be able to follow a link and see where it
        came from. These are the rules used to get there, and where they stop short.
      </p>

      <PageToc />

      <h2>Which sources count</h2>
      <figure className="fig">
        <table>
          <thead>
            <tr><th>Source</th><th>Used for</th></tr>
          </thead>
          <tbody>
            <tr><td>Manufacturer pages, datasheets, manuals</td><td>Product figures: capacity, flow, pressure, dimensions, operating ranges</td></tr>
            <tr><td>Standards (OCP, ASHRAE, IEC, national bodies)</td><td>Interfaces, coolant classes, test conditions</td></tr>
            <tr><td>Official announcements and regulatory filings</td><td>Ownership, acquisitions, founding dates, stock listings</td></tr>
            <tr><td>Trade press</td><td>Context and dates; not the source for a figure the manufacturer publishes</td></tr>
          </tbody>
        </table>
        <figcaption>Source hierarchy. A lower row never overrides a higher one.</figcaption>
      </figure>
      <p style={{ maxWidth: '680px' }}>
        Not used as a source: forum posts, vendor ranking sites, AI-written summaries, and any
        page that states a figure without saying where it came from.
      </p>

      <h2>When a figure cannot be found</h2>
      <p style={{ maxWidth: '680px' }}>
        A missing number stays missing. Where a manufacturer does not publish a specification, the
        page marks the gap instead of estimating it — prices across a whole product class, for
        example. An estimate is allowed only when the page shows the calculation that produced it.
      </p>

      <h2>How drafts are made and checked</h2>
      <p style={{ maxWidth: '680px' }}>
        Research and first drafts use AI assistance: an AI agent assembles a page or a data table
        from the sources, and the draft is reviewed against those sources before it is published.
        Ownership changes and product claims are traced to the company’s own announcement, not to
        a second-hand report.
      </p>
      <p style={{ maxWidth: '680px' }}>
        The guide does not claim that every page has been reviewed by a professional engineer.
        Where a decision needs one, the page says so.
      </p>

      <h2>The supply chain map</h2>
      <p style={{ maxWidth: '680px' }}>
        Companies appear in the <a href="/supply-chain/">supply chain map</a> only on public
        evidence: an official page that names the product and its liquid-cooling role. A
        submission from a company is checked the same way as research done by the guide. When
        something in it does not line up — a founding year, an owner, a stated size — the
        company’s registered details are checked too. The figures in the{' '}
        <a href="/supply-chain/report-2026/">2026 report</a> are computed from the directory by a
        script, and the company list behind them can be downloaded as a CSV file.
      </p>

      <h2>The calculators</h2>
      <p style={{ maxWidth: '680px' }}>
        Each <a href="/engineering/">calculator</a> is a first-order model with its assumptions on
        the page. The <a href="/playground/configurator/">rack configurator</a> runs an open-source
        physics kernel; a run that leaves the range of the kernel’s sourced data is reported as
        not judgeable instead of being extrapolated. The kernel’s results are checked against
        fixed reference cases on every change to its code.
      </p>

      <h2>The industry radar</h2>
      <p style={{ maxWidth: '680px' }}>
        The dated items on the <a href="/news/">industry radar</a> are collected by a script, once
        a day, from publishers’ feeds. They are not read by an editor before they appear. Each
        item links to the original article, and its cover image is loaded from the publisher’s own
        server. The milestone timeline on the same page is maintained by {SITE.team}, and every
        milestone links to its source.
      </p>

      <h2>Keeping pages current</h2>
      <p style={{ maxWidth: '680px' }}>
        Each page carries a last-modified date taken from the site’s{' '}
        <a href="https://github.com/Friovia/guide-site" rel="noopener">public version history</a>,
        so a reader can see when a text last changed and what the change was. Data updates are
        listed on the <a href="/changelog/">changelog</a>, and the data version appears in the
        footer of every page.
      </p>

      <h2>The rest of this section</h2>
      <AboutIndex current="/methodology" />
    </main>
  )
}
