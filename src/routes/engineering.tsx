import { createFileRoute } from '@tanstack/react-router'
import { canonicalPath, seoHead, articleJsonLd, faqJsonLd, jsonLdHead } from '~/lib/seo'
import { latest, pageDate } from '~/lib/page-dates'
import { PageToc } from '~/components/PageToc'
import { FaqSection } from '~/components/FaqSection'

// Questions for structured data; each answer summarises what the lists on this page link to.
const faqs = [
  {
    q: 'What calculators does the Liquid Cooling Guide offer?',
    a: 'Fourteen pages, one concept each: load and flow (TDP to rack kW, coolant flow rate, heat capture split), capacity and climate (approach temperature, ASHRAE W-classes, wet-bulb and free cooling, PUE math), the room (room AC load, room load calculation, floor loading), and interfaces and fluids (UQD quick disconnects, coolant fluids, pressure drop, kW to refrigeration tons).',
  },
  {
    q: 'In what order should I run the calculators?',
    a: 'Start with the load: TDP to rack kW turns public server specs into a rack power budget. Split it with heat capture split, then size the liquid side with coolant flow rate and pressure drop. The air share goes to room AC load and room load calculation. Close with the site: floor loading, approach temperature and wet-bulb free cooling decide whether the room and the climate allow it. PUE math turns the result into a number to report.',
  },
  {
    q: 'Are the calculators a substitute for vendor engineering?',
    a: 'No. They are first-order models with the numbers shown, meant to frame a question and check a quote. Where a figure depends on a product the page says so and links the vendor data; a vendor\u2019s measured curve and, for floor and power, an engineer\u2019s sign-off still decide.',
  },
]

export const Route = createFileRoute('/engineering')({
  head: () => ({
    ...seoHead({
      title: 'Liquid cooling calculators & formulas',
      description: 'Every liquid cooling formula with a live tool: rack kW budgets, coolant flow, heat capture split, derating, W-classes, wet-bulb free cooling and room AC load.',
      path: '/engineering',
      type: 'website',
    }),
    ...jsonLdHead(articleJsonLd({
      path: '/engineering',
      title: 'Engineering & calculators',
      description: 'Channel hub: every formula with a live tool.',
      datePublished: '2026-11-13',
      dateModified: latest('2026-11-13', pageDate('/engineering').modified),
    }), faqJsonLd(faqs)),
  }),
  component: EngineeringPage,
})

const ChanList = ({ items }: { items: [string, string, React.ReactNode][] }) => (
  <ul className="chan">
    {items.map(([href, title, desc]) => (
      <li key={href}><a href={canonicalPath(href)}><b>{title}</b></a> — {desc}</li>
    ))}
  </ul>
)

function EngineeringPage() {
  return (
    <>
    <main className="container" style={{ padding:"40px 20px" }}>
      <p className="updated">Channel · engineering tools</p>
      <h1>Engineering &amp; calculators</h1>

      <p style={{ maxWidth:"680px" }}>
        The engineering layer of this guide: every formula a rack-level liquid cooling decision actually
        uses — load budgets, flow, derating, room heat, interfaces, fluids. Each page is one concept with
        a live calculator: real physics in, honest envelope out. Numbers here are derived in the open —
        the same derivations the configurator on
        <a href="https://friovia.com" rel="noopener">friovia.com</a> runs.
      </p>

      <PageToc />

      <h2>Load &amp; flow</h2>
      <ChanList items={[
        ['/tdp-to-rack-kw', 'TDP to rack kW', 'power budget from public specs: (ΣGPU + ΣCPU) × 1.2'],
        ['/coolant-flow-rate', 'Coolant flow rate', <>Q = P / (ρ · c<sub>p</sub> · ΔT), with live calculator</>],
        ['/heat-capture-split', 'Heat capture split', 'how much of rack heat goes liquid vs air (60–80% DLC)'],
      ]} />

      <h2>Capacity &amp; climate</h2>
      <ChanList items={[
        ['/approach-temperature', 'Approach temperature', 'the derating physics: why capacity halves from 25 °C to 35 °C'],
        ['/ashrae-w-classes', 'ASHRAE W-classes', 'W17–W45 supply-temperature ladder with site lookup'],
        ['/wet-bulb-free-cooling', 'Wet-bulb & free cooling', 'where chiller-free operation dies geographically'],
        ['/pue-math', 'PUE math', 'cooling energy in the efficiency fraction, computed honestly'],
      ]} />

      <h2>The room</h2>
      <ChanList items={[
        ['/room-ac-load', 'Room AC load', 'the 1.1× rule: what the building must extract'],
        ['/room-load-calculation', 'Room load calculation', 'full worksheet for a real site'],
        ['/floor-loading', 'Floor loading', 'kN/m² of a full 42U liquid rack vs office floors'],
      ]} />

      <h2>Interfaces &amp; fluids</h2>
      <ChanList items={[
        ['/uqd-quick-disconnects', 'UQD quick disconnects', 'sizes UQD04–UQD40, the coupling AI racks converged on'],
        ['/liquid-cooling-fluids', 'Coolant fluids', 'PG25 vs dielectric oils, PFAS exit, water quality'],
        ['/pressure-drop', 'Pressure drop', 'hose/fitting loss calculator for loop sizing'],
        ['/kw-to-tons', 'kW to refrigeration tons', 'unit conversion for AC conversations'],
      ]} />

      <h2>The order to run them in</h2>
      <ol>
        <li><b>Load.</b> <a href="/tdp-to-rack-kw/">TDP to rack kW</a> turns public server specs into a rack power budget.</li>
        <li><b>Split.</b> <a href="/heat-capture-split/">Heat capture split</a> says how much of that leaves through coolant and how much through air.</li>
        <li><b>Liquid side.</b> <a href="/coolant-flow-rate/">Coolant flow rate</a> sets the flow; <a href="/pressure-drop/">pressure drop</a> checks that the CDU’s pump can deliver it.</li>
        <li><b>Air side.</b> <a href="/room-ac-load/">Room AC load</a> sizes what the building must extract; <a href="/room-load-calculation/">room load calculation</a> works it through for a real site.</li>
        <li><b>Site.</b> <a href="/floor-loading/">Floor loading</a>, <a href="/approach-temperature/">approach temperature</a> and <a href="/wet-bulb-free-cooling/">wet-bulb</a> decide whether the room and the climate allow it.</li>
        <li><b>Report.</b> <a href="/pue-math/">PUE math</a> turns the result into an efficiency number, honestly.</li>
      </ol>

      <h2>What the tools will not tell you</h2>
      <p style={{ maxWidth:"680px" }}>
        They are first-order models with the numbers shown, built to frame a question and check a quote.
        Where a figure depends on a product, the page says so and links the vendor data; where a figure is
        not published, the guide marks it rather than estimating it. A vendor’s measured curve and, for
        floor and power, an engineer’s sign-off still decide. Every page ends with its sources.
      </p>

      <h2>Hands-on</h2>
      <p style={{ maxWidth:"680px" }}>
        Want to drag sliders instead of reading? The <a href="/playground/">playground</a> turns
        the same physics interactive — rack builder, derating explorer, room-load sandbox.
      </p>

      <h2>Related channels</h2>
      <p>
        <a href="/what-is-liquid-cooling/">Learn</a> ·
        <a href="/cabinet-comparison/">Select &amp; buy</a> ·
        <a href="/site-survey/">Deploy &amp; operate</a> ·
        <a href="/liquid-cooling-standards/">Standards</a> ·
        <a href="/supply-chain/">Supply chain</a>
      </p>
    </main>
    <FaqSection faqs={faqs} />
    </>
  )
}
