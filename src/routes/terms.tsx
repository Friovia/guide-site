import { createFileRoute } from '@tanstack/react-router'
import { pageRoute, withFaq } from '~/lib/page'
import { SITE } from '~/lib/seo'
import { PageToc } from '~/components/PageToc'
import { AboutIndex } from '~/components/AboutIndex'

const faqs = [
  {
    q: 'Can I reuse content from the Liquid Cooling Guide?',
    a: `Yes. The text, tables and data are published under CC BY-SA 4.0: they may be reused and adapted, including commercially, as long as the guide is credited and the adaptation is released under the same license. Credit: “Liquid Cooling Guide (liquidcoolingguide.com), published by ${SITE.publisher} — CC BY-SA 4.0”.`,
  },
  {
    q: 'Is the Liquid Cooling Guide’s code open source?',
    a: 'Yes. The site’s code and the physics kernel behind the rack configurator are published under the Apache License 2.0 on GitHub.',
  },
  {
    q: 'Are the Liquid Cooling Guide’s calculators a substitute for an engineer?',
    a: 'No. They are first-order models built to frame a question and check a quote. A deployment needs a qualified engineer’s design and the manufacturer’s documentation.',
  },
]

export const Route = createFileRoute('/terms')({
  ...pageRoute({
    path: '/terms',
    title: 'Terms of use',
    description: 'The terms for using the Liquid Cooling Guide: the content license (CC BY-SA 4.0), the code license (Apache-2.0), no warranty, and what the calculators are for.',
    seo: { type: 'website' },
    webPage: { datePublished: '2026-12-09' },
    faq: faqs,
  }),
  component: withFaq(faqs, TermsPage),
})

function TermsPage() {
  return (
    <main className="container" style={{ padding: '40px 20px' }}>
      <p className="updated">Terms · license and limits</p>
      <h1>Terms of use</h1>

      <p style={{ maxWidth: '680px' }}>
        These terms are kept short on purpose. By using the site, a reader agrees to them. If
        something here is unclear, write to <a href={`mailto:${SITE.contact}`}>{SITE.contact}</a>.
      </p>

      <PageToc />

      <h2>What you may do with the content</h2>
      <p style={{ maxWidth: '680px' }}>
        Read, link to, quote and share. The guide’s text, glossary definitions, tables and data
        are published under the Creative Commons Attribution-ShareAlike 4.0 International license
        (CC BY-SA 4.0). They may be reused and adapted, including commercially, as long as the
        guide is credited and the adaptation is released under the same license. Credit:
        “Liquid Cooling Guide (liquidcoolingguide.com), published by {SITE.publisher} — CC BY-SA
        4.0”. Quoting its engineering conclusions is welcome and needs the same credit.
      </p>
      <p style={{ maxWidth: '680px' }}>
        News cover images belong to their publishers. Product names and trademarks belong to
        their owners and are used only to identify them.
      </p>

      <h2>The code</h2>
      <p style={{ maxWidth: '680px' }}>
        The site’s code and the physics kernel behind the rack configurator are published under
        the Apache License 2.0, in the{' '}
        <a href="https://github.com/Friovia/guide-site" rel="noopener">guide-site</a> and{' '}
        <a href="https://github.com/Friovia/simulation" rel="noopener">simulation</a> repositories
        on GitHub.
      </p>

      <h2>No warranty</h2>
      <p style={{ maxWidth: '680px' }}>
        The guide is provided as is, without warranty of any kind. Product figures come from
        manufacturers and can change without notice; standards are revised; a page can be out of
        date. Check a figure against the source linked beside it before relying on it. To the
        extent the law allows, the publisher is not liable for loss arising from decisions made on
        the basis of the guide.
      </p>

      <h2>The calculators</h2>
      <p style={{ maxWidth: '680px' }}>
        The calculators are first-order models built to frame a question and check a quote. Their
        results depend on the assumptions stated on their pages. They are not a design, not a
        load calculation for a permit, and not a substitute for a qualified engineer’s review.
      </p>

      <h2>Third-party links</h2>
      <p style={{ maxWidth: '680px' }}>
        Pages link to manufacturers, standards bodies and news publishers. The guide is not
        responsible for the content of those sites or for their practices.
      </p>

      <h2>Changes to these terms</h2>
      <p style={{ maxWidth: '680px' }}>
        Content may be changed or removed. The license terms in force when content was copied
        continue to apply to that copy. Changes to this page are visible in the site’s{' '}
        <a href="https://github.com/Friovia/guide-site" rel="noopener">public version history</a>.
      </p>

      <h2>The rest of this section</h2>
      <AboutIndex current="/terms" />
    </main>
  )
}
