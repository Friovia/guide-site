import { createFileRoute } from '@tanstack/react-router'
import { pageRoute, withFaq } from '~/lib/page'
import { SITE } from '~/lib/seo'
import { PageToc } from '~/components/PageToc'
import { AboutIndex } from '~/components/AboutIndex'

const faqs = [
  {
    q: 'Who is behind the Liquid Cooling Guide?',
    a: `The guide is researched, written and maintained by ${SITE.team}. It is published and paid for by ${SITE.publisher}, a liquid-cooling cabinet maker, and has been public since October 2026.`,
  },
  {
    q: 'Does the Liquid Cooling Guide test products?',
    a: 'No. The guide is not a testing laboratory. It reports what manufacturers publish and what standards define, and links each figure to the document it came from. It does not publish measurements of its own.',
  },
  {
    q: 'Is the Liquid Cooling Guide independent?',
    a: `The guide is editorially independent of the vendors it covers, but its publisher, ${SITE.publisher}, sells liquid-cooling cabinets, including in classes the guide compares. The site handles that conflict by being checkable: every figure links to its source, the same listing rules apply to competitors and to the publisher alike, and a number that is not published is marked as missing rather than estimated.`,
  },
  {
    q: 'How is the Liquid Cooling Guide funded?',
    a: `It is paid for by its publisher. The guide carries no advertising, no affiliate links and no sponsored content, and company listings in the supply chain map are free.`,
  },
]

export const Route = createFileRoute('/about')({
  ...pageRoute({
    path: '/about',
    title: 'About the Liquid Cooling Guide',
    description: 'Who publishes the Liquid Cooling Guide, why it exists, how it is funded, and what it does and does not claim to be.',
    seo: { type: 'website' },
    webPage: { type: 'AboutPage', datePublished: '2026-12-09' },
    faq: faqs,
  }),
  component: withFaq(faqs, AboutPage),
})

function AboutPage() {
  return (
    <main className="container" style={{ padding: '40px 20px' }}>
      <p className="updated">About this site · 3 min read</p>
      <h1>About the Liquid Cooling Guide</h1>

      <p style={{ maxWidth: '680px' }}>
        The Liquid Cooling Guide is a free technical reference on liquid cooling for small and
        mid-sized data centers: the parts, the formulas, the products and the companies. It is
        published by <b>{SITE.publisher}</b>, a liquid-cooling cabinet maker. This page says who
        is behind it, why it exists, and what you should and should not expect from it.
      </p>

      <PageToc />

      <h2>Why the guide exists</h2>
      <p style={{ maxWidth: '680px' }}>
        Rack power densities have outgrown air cooling, and the engineering that follows from
        that is scattered. A datasheet describes one product, a standards document covers one
        interface, and the connections between them — how much coolant a rack needs, what the
        room has to remove, which coupling matters when — are learned one project at a time.
      </p>
      <p style={{ maxWidth: '680px' }}>
        We started the guide for ourselves. Looking for a single cabinet in the 20–50 kW class
        that connects to power and network and rejects its heat into the room air, we could not
        find one, and we could not find one place that explained the field well enough to be
        sure. So we built the reference we wanted to read: one concept per page, the formula, a
        worked example with real numbers, a live calculator, and a source for every figure. Then
        we made it public.
      </p>

      <h2>Who makes it</h2>
      <p style={{ maxWidth: '680px' }}>
        The guide is researched, written and maintained by <b>{SITE.team}</b>. The site’s code
        and the physics kernel behind the rack configurator are open source under the Apache-2.0
        license, in the publisher’s organization on GitHub:{' '}
        <a href="https://github.com/Friovia/guide-site" rel="noopener">guide-site</a> and{' '}
        <a href="https://github.com/Friovia/simulation" rel="noopener">simulation</a>.
        The guide has been public since October 2026.
      </p>

      <h2>How it is funded</h2>
      <p style={{ maxWidth: '680px' }}>
        The guide is paid for by {SITE.publisher}. It carries no advertising, no affiliate links
        and no sponsored content. Company listings in the <a href="/supply-chain/">supply chain
        map</a> are free and never paid, and a listing is not an endorsement. The rules the
        content follows are on the <a href="/methodology/">methodology page</a>.
      </p>

      <h2>The conflict of interest, stated plainly</h2>
      <p style={{ maxWidth: '680px' }}>
        The publisher sells liquid-cooling cabinets, and the guide compares cabinets, including
        those of its competitors. That is a conflict of interest, and no disclaimer makes it
        disappear. What a publication can do is stay checkable:
      </p>
      <ul>
        <li>Every figure links to the document it came from, so a reader can verify it without trusting us.</li>
        <li>Products and companies are listed by the same rules whether or not they compete with {SITE.publisher}.</li>
        <li>{SITE.publisher}’s own entry in the supply chain map follows those rules like any other.</li>
        <li>When a number is not published, the page says so instead of estimating it.</li>
      </ul>
      <p style={{ maxWidth: '680px' }}>
        Where the guide falls short of this, the <a href="/corrections/">corrections page</a> says
        how to tell us.
      </p>

      <h2>What the guide is not</h2>
      <ul>
        <li><b>Not a testing laboratory.</b> We do not measure products. The guide reports what manufacturers publish and what standards define.</li>
        <li><b>Not engineering advice.</b> The calculators are first-order models for framing a question and checking a quote. A deployment needs a qualified engineer’s design and the manufacturer’s documentation.</li>
        <li><b>Not a newsroom.</b> The industry radar is collected by a script, once a day, and its items are not read by an editor before they appear. Each one links to the original article.</li>
      </ul>

      <h2>The rest of this section</h2>
      <AboutIndex current="/about" />
      <p className="src">Publisher’s site: <a href={SITE.publisherUrl} rel="noopener">{SITE.publisherUrl.replace('https://', '')}</a>.</p>
    </main>
  )
}
