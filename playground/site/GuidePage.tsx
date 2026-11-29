// Plantilla de guía (D1): título, entrada y secciones libres con los mismos bloques que la página de
// componente.
import type { ReactNode } from 'react'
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
