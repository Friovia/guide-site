import { createFileRoute } from '@tanstack/react-router'
import { pageRoute, withFaq } from '~/lib/page'
import { PageToc } from '~/components/PageToc'
import { AboutIndex } from '~/components/AboutIndex'

const faqs = [
  {
    q: 'Does the Liquid Cooling Guide use cookies?',
    a: 'No. The site sets no cookies, and its server sends none.',
  },
  {
    q: 'Does the Liquid Cooling Guide track its visitors?',
    a: 'Not itself. The pages contain no analytics, advertising or tracking script. Requests for pages go to the hosting provider, requests for the typefaces go to Google Fonts, and requests for news cover images go to each publisher’s server.',
  },
  {
    q: 'Are the numbers typed into the calculators saved or sent anywhere?',
    a: 'No. The calculators and the rack configurator run in the browser. What a visitor types is not saved on this site and is not sent to it.',
  },
]

export const Route = createFileRoute('/privacy')({
  ...pageRoute({
    path: '/privacy',
    title: 'Privacy policy',
    description: 'What the Liquid Cooling Guide collects — no cookies, no tracking scripts, no forms — and what its host, Google Fonts and news publishers can see.',
    seo: { type: 'website' },
    webPage: { datePublished: '2026-12-09' },
    faq: faqs,
  }),
  component: withFaq(faqs, PrivacyPage),
})

function PrivacyPage() {
  return (
    <main className="container" style={{ padding: '40px 20px' }}>
      <p className="updated">Policy · what this site collects</p>
      <h1>Privacy</h1>

      <p style={{ maxWidth: '680px' }}>
        This site collects very little, so this page is short. It describes the site as it is
        today. If that changes, the change is noted on the <a href="/changelog/">changelog</a>.
      </p>

      <PageToc />

      <h2>What the site itself does</h2>
      <ul>
        <li><b>No cookies.</b> The site sets none, and its server sends none.</li>
        <li><b>No tracking.</b> These pages contain no analytics, advertising or tracking script.</li>
        <li><b>No forms, no accounts.</b> There is nothing to sign up for. The <a href="/engineering/">calculators</a> and the <a href="/playground/configurator/">rack configurator</a> run in the browser; the numbers a visitor types are not saved and not sent anywhere.</li>
        <li><b>One technical exception.</b> The site’s navigation code can store a single temporary flag in the browser’s session storage, to avoid reloading a page in a loop when a file fails to load. The flag holds no information about the visitor and disappears when the tab is closed.</li>
      </ul>

      <h2>What other parties can see</h2>
      <ul>
        <li><b>The host.</b> The pages are delivered by Cloudflare. Like any hosting provider, it processes each request — including the IP address and the browser type — to send the page and to protect the site.</li>
        <li><b>Fonts.</b> The typefaces are loaded from Google Fonts, so Google receives the requests for those files.</li>
        <li><b>News cover images.</b> The <a href="/news/">industry radar</a> shows publishers’ cover images. Each one is loaded from that publisher’s own server, which sees the request. The images are not copied to this site.</li>
        <li><b>Linked sites.</b> Pages link to manufacturers, standards bodies and news publishers. Those sites have their own policies.</li>
      </ul>

      <h2>Email</h2>
      <p style={{ maxWidth: '680px' }}>
        A message sent to the address on the <a href="/contact/">contact page</a> arrives with the
        sender’s address and whatever the message contains. Both are used to answer, and, for a
        correction or a listing, to do the check that was asked for. They are not added to a
        mailing list and are not passed on.
      </p>

      <h2>Visitor choices</h2>
      <p style={{ maxWidth: '680px' }}>
        Nothing has to be accepted to read this site. To avoid the font and image requests named
        above, block them in the browser; the pages work without them.
      </p>

      <h2>The rest of this section</h2>
      <AboutIndex current="/privacy" />
    </main>
  )
}
