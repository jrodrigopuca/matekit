// Secciones con ancla (D6): cada <h2> y <h3> tiene un id (el de la URL `#pagina/seccion`), recibe el
// foco al navegar a ella (tabIndex -1, sin anillo) y un enlace "#" que aparece con hover y foco para
// copiar el enlace a la sección.
import type { ReactNode } from 'react'
import { sectionHref, usePage } from './page-context.ts'

export function SectionHeading({ level, id, children }: { level: 2 | 3; id: string; children: ReactNode }) {
  const page = usePage()
  const H = level === 2 ? 'h2' : 'h3'
  return (
    <H id={id} tabIndex={-1} className="site-heading">
      {children}
      <a className="site-anchor" href={sectionHref(page.id, id)} aria-label="Link to this section">
        #
      </a>
    </H>
  )
}

export function Section({
  id,
  title,
  children,
  className,
  label,
}: {
  id: string
  /** Sin título (el Overview): la sección queda con su id para el índice, sin encabezado visible. */
  title?: ReactNode
  children: ReactNode
  className?: string
  /** El nombre de la región cuando no hay título visible. */
  label?: string
}) {
  return (
    <section
      id={title ? undefined : id}
      tabIndex={title ? undefined : -1}
      className={className ? `site-section ${className}` : 'site-section'}
      aria-labelledby={title ? id : undefined}
      aria-label={title ? undefined : label}
    >
      {title && (
        <SectionHeading level={2} id={id}>
          {title}
        </SectionHeading>
      )}
      {children}
    </section>
  )
}
