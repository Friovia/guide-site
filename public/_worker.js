// Cloudflare Pages runs this for every request (advanced mode: a _worker.js in the output
// root). It has one job. www.liquidcoolingguide.com is a second custom domain of this
// project and used to serve the whole site a second time; Search Console then took
// https://www.liquidcoolingguide.com/news/ as the canonical address of the news page.
// Pages' _redirects file cannot redirect across hosts and a zone Redirect Rule needs
// permissions this site's tooling does not have, so the redirect lives here.
// Every other request is handed to Pages unchanged: assets, _redirects and 404.html
// behave exactly as on a static project.
const WWW = 'www.liquidcoolingguide.com'
const APEX = 'liquidcoolingguide.com'

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.hostname === WWW) {
      url.hostname = APEX
      return Response.redirect(url.toString(), 301)
    }
    return env.ASSETS.fetch(request)
  },
}
