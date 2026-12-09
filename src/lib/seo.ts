/**
 * SEO/GEO helpers — React port of composables/useSeo.ts (equivalent output, verified
 * against scripts/baseline). GEO emphasis: TechArticle + FAQPage schemas, dates.
 * In TanStack Router these feed route `head()` — SSG renders them into static HTML.
 */
export const SITE = {
  url: 'https://liquidcoolingguide.com',
  name: 'Liquid Cooling Guide',
  tagline: 'Independent guide to liquid cooling for micro data centers',
  /** The company that publishes the guide, and how its pages call the people who work on it.
   *  Spelled here once: the brand may be renamed, so pages import these instead of writing it. */
  publisher: 'Friovia',
  team: 'the Friovia team',
  publisherUrl: 'https://friovia.com',
  /** Where vendor listings and corrections go. */
  contact: 'vendors@liquidcoolingguide.com',
}

/**
 * The path that actually serves a page. Cloudflare Pages answers every non-root path
 * without a trailing slash with a 308 to the slashed form, so the slashed form is the
 * only URL that returns 200 — and the one canonical, og:url, the sitemap and JSON-LD
 * have to name. Until 2026-12-07 all of them named the unslashed form, which redirects;
 * Search Console showed Google overriding it and selecting the slashed URL itself.
 */
export function canonicalPath(path: string): string {
  if (path === '' || path === '/') return '/'
  return path.endsWith('/') ? path : `${path}/`
}

export const canonicalUrl = (path: string) => SITE.url + canonicalPath(path)

export interface SeoOptions {
  /** Search title, without the site name. */
  title: string
  description: string
  path: string
  /** Append " · Liquid Cooling Guide" (default). Off only when the title already is the site name. */
  brandSuffix?: boolean
  /** Open Graph type — 'website' for the home, hub and tool pages, 'article' otherwise. */
  type?: 'article' | 'website'
}

/** hreflang for the three routes that are translations of each other (en home ↔ es ↔ ar).
 *  The language menu is client-side, so without these the es/ar landings are reachable
 *  only through the sitemap. */
export function hreflangLinks(path: string): { rel: 'alternate'; hreflang: string; href: string }[] {
  const p = canonicalPath(path)
  if (p !== '/' && p !== '/es/' && p !== '/ar/') return []
  return [
    ['en', '/'],
    ['es', '/es'],
    ['ar', '/ar'],
    ['x-default', '/'],
  ].map(([hreflang, target]) => ({ rel: 'alternate' as const, hreflang, href: canonicalUrl(target as string) }))
}

/** head() fragment for page SEO — <title> is `${title} · ${SITE.name}`. */
export function seoHead(o: SeoOptions) {
  const url = canonicalUrl(o.path)
  const fullTitle = o.brandSuffix === false ? o.title : `${o.title} · ${SITE.name}`
  return {
    links: [{ rel: 'canonical', href: url }, ...hreflangLinks(o.path)],
    meta: [
      { title: fullTitle },
      { name: 'description', content: o.description },
      { property: 'og:title', content: fullTitle },
      { property: 'og:description', content: o.description },
      { property: 'og:type', content: o.type ?? 'article' },
      { property: 'og:url', content: url },
      { property: 'og:site_name', content: SITE.name },
      { property: 'og:image', content: `${SITE.url}/og-image.png` },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: fullTitle },
      { name: 'twitter:description', content: o.description },
    ],
  }
}

/** Article schema — freshness signals matter for both SEO and GEO. */
export function articleJsonLd(o: { path: string; title: string; description: string; datePublished?: string; dateModified?: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: o.title,
    description: o.description,
    url: canonicalUrl(o.path),
    datePublished: o.datePublished ?? '2026-09-09',
    dateModified: o.dateModified ?? '2026-09-09',
    author: { '@type': 'Organization', name: SITE.name, url: SITE.url },
    publisher: { '@type': 'Organization', name: SITE.name, url: SITE.url },
  }
}

export type WebPageType = 'WebPage' | 'AboutPage' | 'ContactPage'

/** The information pages (about, methodology, corrections, contact, privacy, terms) are not
 *  TechArticles. Their dates come from data/page-dates.json the same way the articles' do. */
export function webPageJsonLd(o: {
  path: string
  title: string
  description: string
  type?: WebPageType
  datePublished?: string
  dateModified?: string
  /** The page's subject, when schema.org asks for one (ContactPage → the organization to contact). */
  mainEntity?: Record<string, unknown>
}) {
  return {
    '@context': 'https://schema.org',
    '@type': o.type ?? 'WebPage',
    name: o.title,
    description: o.description,
    url: canonicalUrl(o.path),
    ...(o.mainEntity ? { mainEntity: o.mainEntity } : {}),
    ...(o.datePublished ? { datePublished: o.datePublished } : {}),
    ...(o.dateModified ? { dateModified: o.dateModified } : {}),
    isPartOf: { '@type': 'WebSite', name: SITE.name, url: SITE.url },
    publisher: { '@type': 'Organization', name: SITE.publisher, url: SITE.publisherUrl },
  }
}

/** FAQ schema — question phrasing matches real user queries (LLMs favor Q&A structure). */
export function faqJsonLd(faqs: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(f => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }
}

/** head() fragment carrying JSON-LD nodes — one <script> per node, each wrapping the
 * node in an array, byte-compatible with the Vue useJsonLd calls it replaces. */
export function jsonLdHead(...nodes: Record<string, unknown>[]) {
  return {
    scripts: nodes.map(n => ({ type: 'application/ld+json', children: JSON.stringify([n]) })),
  }
}

/** Sitewide WebSite schema (the old app.vue used useJsonLd once globally — kept neutral on purpose).
 *  The publisher carries the contact address because Cloudflare rewrites every mailto link in the
 *  HTML: readers without scripts, crawlers and AI assistants see "[email protected]" there. */
export function webSiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE.name,
    url: SITE.url,
    publisher: { '@type': 'Organization', name: SITE.name, url: SITE.url, email: SITE.contact },
  }
}
