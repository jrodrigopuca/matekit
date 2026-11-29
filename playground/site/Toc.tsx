// Índice "On this page" (D12): al costado desde 1200 px, pegado arriba y con la sección actual
// marcada; debajo, un <details> plegado después del encabezado. Las entradas salen de los mismos
// datos que la página dibuja (sectionsOf), así que no se desincronizan.
import { useEffect, useState } from 'react'
import { sectionHref, usePage } from './page-context.ts'

export interface TocEntry {
  id: string
  title: string
  level: 2 | 3
}

/** La sección visible más arriba, con un IntersectionObserver sobre los ids del índice. */
function useCurrentSection(entries: readonly TocEntry[]) {
  const [current, setCurrent] = useState<string | null>(null)
  useEffect(() => {
    const visible = new Map<string, boolean>()
    const els = entries.map((e) => document.getElementById(e.id)).filter((el): el is HTMLElement => !!el)
    if (els.length === 0) return
    const io = new IntersectionObserver(
      (records) => {
        for (const r of records) visible.set(r.target.id, r.isIntersecting)
        const first = els.find((el) => visible.get(el.id))
        if (first) setCurrent(first.id)
      },
      // Debajo de la cabecera pegada (64 px) y hasta el 40 % de la ventana.
      { rootMargin: '-72px 0px -60% 0px' },
    )
    for (const el of els) io.observe(el)
    return () => io.disconnect()
  }, [entries])
  return current
}

function TocList({ entries, current }: { entries: readonly TocEntry[]; current: string | null }) {
  const page = usePage()
  return (
    <ul className="site-toc-list">
      {entries.map((e) => (
        <li key={e.id} data-level={e.level}>
          <a href={sectionHref(page.id, e.id)} aria-current={current === e.id ? 'location' : undefined}>
            {e.title}
          </a>
        </li>
      ))}
    </ul>
  )
}

export function TocSide({ entries }: { entries: readonly TocEntry[] }) {
  const current = useCurrentSection(entries)
  return (
    <nav className="site-toc-side" aria-label="On this page">
      <p className="site-toc-title">On this page</p>
      <TocList entries={entries} current={current} />
    </nav>
  )
}

export function TocInline({ entries }: { entries: readonly TocEntry[] }) {
  return (
    <details className="site-toc-inline">
      <summary>On this page</summary>
      <nav aria-label="On this page">
        <TocList entries={entries} current={null} />
      </nav>
    </details>
  )
}
