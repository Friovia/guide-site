import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { pageRoute, withFaq } from '~/lib/page'
import { PageToc } from '~/components/PageToc'

const faqs = [
  {
    q: 'How many kW is one ton of cooling?',
    a: 'One refrigeration ton is 3.517 kilowatts of heat removal, equivalent to 12,000 BTU/h — originally the heat needed to melt one short ton of ice per day. To convert a cooling load, divide kilowatts by 3.517 to get tons, or multiply tons by 3.517 to get kilowatts.',
  },
  {
    q: 'Is a cooling ton the same as electrical power?',
    a: 'No. Tons measure heat removed, not electricity consumed. A 20-ton air conditioner moves about 70 kW of heat while drawing roughly 23 kW of electricity at a coefficient of performance (COP) of 3. Always size rooms by cooling tons or kW-th, never by the unit\u2019s electrical draw.',
  },
]

export const Route = createFileRoute('/kw-to-tons')({
  ...pageRoute({
    path: '/kw-to-tons',
    title: 'kW to refrigeration tons conversion (and back)',
    description: '1 refrigeration ton = 3.517 kW (12,000 BTU/h); tons = kW ÷ 3.517. Worked examples, a two-way live converter, and the tons-vs-electrical-draw mistake that undersizes rooms by two-thirds.',
    seo: { title: 'kW to refrigeration tons (and back)', description: '1 refrigeration ton = 3.517 kW (12,000 BTU/h); tons = kW ÷ 3.517. Worked examples, a two-way live converter, and the tons-vs-electrical-draw mistake.' },
    article: { title: 'kW ↔ refrigeration tons', description: 'Cooling unit conversion with a live two-way converter.', datePublished: '2026-10-08', dateModified: '2026-10-08' },
    faq: faqs,
  }),
  component: withFaq(faqs, KwToTonsPage),
})

function KwToTonsPage() {
  // Two-way: editing either field updates the other via the ratio
  const [kw, setKw] = useState(70)
  const tons = kw / 3.517
  const elec = (kw / 3).toFixed(1)

  return (
    <main className="container" style={{ padding:"40px 20px" }}>
      <p className="updated">Formula · 1 min read</p>
      <h1>kW ↔ refrigeration tons</h1>

      <p style={{ maxWidth:"680px" }}>
        One refrigeration ton equals <b>3.517 kW</b> of heat removal — converting is just division:
        <b>tons = kW ÷ 3.517</b>. A 70 kW cooling load is ≈ 19.9 tons.
      </p>

      <PageToc />

      <h2>Formula</h2>
      <div className="formula">tons = kW ÷ 3.517&nbsp;&nbsp;·&nbsp;&nbsp;kW = tons × 3.517&nbsp;&nbsp;·&nbsp;&nbsp;1 ton = 12,000 BTU/h</div>
      <p style={{ maxWidth:"680px" }}>
        A "ton of refrigeration" is pre-electricity HVAC vocabulary: the heat needed to melt one
        short ton (907 kg) of ice in 24 hours — 12,000 BTU/h, or 3.517 kW. Precision-cooling
        and building-HVAC vendors still quote in tons, so data-center kilowatts must cross this bridge.
      </p>

      <h2>Worked example</h2>
      <div className="formula">70 kW ÷ 3.517 = <b>19.9 tons</b>&nbsp;&nbsp;·&nbsp;&nbsp;12 tons × 3.517 = 42.2 kW</div>

      <h2>Quick table</h2>
      <figure className="fig" style={{ marginInline:"0" }}>
        <table style={{ maxWidth:"420px" }}>
          <tbody>
            <tr><th>Heat to remove (kW)</th><th>Cooling (tons)</th></tr>
            {[10, 20, 30, 50, 100, 200].map(kw => (
              <tr key={kw}><td>{kw}</td><td>{(kw / 3.517).toFixed(1)}</td></tr>
            ))}
          </tbody>
        </table>
        <figcaption>tons = kW ÷ 3.517, rounded to one decimal.</figcaption>
      </figure>

      <h2>Which kilowatts to convert</h2>
      <ul>
        <li><b>A liquid-to-air cabinet.</b> All of its IT heat leaves into the room air, so the room cooling is sized on the full load (with the <a href="/room-ac-load/">1.1× rule</a>) and then converted to tons for the AC contractor.</li>
        <li><b>A liquid-to-liquid CDU.</b> Facility water carries the captured share (<a href="/heat-capture-split/">heat capture split</a>); only the remainder heats the room. On the facility side the chiller or dry cooler is sized on the heat it must reject, not on the CDU’s pump input.</li>
        <li><b>A datasheet.</b> Precision-cooling and building-HVAC vendors quote in tons in some markets and in kW in others. Convert before comparing, and note the conditions each rating assumes (entering air or water temperature).</li>
      </ul>

      <h2>Try it</h2>
      <div className="fcalc">
        <div className="frow">
          <label>Cooling load (kW)<input type="number" value={kw} min={0} step={1} onChange={e => setKw(+e.target.value)} /></label>
          <label>Cooling capacity (tons)<input type="number" value={tons} min={0} step={0.5} onChange={e => setKw(+e.target.value * 3.517)} /></label>
        </div>
        <div className="fresult">
          {kw.toFixed(1)} kW <small>=</small> {tons.toFixed(1)} tons
          <small>· electrical draw ≈ {elec} kW at COP 3</small>
        </div>
      </div>

      <h2>Common mistakes</h2>
      <ul>
        <li><b>Tons of cooling ≠ tons of electricity.</b> A 20-ton unit removes 70 kW of heat but draws only ~23 kW from the grid at a typical COP of 3. Sizing rooms with electrical numbers understates cooling by two-thirds.</li>
        <li><b>Nominal vs actual capacity.</b> Nameplate tons are rated at standard conditions; at 35 °C ambient an AC delivers less. Derate or check the capacity table, same as liquid cabinets (<a href="/approach-temperature/">approach temperature</a>).</li>
      </ul>

      <h2>Related</h2>
      <p>
        <a href="/room-ac-load/">Room AC load (1.1× rule)</a> ·
        <a href="/room-load-calculation/">Room load calculation</a> ·
        <a href="/glossary/">Glossary</a>
      </p>

      <h2>Sources</h2>
      <p className="src">Definition: 1 ton of refrigeration = 12,000 BTU/h = 3.51685 kW (ASHRAE convention).</p>
    </main>
  )
}
