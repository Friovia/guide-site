// Cloudflare Pages runs this for every request (advanced mode: a _worker.js in the output
// root). It has two jobs.
//
// 1. www.liquidcoolingguide.com is a second custom domain of this project and used to serve
//    the whole site a second time; Search Console then took
//    https://www.liquidcoolingguide.com/news/ as the canonical address of the news page.
//    Pages' _redirects file cannot redirect across hosts and a zone Redirect Rule needs
//    permissions this site's tooling does not have, so the redirect lives here.
//
// 2. Files under /assets/ carry a content hash in their name (index-BfWUD0DN.js), so a copy a
//    browser has cached can never go stale. Pages serves them with "max-age=14400,
//    must-revalidate" — four hours, then every revisit asks the server again. They are marked
//    here as cacheable for a year. (_headers is not reliable in this mode, so the header is set
//    on the response itself.) Everything else is handed to Pages unchanged: assets, _redirects
//    and 404.html behave exactly as on a static project.
const WWW = 'www.liquidcoolingguide.com'
const APEX = 'liquidcoolingguide.com'
const IMMUTABLE = 'public, max-age=31536000, immutable'

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.hostname === WWW) {
      url.hostname = APEX
      return Response.redirect(url.toString(), 301)
    }
    const response = await env.ASSETS.fetch(request)
    // 206: a range request, answered with part of the same immutable file.
    if (url.pathname.startsWith('/assets/') && (response.status === 200 || response.status === 206)) {
      const headers = new Headers(response.headers)
      headers.set('Cache-Control', IMMUTABLE)
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      })
    }
    return response
  },
}
