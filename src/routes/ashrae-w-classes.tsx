import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { pageRoute, withFaq } from '~/lib/page'
import { PageToc } from '~/components/PageToc'

const faqs = [
  {
    q: 'What do ASHRAE W-classes mean?',
    a: 'They classify liquid-cooled IT by the maximum facility water supply temperature it accepts: W17 up to about 17 °C, then W27, W32, W40 and W45. The higher the class, the warmer the water the equipment tolerates — unlocking chiller-free cooling with dry coolers — at the cost of tighter chip-level thermal margins. The classes complement, and are separate from, the A1-A4 room-air classes.',
  },
  {
    q: 'Which W-class do I need for free cooling?',
    a: 'It depends on climate: W32 suits dry coolers for much of the year in temperate regions, W40 makes chiller-less operation feasible across most of Europe and North America, and W45 extends free cooling further — but tropical sites with design wet-bulbs near 28-30 °C lose margin even at W45. Match the class to your site\u2019s wet-bulb statistics, not to vendor marketing.',
  

}, {
    q: 'What W-class do I need for 30 °C facility water?',
    a: 'Any class whose ceiling sits at or above your supply temperature works: 30 °C supply water lands in W32 (max 32 °C), with W40 and W45 also fine. The trade: warmer water classes buy chiller-less operation and more free-cooling hours, but every degree of supply temperature comes back through approach temperature as capacity at the cold plate. Check the approach-temperature page before celebrating a warm-water spec.',
  },

]

export const Route = createFileRoute('/ashrae-w-classes')({
  ...pageRoute({
    path: '/ashrae-w-classes',
    title: 'ASHRAE W-classes explained (W17, W27, W32, W40, W45)',
    description: 'ASHRAE W-class table: W17/W27/W32/W40/W45 — the number is the maximum facility water supply temperature in °C. Higher classes enable chiller-free warm-water cooling; lookup tool, what each class implies, and the quality/tropical caveats.',
    seo: { title: 'ASHRAE W-classes (W17, W27, W32…)', description: 'ASHRAE W-class table: W17, W27, W32, W40 and W45 — the number is the maximum facility water supply temperature in °C. Lookup tool and what each class implies.' },
    article: { title: 'ASHRAE W-classes (W17–W45)', description: 'Coolant supply temperature classes, tabulated.', datePublished: '2026-10-08', dateModified: '2026-10-08' },
    faq: faqs,
  }),
  component: withFaq(faqs, WClassesPage),
})

function WClassesPage() {
  const [t, setT] = useState(32)
  const need = [17, 27, 32, 40, 45].find(c => t <= c) ?? 'W45+'
  const verdict =
    t <= 17 ? { text: 'W17: chilled water year-round — refrigeration is in your PUE forever', style: { borderColor: 'var(--text)', color: 'var(--text2)' } }
    : t <= 27 ? { text: 'W27: shoulder-season free cooling in temperate climates; chiller for summer peaks', style: { borderColor: 'var(--text)', color: 'var(--text2)' } }
    : t <= 32 ? { text: 'W32: the common free-cooling target — dry coolers cover much of the year in temperate sites', style: { borderColor: 'var(--ok)', color: 'var(--ok)' } }
    : t <= 40 ? { text: 'W40: chiller-less operation in most of Europe/North America; check IT hardware support', style: { borderColor: 'var(--ok)', color: 'var(--ok)' } }
    : t <= 45 ? { text: 'W45: warm-water direct-to-chip territory — maximal free cooling, minimal chip margin', style: { borderColor: 'var(--warn)', color: 'var(--warn)' } }
    : { text: 'Above 45 °C — beyond the standard ladder; specialized designs only', style: { borderColor: 'var(--heat)', color: 'var(--heat)' } }

  return (
    <main className="container" style={{ padding:"40px 20px" }}>
      <p className="updated">Reference + lookup · 2 min read</p>
      <h1>ASHRAE W-classes (W17–W45)</h1>

      <p style={{ maxWidth:"680px" }}>
        ASHRAE sorts liquid-cooled equipment into coolant supply temperature classes:
        <b>W17, W27, W32, W40, W45 — the number is the maximum facility water supply temperature in °C</b>.
        Higher classes reject heat into warmer water, enabling chiller-free operation — if the IT
        hardware supports it.
      </p>

      <PageToc />

      <h2>The table</h2>
      <figure className="fig" style={{ marginInline:"0" }}>
        <table style={{ maxWidth:"720px" }}>
          <tbody>
            <tr><th>Class</th><th>Max facility supply</th><th>What it implies for the site</th></tr>
            <tr><td><b>W17</b></td><td>≈ 17 °C</td><td>Chilled water required — compressors run year-round; historic baseline</td></tr>
            <tr><td><b>W27</b></td><td>≈ 27 °C</td><td>Cooler climate or partial free cooling; chiller mostly shoulder-season</td></tr>
            <tr><td><b>W32</b></td><td>≈ 32 °C</td><td>Most temperate sites' free-cooling target; dry coolers viable much of the year</td></tr>
            <tr><td><b>W40</b></td><td>≈ 40 °C</td><td>Chiller-less operation in most of Europe/North America via dry coolers</td></tr>
            <tr><td><b>W45</b></td><td>≈ 45 °C</td><td>Warm-water direct-to-chip; the class behind "free cooling almost everywhere" claims — and the rating point of typical L2A cabinets</td></tr>
          </tbody>
        </table>
        <figcaption><b>FIG. 1</b> — The class number ≈ maximum facility water supply temperature in °C. Quality, chemistry and wet-bulb limits apply on top — see notes.</figcaption>
      </figure>

      <h2>Look up your site</h2>
      <div className="fcalc">
        <div className="frow">
          <label>Your facility water supply (°C)<input type="number" value={t} min={5} max={60} step={1} onChange={e => setT(+e.target.value)} /></label>
        </div>
        <div className="fresult">Needs class ≥ <b>{need}</b></div>
        <div className="fverdict" style={verdict.style}>{verdict.text}</div>
      </div>

      <h2>Reading it honestly</h2>
      <ul>
        <li><b>W-class is about the facility loop, not the room.</b> Room air classes (A1-A4) are a separate ladder for air-cooled IT; do not mix them in a quote.</li>
        <li><b>Warmer water trades chiller hours for chip margin.</b> A W45 loop lets the site skip refrigeration, but every degree of warmer coolant raises cold-plate approach and chip temperatures — capacity and silicon limits pay for the efficiency.</li>
        <li><b>Temperature is only half the spec.</b> Classes assume water quality targets (corrosion, biology, particulates); PG25 with inhibitors is the usual answer on the technology loop (<a href="/liquid-cooling-fluids/">fluids</a>).</li>
        <li><b>Tropics cap the ladder.</b> With design wet-bulbs near 28-30 °C, even W45 loops lose dry-cooler margin — the physics behind <a href="/wet-bulb-free-cooling/">wet-bulb limits</a> and <a href="/ss726-liquid-cooling-standard/">SS 726</a>.</li>
      </ul>

      <h2>Related</h2>
      <p>
        <a href="/wet-bulb-free-cooling/">Wet-bulb &amp; free cooling</a> ·
        <a href="/liquid-cooling-standards/">Standards overview</a> ·
        <a href="/approach-temperature/">Approach temperature</a> ·
        <a href="/glossary/">Glossary</a>
      </p>

      <h2>Sources</h2>
      <p className="src">ASHRAE liquid cooling guidance ("Water-Cooled Servers" framework, 2019) and the W-class family as cited in equipment datasheets. Class value ≈ max supply temperature; confirm exact envelope in the current ASHRAE edition and your vendor's spec.</p>
    </main>
  )
}
