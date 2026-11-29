// Búsqueda del sitio (D5): el Search de matekit con view="auto" (docked en ventanas anchas, pantalla
// completa en compactas), sobre páginas, props y secciones agrupadas. Atajo `/` y Ctrl/Cmd+K. Enter
// sin una sugerencia activa abre el mejor resultado. Reemplaza el filtro del panel.
import { useEffect, useImperativeHandle, useMemo, useRef, useState, type Ref } from 'react'
import {
  ListItemHeadline,
  ListItemSupporting,
  Search,
  SearchBar,
  SearchBarLeading,
  SearchBarTrailing,
  SearchIcon,
  SearchSuggestion,
  SearchSuggestionGroup,
  SearchSuggestionGroupLabel,
  SearchView,
} from '@matekit/react'
import { search, type SearchEntry } from './search-index.ts'

export interface SiteSearchHandle {
  /** Enfoca la barra y abre la vista (a pantalla completa en ventanas compactas). */
  open: () => void
}

/** Un atajo de teclado no se toma si el foco está escribiendo en un campo. */
const typing = (el: Element | null) =>
  el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.getAttribute('role') === 'combobox')

export function SiteSearch({
  entries,
  onNavigate,
  ref,
}: {
  entries: readonly SearchEntry[]
  onNavigate: (target: string) => void
  ref?: Ref<SiteSearchHandle>
}) {
  const [q, setQ] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const results = useMemo(() => search(entries, q), [entries, q])

  const open = () => {
    const input = inputRef.current
    if (!input) return
    input.focus()
    // Un clic en el campo es lo que abre la vista del Search (en compactas, su <dialog>).
    input.click()
  }
  useImperativeHandle(ref, () => ({ open }))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const shortcut = (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) || (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey))
      if (!shortcut || e.defaultPrevented || (e.key === '/' && typing(document.activeElement))) return
      e.preventDefault()
      open()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  const go = (target: string) => {
    setQ('')
    onNavigate(target)
  }
  const groups: [string, SearchEntry[]][] = [
    ['Pages', results.pages],
    ['Props', results.props],
    ['Sections', results.sections],
  ]

  return (
    <Search
      view="auto"
      className="site-search"
      value={q}
      onValueChange={setQ}
      onSubmit={() => {
        if (results.best) go(results.best.target)
      }}
      onSelect={go}
    >
      <SearchBar ref={inputRef} label="Search components and props" placeholder="Search components and props">
        <SearchBarLeading>
          <SearchIcon />
        </SearchBarLeading>
        <SearchBarTrailing>
          <kbd className="site-shortcut" aria-hidden="true">
            /
          </kbd>
        </SearchBarTrailing>
      </SearchBar>
      <SearchView emptyLabel={`No results for "${q.trim()}". Try a component name or a prop.`}>
        {q.trim() &&
          groups.map(
            ([label, list]) =>
              list.length > 0 && (
                <SearchSuggestionGroup key={label}>
                  <SearchSuggestionGroupLabel>{label}</SearchSuggestionGroupLabel>
                  {list.map((e) => (
                    <SearchSuggestion key={e.target + e.title} value={e.target} textValue={e.title}>
                      <ListItemHeadline>{e.title}</ListItemHeadline>
                      <ListItemSupporting>{e.context}</ListItemSupporting>
                    </SearchSuggestion>
                  ))}
                </SearchSuggestionGroup>
              ),
          )}
      </SearchView>
    </Search>
  )
}
