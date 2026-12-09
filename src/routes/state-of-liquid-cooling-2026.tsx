import { createFileRoute } from '@tanstack/react-router'
import { pageRoute, withFaq } from '~/lib/page'
import { PageToc } from '~/components/PageToc'

const faqs = [
  {
    q: 'Is liquid cooling mainstream in 2026?',
      a: 'Above roughly 30 kW per rack, yes — direct-to-chip is the default once accelerators pass 700 W and rack-scale systems pass 100 kW. Below 30 kW, sealed air-cooled micro data centers remain viable, with current lines reaching about 20 kW. For the 20–50 kW middle ground the components exist — liquid-to-air CDUs down to 22 kW — but we could not find a single cabinet that connects to power and network and rejects its heat into room air.',
  },
  {
    q: 'Has the Rubin generation started shipping?',
    a: 'Yes. NVIDIA launched Rubin at CES 2026 (January), ramped it into full production in May, and Supermicro announced it was shipping Vera Rubin NVL72 racks on September 23, with CoreWeave running production workloads from September 30. The generation is defined by racks NVIDIA rates at 227 kW (MaxP), official 45 °C warm-water cooling and 100% liquid coverage — there is no air-cooled SKU.',
  },
  {
    q: 'What replaced 3M fluorinated cooling fluids?',
    a: 'For direct-to-chip, PG25 water-glycol — already the default — consolidated its position after 3M exited PFAS manufacturing at the end of 2025: it is cheap, non-flammable and outside PFAS regulation. Immersion cooling shifted toward engineered oils and remaining-chemistry suppliers, with fluid sourcing now a formal procurement risk item.',
  },
]

export const Route = createFileRoute('/state-of-liquid-cooling-2026')({
  ...pageRoute({
    path: '/state-of-liquid-cooling-2026',
    title: 'State of liquid cooling 2026 — annual digest',
      description: 'Liquid cooling in 2026: direct-to-chip is default above 30 kW; PG25 water-glycol wins the fluid question after 3M\u2019s PFAS exit; OCP/ASHRAE/SS 726 standards consolidate; the tropics become the main event; and the 20-50 kW plug-and-play cabinet that rejects heat into room air still did not turn up.',
      seo: { title: 'State of liquid cooling 2026', description: 'Liquid cooling in 2026: direct-to-chip is default above 30 kW, PG25 wins the fluid question after 3M\'s PFAS exit, standards consolidate and the tropics lead.' },
      article: { title: 'State of liquid cooling, 2026', description: 'The annual digest: what changed, and what we still could not find.', datePublished: '2026-10-08', dateModified: '2026-10-12' },
    faq: faqs,
  }),
  component: withFaq(faqs, State2026Page),
})

function State2026Page() {
  return (
    <main className="container" style={{ padding:"40px 20px" }}>
      <p className="updated">Digest · 7 min read · Updated 2026-10-12</p>
      <h1>State of liquid cooling, 2026</h1>

      <div className="card-grid" style={{ gridTemplateColumns:"1fr" }}>
        <div className="card">
          <h3>TL;DR</h3>
          <p>
            Above ~30 kW, liquid is no longer a choice — it is the physics. The Rubin generation —
            racks NVIDIA rates at up to 227 kW, 100%-liquid and fed with 45 °C warm water — is in
            production shipping (Supermicro, September 2026). Fluorinated fluids are gone
            (3M exited PFAS manufacturing at end-2025), leaving PG25 water-glycol as the default.
            Standards matured (OCP ORv3, SS 726:2026 for the tropics). What we still could not
            find: a single 20–50 kW cabinet that connects to power and network and rejects its
            heat into room air — the thin spot this site tracks.
          </p>
        </div>
      </div>

      <PageToc />

      <h2>The power cliff became a plateau</h2>
      <p style={{ maxWidth:"680px" }}>
        When accelerators crossed 700 W and rack-scale systems crossed 100 kW
        (<a href="/news/">GB200-class racks</a>), direct-to-chip moved from exotic to
        default in two years. The budgeting math is now routine:
        <a href="/tdp-to-rack-kw/">TDP sums × 1.2</a> for power,
        <a href="/heat-capture-split/">60-80% capture</a> for the liquid share,
        <a href="/room-ac-load/">1.1×</a> for the room. What used to be a research topic
        is a checklist — this site's Formulas section is that checklist.
      </p>

      <h2>The Rubin generation is shipping</h2>
      <p style={{ maxWidth:"680px" }}>
        What was a roadmap item at the start of 2026 is now delivery news: NVIDIA launched Rubin at
        CES in January (in production on day one), announced the full-production ramp in May, and
        <a href="https://ir.supermicro.com/news/news-details/2026/Supermicro-Now-Shipping-NVIDIA-Vera-Rubin-NVL72-Racks/default.aspx">Supermicro's
        September 23 announcement that it is shipping Vera Rubin NVL72 racks</a> (up to 6,000
        racks/month at full production), with
        <a href="https://www.coreweave.com">CoreWeave running production workloads on them from
        September 30</a>. Engineering meaning: a rack <a href="https://dam-cdn.nvd.orangelogic.com/AssetLink/56p68o47y6f1yucpubl0ump1c0aif422.pdf">NVIDIA's
        datasheet rates at 227 kW (MaxP)</a>,
        45 °C warm-water cooling made official, and 100% liquid coverage with zero fans — the first
        platform generation with no air-cooled SKU at all. AMD's Helios racks (MI455X) entered full
        production the same quarter, so the physics now applies across both ecosystems. The
        <a href="/playground/rack-builder/">rack builder</a> carries GB300 and Rubin rows
        with per-selection sources.
      </p>

      <h2>Fluids after PFAS</h2>
      <p style={{ maxWidth:"680px" }}>
        3M's exit from PFAS manufacturing (announced 2022, completed end-2025) removed the dominant
        fluorinated fluid supplier from the market. For direct-to-chip the answer was already sitting
        there: <a href="/liquid-cooling-fluids/">PG25</a> — cheap, non-flammable,
        unregulated as a chemical class. Immersion's fluid story got harder, which is one reason
        direct-to-chip consolidated its lead
        (<a href="/cold-plate-vs-immersion/">architecture comparison</a>).
      </p>

      <h2>Standards consolidated</h2>
      <p style={{ maxWidth:"680px" }}>
        The interoperability layer is essentially settled: OCP's <a href="/uqd-quick-disconnects/">UQD</a>
        couplings and ORv3 blind-mate manifolds define how parts fit; ASHRAE's
        <a href="/ashrae-w-classes/">W-classes</a> define how warm facility water may be;
        IEC 62368-1 Ed.4 carries the electrical-safety clauses. The 2026 addition is Singapore's
        SS 726 — the first national standard to take
        <a href="/liquid-cooling-hot-climates/">tropical operation</a> seriously.
        Practical effect: the <a href="/rfq-scope-checklist/">RFQ checklist</a> now has
        named standards to demand on every line.
      </p>

      <h2>The tropics stopped being an edge case</h2>
      <p style={{ maxWidth:"680px" }}>
        Most of the world's next data center capacity is being built in warm climates, where the
        physics is least forgiving: <a href="/approach-temperature/">capacity halves at 35 °C ambient</a>,
        and <a href="/wet-bulb-free-cooling/">wet-bulbs near 30 °C</a> kill free cooling
        outright. Buyers in these markets should size against derated capacity, never nameplate —
        the single most common procurement mistake this site exists to prevent.
      </p>

      <h2>What we still could not find</h2>
      <p style={{ maxWidth:"680px" }}>
        Checked against manufacturer pages in December 2026 (the <a href="/cabinet-comparison/">comparison
        data</a> has a source on every row): air-cooled micro data centers from major vendors reach about
        20 kW; facility-water CDUs start at about 40 kW; liquid-to-air CDUs exist as components, down to
        22 kW from Boyd; a 13 kW immersion cabinet and a 20-foot liquid-to-air container rated to 60 kW
        per rack are on sale. What did not turn up is a single 20–50 kW cabinet that connects to power and
        network and rejects its heat into room air — the hospital-edge, factory-edge, campus-edge case.
        Whoever builds it defines the category.
      </p>

      <h2>Related</h2>
      <p>
        <a href="/news/">Industry radar &amp; milestones</a> ·
        <a href="/changelog/">Changelog</a> ·
        <a href="/cabinet-comparison/">Cabinet comparison</a>
      </p>
    </main>
  )
}
