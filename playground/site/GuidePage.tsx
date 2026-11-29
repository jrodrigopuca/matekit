// Plantilla de guía (D1): título, entrada y secciones libres con los mismos bloques que la página de
// componente. También envuelve las páginas que todavía no pasaron a la plantilla (P3), con su título
// y un aviso, para que ninguna quede sin <h1>.
import type { ComponentType, ReactNode } from 'react'
import { PageHeader } from './ComponentPage.tsx'
import { usePage } from './page-context.ts'
import { TocInline, TocSide, type TocEntry } from './Toc.tsx'

export function GuidePage({ summary, toc, children }: { summary: ReactNode; toc: readonly TocEntry[]; children: ReactNode }) {
  const page = usePage()
  return (
    <div className="site-page">
      <article className="site-article">
        <PageHeader title={page.label} summary={summary} />
        {toc.length > 0 && <TocInline entries={toc} />}
        {children}
      </article>
      {toc.length > 0 && <TocSide entries={toc} />}
    </div>
  )
}

/** Una página de antes de la plantilla, montada tal cual debajo de su título y el aviso. */
export function NotMigratedPage({ Page }: { Page: ComponentType }) {
  return (
    <GuidePage
      summary={
        <p className="site-note" role="note">
          Not migrated yet: this page still has its manual test layout (in Spanish) and moves to the documentation
          template in a later step.
        </p>
      }
      toc={[]}
    >
      <div className="site-legacy" lang="es">
        <Page />
      </div>
    </GuidePage>
  )
}
