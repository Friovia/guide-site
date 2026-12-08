// Not-found page body. Used by the root route's notFoundComponent (unknown URLs reached by
// client-side navigation, and any unknown address once /404.html hydrates) and by /404,
// which scripts/build.mjs turns into /404.html — the file Cloudflare Pages serves with a
// real 404 status for any path that matches no page.
import { useEffect } from 'react'
import { Link } from '@tanstack/react-router'

const TITLE = 'Page not found · Liquid Cooling Guide'

export function NotFoundPage() {
  // No route matches an unknown address, so after hydration the head holds only the root
  // route's tags: the title the static 404.html carried is dropped. Put both back.
  useEffect(() => {
    document.title = TITLE
    if (!document.querySelector('meta[name="robots"]')) {
      const robots = document.createElement('meta')
      robots.name = 'robots'
      robots.content = 'noindex'
      document.head.appendChild(robots)
    }
  }, [])

  return (
    <main className="container" style={{ padding: '40px 20px' }}>
      <h1>404</h1>
      <p>This page does not exist — the sidebar map lists every page on the site.</p>
      <p>
        Start from the <Link to="/">home page</Link>, the <Link to="/what-is-liquid-cooling/">guide</Link> or the{' '}
        <Link to="/supply-chain/">supply chain map</Link>.
      </p>
    </main>
  )
}
