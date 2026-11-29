import { useEffect } from 'react'
import { Button, SearchIcon } from '@matekit/react'

// Id desconocido (D6, D14): una página que lo dice, con la búsqueda abierta. Un enlace roto que muestra
// otra página parece funcionar y engaña.
export function NotFoundPage({ hash, onSearch }: { hash: string; onSearch: () => void }) {
  useEffect(() => {
    onSearch()
  }, [])
  return (
    <article className="site-article site-not-found">
      <header className="site-page-header">
        <h1 tabIndex={-1}>Page not found</h1>
        <p className="site-lead">
          There is no page at <code>#{hash}</code>. It may have been renamed, or the link has a typo.
        </p>
      </header>
      <div className="site-row">
        <Button onClick={onSearch}>
          <SearchIcon />
          Search the docs
        </Button>
        <Button variant="text" href="#">
          Go to Introduction
        </Button>
      </div>
    </article>
  )
}
