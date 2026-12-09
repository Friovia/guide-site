// Route factory: collapses the per-page boilerplate (seoHead + article/faq JSON-LD)
// into one spread. Every content route uses the same shape as its Nuxt original:
// useSeo → seoHead, useArticle → articleJsonLd, useFaq → faqJsonLd.
import type { FC } from 'react'
import { articleJsonLd, webPageJsonLd, faqJsonLd, pageHead, type SeoOptions, type WebPageType } from '~/lib/seo'
import { latest, pageDate } from '~/lib/page-dates'
import { FaqSection } from '~/components/FaqSection'

export function pageRoute(o: {
  path: string
  title: string
  description: string
  /** What search engines show. Defaults to title/description; the visible page never reads it.
   *  Search engines cut titles near 60 characters and descriptions near 160 — the article
   *  headline and lead can stay as long as the page needs. */
  seo?: { title?: string; description?: string; type?: SeoOptions['type'] }
  article?: { title: string; description: string; datePublished?: string; dateModified?: string }
  /** Information pages (about, corrections, contact, privacy, terms): a WebPage-type node
   *  instead of a TechArticle, named and described like the page itself. */
  webPage?: { type?: WebPageType; datePublished?: string; dateModified?: string; mainEntity?: Record<string, unknown> }
  faq?: { q: string, a: string }[]
  /** Further structured data for this page alone — the glossary's terms, the report's dataset. */
  jsonLd?: Record<string, unknown>[]
  /** The page's name in its breadcrumb trail when its heading differs from its search title. */
  trailName?: string
}) {
  const dates = pageDate(o.path)
  const nodes = [
    ...(o.article ? [articleJsonLd({
      path: o.path,
      ...o.article,
      datePublished: o.article.datePublished ?? dates.published,
      // Never older than the last commit that touched the page (data/page-dates.json).
      dateModified: latest(o.article.dateModified, dates.modified),
    })] : []),
    ...(o.webPage ? [webPageJsonLd({
      path: o.path,
      title: o.title,
      description: o.description,
      type: o.webPage.type,
      datePublished: o.webPage.datePublished ?? dates.published,
      dateModified: latest(o.webPage.dateModified, dates.modified),
      mainEntity: o.webPage.mainEntity,
    })] : []),
    ...(o.faq ? [faqJsonLd(o.faq)] : []),
    ...(o.jsonLd ?? []),
  ]
  return {
    head: () => pageHead({
      title: o.seo?.title ?? o.title,
      description: o.seo?.description ?? o.description,
      path: o.path,
      type: o.seo?.type,
      trailName: o.trailName,
    }, ...nodes),
  }
}

/** A page's component followed by its questions — the same array that feeds the FAQPage
 *  structured data, so the markup and the page can never diverge. A route passes the result as
 *  its `component` property: `component: withFaq(faqs, Page)`, or the page itself when it has
 *  no questions.
 *
 *  The component has to be written there, not inside `...pageRoute()`. The router's code
 *  splitter moves a page's component out of the main script only when it can see the route's
 *  `component` property; one hidden in a spread is invisible to it, and until 2026-12-09 that
 *  kept every page's component — and whatever it imported — in the script every page loaded. */
export function withFaq(faq: { q: string, a: string }[] | undefined, Page: FC): FC {
  if (!faq?.length) return Page
  return () => <><Page /><FaqSection faqs={faq} /></>
}
