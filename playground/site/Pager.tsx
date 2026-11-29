// Anterior y siguiente (D2): dos tarjetas con el grupo y el nombre, en el orden de PAGES (conceptual
// dentro de cada grupo, así forman un recorrido de lectura).
import { ArrowBackIcon, ArrowForwardIcon } from '@matekit/react'

export interface PagerLink {
  href: string
  label: string
  group: string
}

export function Pager({ prev, next }: { prev: PagerLink | null; next: PagerLink | null }) {
  if (!prev && !next) return null
  return (
    <nav className="site-pager" aria-label="Previous and next page">
      {prev ? (
        <a className="site-pager-card" href={prev.href} rel="prev">
          <span className="site-pager-dir">
            <ArrowBackIcon /> Previous · {prev.group}
          </span>
          <span className="site-pager-label">{prev.label}</span>
        </a>
      ) : (
        <span />
      )}
      {next && (
        <a className="site-pager-card site-pager-next" href={next.href} rel="next">
          <span className="site-pager-dir">
            Next · {next.group} <ArrowForwardIcon />
          </span>
          <span className="site-pager-label">{next.label}</span>
        </a>
      )}
    </nav>
  )
}
