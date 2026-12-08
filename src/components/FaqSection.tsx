// Questions and answers, printed at the end of a page from the same array that feeds its
// FAQPage structured data (pageRoute's `faq`), so the markup and the page can never diverge.
// Until 2026-12-08 the site's questions lived in the structured data alone; Google's rules
// only cover markup whose content the reader can see.
// Rendered after the page's <main>, so it does not enter the page's own flow; heading
// numbering continues from the page (the counter is reset on .content).
export function FaqSection({ faqs, title = 'Questions and answers', pad = 20 }: {
  faqs?: { q: string, a: string }[]
  title?: string
  /** Horizontal padding in px, to line up with the page's own <main>. */
  pad?: number
}) {
  if (!faqs?.length) return null
  return (
    <section className="faq container" aria-label={title} style={{ padding: `0 ${pad}px 10px` }}>
      <h2>{title}</h2>
      {faqs.map(f => (
        <details key={f.q}>
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}
    </section>
  )
}
