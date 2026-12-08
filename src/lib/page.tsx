// Route factory: collapses the per-page boilerplate (seoHead + article/faq JSON-LD)
// into one spread. Every content route uses the same shape as its Nuxt original:
// useSeo → seoHead, useArticle → articleJsonLd, useFaq → faqJsonLd.
import type { FC } from 'react'
import { seoHead, articleJsonLd, faqJsonLd, jsonLdHead, type SeoOptions } from '~/lib/seo'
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
  faq?: { q: string; a: string }[]
  component: FC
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
    ...(o.faq ? [faqJsonLd(o.faq)] : []),
  ]
  return {
    head: () => ({
      ...seoHead({
        title: o.seo?.title ?? o.title,
        description: o.seo?.description ?? o.description,
        path: o.path,
        type: o.seo?.type,
      }),
      ...jsonLdHead(...nodes),
    }),
    // A page with questions prints them below its own content, from the same array.
    component: o.faq?.length
      ? () => <><o.component /><FaqSection faqs={o.faq} /></>
      : o.component,
  }
}
