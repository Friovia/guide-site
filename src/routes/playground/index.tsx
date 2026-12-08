import { createFileRoute } from '@tanstack/react-router'
import { faqJsonLd, jsonLdHead, seoHead } from '~/lib/seo'
import { LoopSim } from '~/components/LoopSim'
import { FaqSection } from '~/components/FaqSection'

// Questions for structured data; each answer summarises what this page and the tools show.
const faqs = [
  {
    q: 'What is the Liquid Cooling Guide playground?',
    a: 'Four interactive tools that run in the browser: a kernel-driven rack configurator, a rack builder with real server platforms and cooling products, a derating simulator for capacity versus room temperature, and a room load calculator, plus an animated coolant loop on the playground page.',
  },
  {
    q: 'Which playground tool should I start with?',
    a: 'Start from the question. Can my room host this cabinet: the room load calculator. What does a hot day do to capacity: the derating simulator. Which real products fit together: the rack builder. Will the whole rack work, hydraulics included: the rack configurator.',
  },
  {
    q: 'Is the simulation code open source?',
    a: 'Yes. The configurator runs on an open-source 1D hydraulic and thermal solver library under the Apache-2.0 license; the source link is at the bottom of the playground page. The other tools are first-order models written for these pages.',
  },
  {
    q: 'Do the playground tools replace vendor engineering?',
    a: 'No. The models are first-order and anchored to published data where it exists; they illustrate physics. If a tool says your room does not fit, that is the point: find out before anyone ships anything.',
  },
]

export const Route = createFileRoute('/playground/')({
  head: () => ({
      ...seoHead({
        title: 'Interactive liquid cooling tools',
        description: 'Interactive liquid cooling tools: a kernel-driven rack configurator, a live coolant-loop simulator, rack builder, derating simulator and room load calculator.',
        path: '/playground',
        type: 'website',
      }),
      ...jsonLdHead(faqJsonLd(faqs)),
  }),
  component: PlaygroundPage,
})

function PlaygroundPage() {
  return (
  <>

    <main className="container" style={{ padding:"40px 20px" }}>
      <p className="updated">Interactive tools · everything runs in your browser</p>
      <h1>Playground</h1>
      <p style={{ maxWidth:"640px" }}>Liquid cooling, learned by moving numbers instead of reading paragraphs. Start with the loop below — then take a tool apart.</p>

      <h2 id="loop-sim">The loop, live</h2>
      <p style={{ maxWidth:"640px" }}>Servers → manifold → CDU → heat out. Drag anything; the flow speed, the heat arrows and the capacity verdict all follow.</p>
      <LoopSim />

      <h2>The tools</h2>
      <div className="idx">
        <a href="/playground/configurator/" className="idx-row"><span className="idx-title">Rack configurator</span><span className="idx-desc">Scenario → nodes → CDU &amp; pump operating point → thermal chain → calculation note. Two node platforms; the open-source kernel picks the best-evidenced CDU, holds the flow window and refuses to judge outside its data — drag the operating point to see why a configuration passes or fails</span><span className="idx-arrow">→</span></a>
        <a href="/playground/rack-builder/" className="idx-row"><span className="idx-title">Rack builder</span><span className="idx-desc">Pick real server platforms (GB200 NVL72, HGX B200/H100, MI300X) and real cooling products (Vertiv CDU 70, STULZ, Asetek L2L) — derated capacity, flow and facility needs settle live, every selection sourced</span><span className="idx-arrow">→</span></a>
        <a href="/playground/derating/" className="idx-row"><span className="idx-title">Derating simulator</span><span className="idx-desc">Capacity vs room temperature as a draggable curve — exactly what 25 °C → 35 °C does to an L2A CDU</span><span className="idx-arrow">→</span></a>
        <a href="/playground/room-load/" className="idx-row"><span className="idx-title">Room load calculator</span><span className="idx-desc">Cabinet kW, installed AC, existing heat — live verdict on whether the room can host the cabinet</span><span className="idx-arrow">→</span></a>
      </div>

      <h2>Which tool answers which question</h2>
      <figure className="fig" style={{ marginInline:"0" }}>
        <div style={{ overflowX:"auto" }}>
          <table>
            <tbody>
              <tr><th>Question</th><th>Tool</th><th>What you move</th><th>What comes out</th></tr>
              <tr><td>Can my room host this cabinet?</td><td><a href="/playground/room-load/">Room load calculator</a></td><td>Cabinet load, AC capacity, heat already in the zone</td><td>Heat to reject, spare capacity, margin and verdict</td></tr>
              <tr><td>What does a hot day do to capacity?</td><td><a href="/playground/derating/">Derating simulator</a></td><td>Room temperature, product or rating point</td><td>Capacity in kW and as a share of the rating</td></tr>
              <tr><td>Which real products fit together?</td><td><a href="/playground/rack-builder/">Rack builder</a></td><td>Cooling product, server platforms, room temperature</td><td>Derated capacity, flow and facility needs</td></tr>
              <tr><td>Will the whole rack work, hydraulics included?</td><td><a href="/playground/configurator/">Rack configurator</a></td><td>Scenario, nodes, CDU, pump operating point</td><td>Solved flow and temperatures, verdicts, calculation note</td></tr>
            </tbody>
          </table>
        </div>
      </figure>

      <h2>Reading the configurator’s verdict</h2>
      <ul style={{ maxWidth:"640px" }}>
        <li><b>Feasible</b> — the solvers converged and the run sits inside the range the library’s curves were sourced for.</li>
        <li><b>Not judgeable</b> — the solvers converged, but the run left that evidenced range; the numbers are extrapolation, not a verdict.</li>
        <li><b>Not computed</b> — a curve the model needs is not published. The tool shows a red light instead of a guess.</li>
      </ul>

      <h2>Why a playground</h2>
      <p style={{ maxWidth:"640px" }} className="src">
        Models are first-order and anchored to published data where it exists (e.g. Vertiv XDU070 curves);
        they illustrate physics, not replace vendor engineering. If a tool says your room doesn't fit —
        that's the point: find out here, for free, before anyone ships anything.
      </p>
      <p style={{ maxWidth:"640px" }} className="src">
        Solver source: <a href="https://github.com/Friovia/simulation" rel="noopener">friovia/simulation</a> —
        open-source 1D hydraulic &amp; thermal solvers (Apache-2.0), maintained by Friovia, the publisher of this guide.
      </p>
    </main>
    <FaqSection faqs={faqs} pad={20} />

  </>

  )
}
