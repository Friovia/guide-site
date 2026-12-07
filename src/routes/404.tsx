// The 404 page. Prerendered to 404/index.html and moved to /404.html by scripts/build.mjs,
// so that unknown addresses — including the /zh pages retired on 2026-11-09 — answer with a
// real 404 status. Before this, they returned 200 with the app shell and Search Console kept
// them as soft 404s. Noindex, never in the sitemap, never linked.
import { createFileRoute } from '@tanstack/react-router'
import { seoHead } from '~/lib/seo'
import { NotFoundPage } from '~/components/NotFound'

// Same title NotFoundPage restores after hydration (src/components/NotFound.tsx).
const seo = seoHead({
  title: 'Page not found',
  description: 'This page does not exist. Start from the home page of the Liquid Cooling Guide.',
  path: '/404',
  type: 'website',
})

export const Route = createFileRoute('/404')({
  // No canonical: this file is served for every unknown address, so there is no canonical to name.
  head: () => ({ ...seo, links: seo.links.filter(l => l.rel !== 'canonical'), meta: [...seo.meta, { name: 'robots', content: 'noindex' }] }),
  component: NotFoundPage,
})
