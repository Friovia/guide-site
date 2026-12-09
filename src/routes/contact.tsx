import { createFileRoute } from '@tanstack/react-router'
import { pageRoute, withFaq } from '~/lib/page'
import { SITE } from '~/lib/seo'
import { PageToc } from '~/components/PageToc'
import { AboutIndex } from '~/components/AboutIndex'

// The address is written in the body of the page, not in the answers: the host encodes every
// address in the HTML it serves, and an answer would then differ from its structured data.
const faqs = [
  {
    q: 'How can a company get listed in the Liquid Cooling Guide?',
    a: 'Write to the address on this page with the company name, the headquarters country, the segment, a one-line description of its liquid-cooling role, the official site address and a source that verifies the claim. Listings are free and editorially reviewed; writing does not guarantee inclusion, and a listing is not an endorsement.',
  },
  {
    q: 'Is there a phone number or office address for the Liquid Cooling Guide?',
    a: 'No. The guide publishes a single email address, which reaches the team that writes and maintains the site.',
  },
  {
    q: 'Does the Liquid Cooling Guide offer engineering consulting?',
    a: 'No. The guide is a reference, not a consultancy, and the team does not answer site-specific design questions by email. Its calculators are first-order models; a deployment needs a qualified engineer.',
  },
]

export const Route = createFileRoute('/contact')({
  ...pageRoute({
    path: '/contact',
    title: 'Contact the Liquid Cooling Guide',
    description: 'How to reach the Liquid Cooling Guide: vendor listings, corrections, translation help and press. One address for everything; listings are free.',
    seo: { type: 'website' },
    webPage: {
      type: 'ContactPage',
      datePublished: '2026-12-09',
      // Machine-readable copy of what the page shows, for readers that cannot decode the link.
      mainEntity: {
        '@type': 'Organization',
        name: SITE.publisher,
        url: SITE.publisherUrl,
        contactPoint: { '@type': 'ContactPoint', email: SITE.contact, contactType: 'customer support', availableLanguage: 'English' },
      },
    },
    faq: faqs,
  }),
  component: withFaq(faqs, ContactPage),
})

function ContactPage() {
  return (
    <main className="container" style={{ padding: '40px 20px' }}>
      <p className="updated">Contact · one address for everything</p>
      <h1>Contact</h1>

      <p style={{ maxWidth: '680px' }}>
        The guide has one public address, and it reaches the team that writes and maintains the
        site: <a href={`mailto:${SITE.contact}`}>{SITE.contact}</a>.
      </p>

      <PageToc />

      <h2>What to include</h2>
      <figure className="fig">
        <table>
          <thead>
            <tr><th>You are writing about</th><th>Include</th></tr>
          </thead>
          <tbody>
            <tr><td>A company listing</td><td>Company name, headquarters country, segment, a one-line description of its liquid-cooling role, the official site address, and a source that verifies the claim</td></tr>
            <tr><td>An error</td><td>The page address, the sentence or figure, and the source that shows it is wrong</td></tr>
            <tr><td>A translation</td><td>The language you can help with. The guide is written in English, with landing pages in Spanish and Arabic</td></tr>
            <tr><td>Press</td><td>What you are writing and your deadline</td></tr>
            <tr><td>A cooling project</td><td>The guide itself does not sell or design cooling systems; for a cabinet, the publisher’s site is <a href={SITE.publisherUrl} rel="noopener">{SITE.publisherUrl.replace('https://', '')}</a></td></tr>
          </tbody>
        </table>
        <figcaption><b>Listings are free.</b> Writing does not guarantee inclusion, and inclusion is not an endorsement.</figcaption>
      </figure>

      <h2>What to expect</h2>
      <p style={{ maxWidth: '680px' }}>
        Every message is read. A reply to each one cannot be promised. Addresses are not added to
        a mailing list and are not passed on; the <a href="/privacy/">privacy page</a> describes
        what happens to an email.
      </p>

      <h2>Before you write</h2>
      <ul>
        <li><b>For an error</b>, the <a href="/corrections/">corrections page</a> explains what happens after you write.</li>
        <li><b>For a listing</b>, the <a href="/methodology/">methodology page</a> explains what counts as evidence.</li>
        <li><b>For a company’s current entry</b>, the <a href="/supply-chain/">supply chain map</a> lists every company and links its profile.</li>
      </ul>

      <h2>The rest of this section</h2>
      <AboutIndex current="/contact" />
    </main>
  )
}
