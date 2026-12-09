/**
 * SEO/GEO helpers — React port of composables/useSeo.ts (equivalent output, verified
 * against scripts/baseline). GEO emphasis: TechArticle + FAQPage schemas, dates.
 * In TanStack Router these feed route `head()` — SSG renders them into static HTML.
 */
import nav from '~/data/nav.json'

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
  /** The page's name in its breadcrumb trail when the page's heading differs from its search
   *  title (a vendor profile is listed as "Vertiv liquid cooling profile", named "Vertiv"). */
  trailName?: string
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

// ---- identities ----
// The site and its publisher are each described once per page, in the document head, and
// referred to from every other node by @id. Until 2026-12-09 each article carried its own two
// copies of the publisher as inline objects, none of them linked to anything outside the site.
export const WEBSITE_ID = `${SITE.url}/#website`
export const ORGANIZATION_ID = `${SITE.url}/#organization`

/** The company behind the guide. `sameAs` names its one public profile today, the GitHub
 *  organization; the brand's own social accounts do not exist yet. The contact address sits
 *  here because Cloudflare rewrites every mailto link in the HTML: readers without scripts,
 *  crawlers and AI assistants see "[email protected]" there. */
export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: SITE.publisher,
    url: SITE.publisherUrl,
    sameAs: ['https://github.com/Friovia'],
    contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: SITE.contact, availableLanguage: 'English' },
  }
}

/** Sitewide WebSite schema (the old app.vue used useJsonLd once globally — kept neutral on purpose). */
export function webSiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SITE.name,
    url: SITE.url,
    inLanguage: 'en',
    publisher: { '@id': ORGANIZATION_ID },
  }
}

// ---- breadcrumbs ----
// The two places in the site where pages sit under a page rather than beside one.
const PARENT_PAGE: { under: string; path: string; name: string }[] = [
  { under: '/supply-chain/', path: '/supply-chain', name: 'Supply chain map' },
  { under: '/playground/', path: '/playground', name: 'Playground' },
]

/** Home › [the page's section page] › the page. A page's name is its title in the navigation
 *  list when it has one, which is how the sidebar and the trail always agree. */
export function breadcrumbJsonLd(path: string, title: string) {
  const p = canonicalPath(path)
  const listed = nav.sections.flatMap(s => s.items).find(it => canonicalPath(it.path) === p)
  const crumbs = [{ name: 'Home', item: `${SITE.url}/` }]
  for (const parent of PARENT_PAGE) {
    if (p !== parent.path + '/' && p.startsWith(parent.under)) crumbs.push({ name: parent.name, item: canonicalUrl(parent.path) })
  }
  crumbs.push({ name: listed?.title ?? title, item: canonicalUrl(path) })
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.item })),
  }
}

// ---- pages ----
/** Article schema — freshness signals matter for both SEO and GEO. */
export function articleJsonLd(o: { path: string; title: string; description: string; datePublished?: string; dateModified?: string }) {
  const url = canonicalUrl(o.path)
  return {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    '@id': `${url}#article`,
    headline: o.title,
    description: o.description,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    datePublished: o.datePublished ?? '2026-09-09',
    dateModified: o.dateModified ?? '2026-09-09',
    inLanguage: 'en',
    author: { '@id': ORGANIZATION_ID },
    publisher: { '@id': ORGANIZATION_ID },
    isPartOf: { '@id': WEBSITE_ID },
  }
}

export type WebPageType = 'WebPage' | 'AboutPage' | 'ContactPage'

/** The information pages (about, methodology, corrections, contact, privacy, terms) are not
 *  TechArticles, and the Spanish and Arabic landings are translated pages. Their dates come
 *  from data/page-dates.json the same way the articles' do. */
export function webPageJsonLd(o: {
  path: string
  title: string
  description: string
  type?: WebPageType
  /** BCP 47 code of the page's language; the site's own pages are English. */
  inLanguage?: string
  datePublished?: string
  dateModified?: string
  /** The page's subject, when schema.org asks for one (ContactPage → the organization to contact). */
  mainEntity?: Record<string, unknown>
}) {
  const url = canonicalUrl(o.path)
  return {
    '@context': 'https://schema.org',
    '@type': o.type ?? 'WebPage',
    '@id': url,
    name: o.title,
    description: o.description,
    url,
    inLanguage: o.inLanguage ?? 'en',
    isPartOf: { '@id': WEBSITE_ID },
    publisher: { '@id': ORGANIZATION_ID },
    // The about page is about the guide and the company that publishes it.
    ...(o.type === 'AboutPage' ? { about: [{ '@id': WEBSITE_ID }, { '@id': ORGANIZATION_ID }] } : {}),
    ...(o.mainEntity ? { mainEntity: o.mainEntity } : {}),
    ...(o.datePublished ? { datePublished: o.datePublished } : {}),
    ...(o.dateModified ? { dateModified: o.dateModified } : {}),
  }
}

/** The glossary as a set of defined terms. Every term and definition is printed in the page's
 *  own table, at the anchor given here. */
export function glossaryJsonLd(terms: { term: string; definition: string; anchor: string }[]) {
  const url = canonicalUrl('/glossary')
  return {
    '@context': 'https://schema.org',
    '@type': 'DefinedTermSet',
    '@id': `${url}#glossary`,
    name: 'Glossary of liquid cooling terms',
    url,
    inLanguage: 'en',
    hasDefinedTerm: terms.map(t => ({ '@type': 'DefinedTerm', name: t.term, description: t.definition, url: `${url}#${t.anchor}` })),
  }
}

/** The supply-chain report's company list as a dataset, with the CSV the page offers for download. */
export function datasetJsonLd(o: {
  name: string
  description: string
  datePublished: string
  dateModified: string
  /** ISO 8601 interval the data covers. */
  temporalCoverage: string
  csvUrl: string
  csvName: string
  columns: string[]
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    '@id': `${canonicalUrl('/supply-chain/report-2026')}#dataset`,
    name: o.name,
    description: o.description,
    url: canonicalUrl('/supply-chain/report-2026'),
    creator: { '@id': ORGANIZATION_ID },
    publisher: { '@id': ORGANIZATION_ID },
    datePublished: o.datePublished,
    dateModified: o.dateModified,
    temporalCoverage: o.temporalCoverage,
    spatialCoverage: { '@type': 'Place', name: 'Worldwide' },
    license: 'https://creativecommons.org/licenses/by-sa/4.0/',
    isAccessibleForFree: true,
    keywords: ['liquid cooling', 'data center', 'supply chain'],
    variableMeasured: o.columns,
    distribution: [{ '@type': 'DataDownload', name: o.csvName, encodingFormat: 'text/csv', contentUrl: o.csvUrl }],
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

/** The head of one page: its search tags, its place in the site, and its own structured data.
 *  The breadcrumb is written here rather than in seoHead() because `head()` options are
 *  merged by spreading, and a later spread carrying `scripts` replaces an earlier one's. */
export function pageHead(o: SeoOptions, ...nodes: Record<string, unknown>[]) {
  return {
    ...seoHead(o),
    ...jsonLdHead(...(canonicalPath(o.path) === '/' ? [] : [breadcrumbJsonLd(o.path, o.trailName ?? o.title)]), ...nodes),
  }
}
