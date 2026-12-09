import { createFileRoute } from '@tanstack/react-router'
import { pageRoute, withFaq } from '~/lib/page'
import { SITE } from '~/lib/seo'
import { PageToc } from '~/components/PageToc'
import { AboutIndex } from '~/components/AboutIndex'

// The address is written in the body of the page, not in the answers: the host encodes every
// address in the HTML it serves, and an answer would then differ from its structured data.
const faqs = [
  {
    q: 'How do I report an error on the Liquid Cooling Guide?',
    a: 'Write to the address on the contact page with three things: the address of the page, the sentence or figure that is wrong, and a source that shows the right value. The claim is then checked against its primary source.',
  },
  {
    q: 'Are corrections on the Liquid Cooling Guide free?',
    a: 'Yes. Corrections are free, and so are company listings. No page on this site can be bought, and a correction is made only when a source supports it, whoever sends it.',
  },
  {
    q: 'Will the Liquid Cooling Guide remove information about a company?',
    a: `Only when the information is inaccurate or unsupported by a source. Accurate, sourced information stays even if the company objects to it, including information about the guide’s own publisher, ${SITE.publisher}.`,
  },
  {
    q: 'Can I see what a page said before it was changed?',
    a: 'Yes. The site is built from a public repository, so earlier versions of every page remain readable in its version history, and each page carries a last-modified date taken from that history.',
  },
]

export const Route = createFileRoute('/corrections')({
  ...pageRoute({
    path: '/corrections',
    title: 'Corrections policy',
    description: 'Found an error on the Liquid Cooling Guide? Send the page, the sentence and the source. What is fixed, how changes are recorded, and what will not be changed.',
    seo: { type: 'website' },
    webPage: { datePublished: '2026-12-09' },
    faq: faqs,
  }),
  component: withFaq(faqs, CorrectionsPage),
})

function CorrectionsPage() {
  return (
    <main className="container" style={{ padding: '40px 20px' }}>
      <p className="updated">Policy · how to report an error</p>
      <h1>Corrections</h1>

      <p style={{ maxWidth: '680px' }}>
        A sourced reference is only as good as its corrections. Every figure on this site is
        meant to be checkable, and a reader who finds one that does not hold up is doing the work
        a review would otherwise have to do.
      </p>

      <PageToc />

      <h2>How to report an error</h2>
      <p style={{ maxWidth: '680px' }}>
        Write to <a href={`mailto:${SITE.contact}`}>{SITE.contact}</a>. Three things are enough:
        the address of the page, the sentence or figure that is wrong, and a source that shows
        the right value — a datasheet, a standard, an official announcement. A link is worth more
        than a description.
      </p>

      <h2>What happens next</h2>
      <p style={{ maxWidth: '680px' }}>
        The claim is checked against its primary source. If the page is wrong, it is corrected.
        If the sources disagree, or a figure is ambiguous, the page says so instead of picking the
        convenient answer. Every message is read; a reply to each one, or a date by which a change
        is made, cannot be promised.
      </p>

      <h2>What gets corrected</h2>
      <ul>
        <li><b>Wrong numbers and units.</b> A capacity, a flow rate, a conversion that does not match its source.</li>
        <li><b>Outdated facts.</b> A product discontinued or renamed, a company acquired, a standard revised.</li>
        <li><b>Broken or misattributed sources.</b> A link that no longer opens, or one that does not say what the page claims it says.</li>
        <li><b>Wording that overreaches.</b> A sentence that states more than its source supports.</li>
      </ul>

      <h2>How changes are recorded</h2>
      <p style={{ maxWidth: '680px' }}>
        The site is built from a{' '}
        <a href="https://github.com/Friovia/guide-site" rel="noopener">public repository</a>, and
        its history is the record. Every page carries a last-modified date taken from that
        history, earlier versions remain readable, and no text is rewritten without a trace.
        Updates to the data are listed on the <a href="/changelog/">changelog</a>.
      </p>

      <h2>What will not be changed</h2>
      <p style={{ maxWidth: '680px' }}>
        Accurate, sourced information is not removed because a company objects to it. That
        includes information about {SITE.publisher}, the guide’s publisher. A correction has to
        come with a source: a press release that disagrees with a datasheet is a disagreement for
        the page to report, not a reason to drop the datasheet figure.
      </p>

      <h2>For company and PR teams</h2>
      <p style={{ maxWidth: '680px' }}>
        Send the same three things: the page, the claim, and a public source. New products and
        updated specifications are welcome when the manufacturer’s own page backs them. The same
        address handles <a href="/contact/">listings in the supply chain map</a>, which are free.
      </p>

      <h2>The rest of this section</h2>
      <AboutIndex current="/corrections" />
    </main>
  )
}
