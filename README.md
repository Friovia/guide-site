# Liquid Cooling Guide

**Live site: [liquidcoolingguide.com](https://liquidcoolingguide.com/)** — an independent,
sourced reference on liquid cooling for micro data centers.

**The liquid-cooling gobyexample — structured, visual, sourced.** Now on React:
TanStack Start (SSG prerender to `dist/client`) + Vite 8 + Tailwind v4 (no preflight —
site tokens live in `assets/css/main.css`). Ported 1:1 from the Nuxt original on
2026-11-14; URLs, data layer (`data/*.json`) and the SEO head output are verified
against the production baseline (`scripts/migrate-baseline.mjs --diff`).


## What's inside

- **[Formula handbook](https://liquidcoolingguide.com/engineering/)** ×11 — flow rate, heat capture, derating, floor loading… each with a worked example and an in-browser calculator
- **[Supply-chain map](https://liquidcoolingguide.com/supply-chain/)** — 355 companies across 18 segments, every row linked to its source; the [2026 report](https://liquidcoolingguide.com/supply-chain/report-2026/) counts the directory
- **[Playground](https://liquidcoolingguide.com/playground/)** — a kernel-driven [rack configurator](https://liquidcoolingguide.com/playground/configurator/), derating simulator, rack builder, room-load calculator, animated coolant loop
- **[SS 726:2026 deep dive](https://liquidcoolingguide.com/ss726-liquid-cooling-standard/)** — Singapore's tropical liquid cooling standard, explained from the official preview and launch release
- **Industry radar** — daily auto-fetched news with real article covers, plus a curated milestone timeline; feed at [`/newsfeed.xml`](https://liquidcoolingguide.com/newsfeed.xml)
- **Physics kernel (vendored)** — interactive pages import the solvers of our open [simulation kernel](https://github.com/Friovia/simulation); every vendor run is parity-tested against the kernel's golden vectors (`pnpm vendor:sim`)

## Editing discipline

Only manufacturer pages, spec sheets and trade press. Unverifiable data is marked ❌, never invented. Data-layer freshness is versioned in `data/meta.json` and surfaces on the homepage status bar.

## License

- **Code** — Apache-2.0, see [LICENSE](./LICENSE)
- **Site content** (articles, data text) — CC BY-SA 4.0, see [LICENSE-CONTENT.md](./LICENSE-CONTENT.md)
- Third-party photographs keep their own licenses (see site CREDITS)

## Maintenance

```bash
pnpm install
pnpm dev          # http://localhost:3211
pnpm typecheck    # tsc --noEmit (CI runs this before the build)
pnpm generate     # nav/sitemap/llms gate + configurator parity + static build
```

Adding a page is a three-piece set — a route file under `src/routes/`, `data/nav.json`, `public/llms.txt` (the sitemap is generated from the data layer at build time) — and the build fails if they drift out of sync. The news radar runs itself: `.github/workflows/news.yml` fetches daily and commits only when something changed.
