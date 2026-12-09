import { createRootRoute, HeadContent, Scripts } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { jsonLdHead, organizationJsonLd, webSiteJsonLd } from '~/lib/seo'
import { AppShell } from '~/components/AppShell'
import { UiProvider, useLocaleCode } from '~/lib/i18n'
import { NotFoundPage } from '~/components/NotFound'
import appCss from '~/app.css?url'
// The two body typefaces are asked for before the stylesheet has been read, so they arrive with
// the first paint instead of swapping in later and moving the text.
import interUrl from '../../assets/fonts/inter-latin-wght.woff2?url'
import monoUrl from '../../assets/fonts/ibm-plex-mono-400-latin.woff2?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      {
        name: 'description',
        content: 'Independent technical reference on liquid cooling for micro data centers — formulas with live calculators, sourced data, industry radar.',
      },
    ],
    links: [
      // Fonts are fetched in CORS mode even from the same origin; the preload has to match.
      { rel: 'preload', as: 'font', type: 'font/woff2', href: interUrl, crossOrigin: 'anonymous' },
      { rel: 'preload', as: 'font', type: 'font/woff2', href: monoUrl, crossOrigin: 'anonymous' },
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
    ],
    // The site and its publisher, described once for every page; the pages' own nodes refer to
    // them by @id.
    ...jsonLdHead(webSiteJsonLd(), organizationJsonLd()),
  }),
  shellComponent: RootDocument,
  notFoundComponent: NotFoundPage,
})

function RootDocument({ children }: { children: ReactNode }) {
  // Locale from the first path segment (/es, /ar) — same probe app.vue used.
  const locale = useLocaleCode()
  const dir = locale === 'ar' ? 'rtl' : 'ltr'
  return (
    <html lang={locale === 'en' ? 'en' : locale} dir={dir}>
      <head>
        <HeadContent />
      </head>
      <body>
        <UiProvider>
          <AppShell>{children}</AppShell>
        </UiProvider>
        <Scripts />
      </body>
    </html>
  )
}
