import { createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'

export function getRouter() {
  // Links carry the trailing slash: it is the address the host serves (the unslashed form
  // answers 308) and the one canonical, sitemap and llms.txt name. `to` values name that
  // address too (the router's types reject the unslashed spelling); nav.json paths are plain
  // strings and get the slash added here.
  const router = createRouter({ routeTree, defaultPreload: 'intent', trailingSlash: 'always' })
  return router
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
