import { createFileRoute } from '@tanstack/react-router'
import { pageRoute, withFaq } from '~/lib/page'
import data from '~/data/products.json'
import { PageToc } from '~/components/PageToc'

// Questions for structured data. The gap answer is the data layer's own statement, not a copy.
const faqs = [
  {
    q: 'What does the cabinet comparison list?',
    a: 'Every rack-level cooling product we could verify for micro data center use (about 120 kW and below), plus the closest liquid-to-air product above that class. Each row gives the form, the cooling type, the power class, whether the product gets by without facility water, and a note; the vendor name links to the manufacturer page.',
  },
  {
    q: 'Does the comparison include prices?',
    a: 'No. No vendor in this segment publishes prices, so treat any number a vendor gives you as an opening position and budget through an RFQ. The guide\u2019s page on what drives the cost explains the cost stack and how to make two quotes comparable.',
  },
  {
    q: 'Is there a 20-50 kW cabinet that plugs in?',
    a: data.gap_statement.replace(/Around it:$/, '') + 'The comparison page lists what does exist around the band.',
  },
  {
    q: 'How are products chosen for the table?',
    a: 'From manufacturer pages, datasheets and trade press only. Rows were first compiled in September 2026; power classes and the gap statement were re-checked against the linked manufacturer pages in December 2026. Certification status has to be confirmed per market with each vendor.',
  },
]

export const Route = createFileRoute('/cabinet-comparison')({
  ...pageRoute({
    path: '/cabinet-comparison',
    title: 'Small-scale cooling cabinet comparison',
    description: 'Verified comparison of rack-level cooling products for micro data centers — Schneider, Vertiv, STULZ×CoolIT, Rittal, Asetek, nVent: power class, cooling type, facility requirements, per-row sources.',
    seo: { title: 'Small-scale cooling cabinets compared', description: 'Verified comparison of rack-level cooling products for micro data centers — power class, cooling type, facility requirements, with a source on every row.' },
    article: { title: 'Small-scale cooling cabinet comparison', description: 'Every verifiable rack-level cooling product for micro data centers, with sources.' },
    faq: faqs,
  }),
  component: withFaq(faqs, CabinetComparisonPage),
})

function CabinetComparisonPage() {
  return (
    <main className="container" style={{ padding:"40px 20px" }}>
      <p className="updated">Data layer updated {data.updated} · every row links to its source</p>
      <h1>Small-scale cooling cabinet comparison</h1>
      <p style={{ maxWidth:"700px" }}>
        Every rack-level cooling product we could verify for micro data center use (about 120 kW and
        below), plus the closest liquid-to-air product above that class. This segment does not publish
        prices — treat any number a vendor gives you as an opening position.
      </p>

      <figure className="fig" style={{ marginInline:"0" }}>
        <div style={{ overflowX:"auto" }}>
          <table>
            <tbody>
              <tr>
                <th>Product</th><th>Form</th><th>Cooling</th><th>Power class</th><th>Facility-free?</th><th>Note</th>
              </tr>
              {data.products.map(p => (
                <tr key={p.vendor + p.product}>
                  <td><a href={p.source} rel="noopener">{p.vendor}<br /><em style={{ fontSize:"12.5px" }}>{p.product}</em></a></td>
                  <td>{p.form}</td>
                  <td>{p.cooling}</td>
                  <td>{p.power_class}</td>
                  <td>{p.facility_free}</td>
                  <td>{p.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <figcaption><b>FIG. 1</b> — Rack-level cooling products for micro data centers, compiled {data.updated}. Per-row sources: vendor names link to manufacturer pages. Prices unpublished segment-wide (❌).</figcaption>
      </figure>

      <PageToc />

      <h2>The gap</h2>
      <p style={{ maxWidth:"700px" }}>{data.gap_statement}</p>
      <ul style={{ maxWidth:"700px" }}>
        {data.gap_context.map(g => (
          <li key={g.text}>
            {g.text}{' '}
            {g.sources.map((s, i) => (
              <span key={s.url}>{i > 0 && ' · '}<a className="src" href={s.url} rel="noopener">{s.label} ↗</a></span>
            ))}
          </li>
        ))}
      </ul>

      <h2>Caveats</h2>
      <ul className="src">
        {data.caveats.map(c => <li key={c}>{c}</li>)}
      </ul>

      <h2>Looking for a 20-50 kW cabinet that plugs in?</h2>
      <p style={{ maxWidth:"700px" }}>
        The question to put to any vendor is where the heat goes and what has to be built for it —
        the <a href="/rfq-scope-checklist/">RFQ checklist</a> turns that into line items. This guide stays
        vendor-neutral and does not endorse listings. Methodology: manufacturer pages, datasheets and
        trade press only.
      </p>
    </main>
  )
}
