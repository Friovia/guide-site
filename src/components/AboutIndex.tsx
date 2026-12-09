// Ruled index rows for the other pages of the "About this site" section. nav.json is the
// source, so a page added there appears here without touching the six pages.
import nav from '~/data/nav.json'
import { canonicalPath } from '~/lib/seo'

export function AboutIndex({ current }: { current: string }) {
  const items = (nav.sections.find(s => s.id === 'about')?.items ?? []).filter(it => it.path !== current)
  if (!items.length) return null
  return (
    <div className="idx">
      {items.map(it => (
        <a key={it.path} href={canonicalPath(it.path)} className="idx-row">
          <span className="idx-title">{it.title}</span>
          <span className="idx-desc">{it.desc}</span>
          <span className="idx-arrow">→</span>
        </a>
      ))}
    </div>
  )
}
