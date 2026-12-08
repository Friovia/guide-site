import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { faqJsonLd, jsonLdHead, seoHead } from '~/lib/seo'
import { FaqSection } from '~/components/FaqSection'

// Questions for structured data; each answer follows the four lines of math shown under the bar.
const faqs = [
  {
    q: 'How much room cooling does a liquid-to-air cabinet need?',
    a: 'About 1.1 times its IT load: the cabinet\u2019s whole heat output goes into the room air, and the extra covers pumps and fans. A 30 kW cabinet therefore needs roughly 33 kW, or 9.4 tons, of room cooling.',
  },
  {
    q: 'What margin counts as sufficient?',
    a: 'Margin is spare AC capacity divided by the heat the room must remove. At 1.15 or above the room can host the cabinet; between 1.0 and 1.15 it is conditional, so derate the cabinet or verify the AC\u2019s condition; below 1.0 the AC must be upgraded or the load reduced.',
  },
  {
    q: 'What goes into existing heat in the same zone?',
    a: 'Everything else that warms the air the cabinet\u2019s AC also has to handle: other racks, UPS losses, lighting, people. Equipment cooled by a different AC unit does not count.',
  },
  {
    q: 'Does a liquid-to-liquid cabinet need the same room cooling?',
    a: 'No. An L2L CDU sends the captured heat to facility water; only the uncaptured share and the pumps reach the room air. This calculator is for liquid-to-air cabinets, whose full load stays in the room.',
  },
]

export const Route = createFileRoute('/playground/room-load')({
  head: () => ({
      ...seoHead({
        title: 'Room load calculator (interactive)',
        description: 'Can your room host a liquid cooling cabinet? Live heat-to-reject, refrigeration tons, AC spare-capacity bar and margin verdict — with the math shown.',
        path: '/playground/room-load',
        type: 'website',
      }),
      ...jsonLdHead(faqJsonLd(faqs)),
  }),
  component: RoomLoadTool,
})

function RoomLoadTool() {
  const [it, setIt] = useState(30)
  const [ac, setAc] = useState(35)
  const [existing, setExisting] = useState(0)

  const q = 1.1 * it
  const tons = q / 3.517
  const spare = ac - existing
  const ratio = spare / q
  const color = ratio >= 1.15 ? 'var(--ok)' : ratio >= 1.0 ? 'var(--warn)' : 'var(--heat)'
  const verdict =
    ratio >= 1.15 ? '✅ Sufficient — the room can host this cabinet'
    : ratio >= 1.0 ? '⚠️ Conditional — derate the cabinet or verify AC condition'
    : '❌ Insufficient — upgrade AC or reduce cabinet load'
  // bar scales: 100% = max(required, available) so the two bars share one honest scale
  const scaleMax = Math.max(q, Math.max(spare, 0), 1)
  const reqPct = (q / scaleMax) * 100
  const sparePct = (Math.max(spare, 0) / scaleMax) * 100

  return (
  <>

    <main className="container" style={{ padding:"40px 24px 60px" }}>
      <p className="updated">Interactive · three inputs, live math, honest verdict</p>
      <h1>Room load calculator</h1>
      <p style={{ maxWidth:"680px" }}>
        Can your room host a liquid-to-air cabinet? The formula shows itself with <em>your</em> numbers —
        and the bar shows how thin the margin really is.
      </p>

      <div className="rl-panel">
        <div className="rl-controls">
          <label>Cabinet IT load <b>{it} kW</b><input type="range" value={it} min={1} max={50} step={1} onChange={e => setIt(+e.target.value)} /></label>
          <label>Room AC installed capacity <b>{ac} kW</b><input type="range" value={ac} min={0} max={80} step={0.5} onChange={e => setAc(+e.target.value)} /></label>
          <label>Existing heat in same zone <b>{existing} kW</b><input type="range" value={existing} min={0} max={40} step={0.5} onChange={e => setExisting(+e.target.value)} /></label>
        </div>

        <div className="rl-bar">
          <div className="glabel mono">REQUIRED — heat the room must remove</div>
          <div className="rl-track">
            <div className="rl-req" style={{ width: `${reqPct}%` }}><span>{q.toFixed(1)} kW</span></div>
          </div>
          <div className="glabel mono" style={{ marginTop:"10px" }}>AVAILABLE — AC spare capacity</div>
          <div className="rl-track">
            <div className="rl-spare" style={{ width: `${sparePct}%`, background: color }}>{spare >= 0 && <span>{spare.toFixed(1)} kW</span>}</div>
          </div>
          <div className="mono rl-margin" style={{ color }}>margin {ratio.toFixed(2)}×</div>
        </div>

        <div className="rl-verdict" style={{ borderColor: color, color }}><b>{verdict}</b></div>

        <table style={{ maxWidth:"560px" }}>
          <tbody>
            <tr><td>Heat to reject</td><td><code>1.1 × {it} = {q.toFixed(1)} kW</code></td></tr>
            <tr><td>…in refrigeration tons</td><td><code>{q.toFixed(1)} ÷ 3.517 = {tons.toFixed(1)} tons</code></td></tr>
            <tr><td>AC spare capacity</td><td><code>{ac} − {existing} = {spare.toFixed(1)} kW</code></td></tr>
            <tr><td>Margin</td><td><code>{spare.toFixed(1)} ÷ {q.toFixed(1)} = {ratio.toFixed(2)}×</code></td></tr>
          </tbody>
        </table>
      </div>

      <h2>How the verdict is built</h2>
      <ul>
        <li><b>Heat to reject = 1.1 × cabinet load.</b> A liquid-to-air cabinet puts its whole IT load into the room air; the extra covers pumps and fans.</li>
        <li><b>Spare capacity = installed AC − existing heat.</b> Only equipment cooled by the same AC counts as existing.</li>
        <li><b>Margin = spare ÷ heat to reject.</b> 1.15 or more is sufficient; from 1.0 to 1.15 it is conditional; below 1.0 it is insufficient.</li>
      </ul>

      <h2>What it assumes</h2>
      <ul>
        <li><b>Nameplate AC capacity.</b> An AC unit delivers less than its rating on a hot day (<a href="/approach-temperature/">approach temperature</a>) and less again if it is poorly maintained; the conditional band exists for that.</li>
        <li><b>One zone.</b> If the cabinet and the existing equipment sit on different AC units, count only the units that share its air.</li>
        <li><b>No redundancy.</b> For N+1, run the numbers again with one AC unit switched off.</li>
        <li><b>It is for liquid-to-air.</b> A liquid-to-liquid CDU sends the captured heat to facility water, so the room only has to absorb the rest.</li>
      </ul>

      <h2>Try this</h2>
      <ul className="src">
        <li>IT 30 kW, AC 35 kW, existing 0 → green, but the bar shows the margin is one hot afternoon wide.</li>
        <li>Add 5 kW of existing equipment in the same zone → green turns red. Zones matter.</li>
        <li>Keep the AC, halve the IT load → find the load this room can actually host.</li>
      </ul>

      <p className="src">
        Rule: margin ≥ 1.15 green · 1.0–1.15 conditional · &lt; 1.0 insufficient. The 1.1 factor covers pumps and
        fans — the <a href="/room-ac-load/">1.1× rule explained</a> · full worked guide in
        <a href="/room-load-calculation/">room load calculation</a>.
      </p>
    </main>
    <FaqSection faqs={faqs} pad={24} />

  </>

  )
}
