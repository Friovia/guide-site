// Build wrapper — workaround for TanStack/router#6602: `vite build` with prerender
// can hang forever AFTER all pages are written (SSR stream timeout never fires).
// Strategy: run vite build; once output goes quiet for 90s AND dist/client exists,
// force a clean exit. Hard timeout 15 min => real failure.
//
// Also owns three build-time steps: the sitemap (generated from the data layer before vite
// runs), the files derived from the profile and directory layers (data/vendor-profiles-index.json,
// data/counts.json, public/data/profiles/ — see gen-derived-data.mjs) and the 404 page
// (Cloudflare Pages serves /404.html with a real 404 status for
// any path that matches no file; without it every unknown URL — including the retired
// /zh pages — answered 200 with the app shell, which Search Console kept as soft 404s).
import { spawn } from 'node:child_process'
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import './gen-sitemap.mjs'
import './gen-derived-data.mjs'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))

// /404 (src/routes/404.tsx) is prerendered to 404/index.html; move it to /404.html and drop
// the folder so /404/ itself is not an address. The route sets its own title and noindex;
// both are added here only if a build ever drops them.
function finish404Page() {
  const src = path.join(root, 'dist', 'client', '404', 'index.html')
  const dir = path.join(root, 'dist', 'client', '404')
  if (!existsSync(src)) {
    console.warn('[build.mjs] dist/client/404/index.html not found — unknown paths will not return a real 404')
    return
  }
  let html = readFileSync(src, 'utf8')
  if (!/<title>/.test(html)) html = html.replace('</head>', '<title>Page not found · Liquid Cooling Guide</title></head>')
  if (!/name="robots"/.test(html)) html = html.replace('</head>', '<meta name="robots" content="noindex"></head>')
  writeFileSync(path.join(root, 'dist', 'client', '404.html'), html)
  rmSync(dir, { recursive: true, force: true })
  console.log('[build.mjs] 404.html written')
}

function exit(code) {
  if (code === 0) finish404Page()
  process.exit(code)
}

const child = spawn('vite', ['build'], { cwd: root, shell: true, stdio: ['ignore', 'pipe', 'pipe'] })

let lastOutput = Date.now()
let sawPrerenderDone = false
let timer = null

const bump = (data) => {
  const s = String(data)
  lastOutput = Date.now()
  if (/prerender|dist\/client|building|built/i.test(s)) {
    if (/rendered|complete|done/i.test(s)) sawPrerenderDone = true
    process.stdout.write(s)
  } else {
    process.stdout.write(s)
  }
}
child.stdout.on('data', bump)
child.stderr.on('data', bump)
child.on('exit', (code) => {
  clearTimeout(timer)
  exit(code ?? 1)
})

timer = setInterval(() => {
  const quiet = Date.now() - lastOutput
  const out = existsSync(path.join(root, 'dist', 'client'))
  if (quiet > 90_000 && out) {
    console.log('\n[build.mjs] output quiet for 90s with dist/client present — forcing exit (issue #6602 workaround)')
    clearTimeout(timer)
    child.kill('SIGKILL')
    exit(0)
  }
  if (quiet > 15 * 60_000) {
    console.error('[build.mjs] hard timeout — no dist/client output')
    clearTimeout(timer)
    child.kill('SIGKILL')
    exit(1)
  }
}, 10_000)
