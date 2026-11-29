// Índice de búsqueda del sitio (D5): páginas (con los nombres exportados de sus partes y palabras
// clave), props (de los datos de API) y secciones (las que declara cada página). Se arma una vez en
// el navegador con los mismos datos que usan las páginas: no lee el DOM de páginas no montadas.
// Sin React: lo prueba tests/site.test.ts en Node.

export type SearchKind = 'page' | 'prop' | 'section'

export interface SearchEntry {
  kind: SearchKind
  /** A dónde lleva, como hash sin `#` (`select/api-select`). */
  target: string
  /** Lo que se ve en la primera línea (`Select`, `onOpenChange`, `Open and close`). */
  title: string
  /** La segunda línea (`Inputs`, `Select › API`, `Dialog`). */
  context: string
  /** Términos con los que se encuentra, además del título. */
  terms: string[]
}

/** Minúsculas y sin tildes, como el filtro anterior de la navegación. */
export const fold = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

/** Palabras de un término: separa por lo que no es letra o número y por camelCase (`onOpenChange` → on, open, change). */
export function words(term: string): string[] {
  return term
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .split(/[^\p{L}\p{N}]+/u)
    .map(fold)
    .filter(Boolean)
}

/**
 * Qué tan bien coincide una entrada (menos es mejor), o `null`. Cada palabra de la consulta tiene que
 * ser el comienzo de una palabra de algún término, o estar dentro del término entero.
 */
export function score(entry: SearchEntry, query: string): number | null {
  const q = fold(query.trim())
  if (!q) return null
  const title = fold(entry.title)
  if (title === q) return 0
  if (title.startsWith(q)) return 1
  const all = [entry.title, ...entry.terms]
  const folded = all.map(fold)
  if (folded.some((t) => t === q)) return 2
  if (folded.some((t) => t.startsWith(q))) return 3
  const tokens = q.split(/\s+/)
  const ws = all.flatMap(words)
  if (tokens.every((tok) => ws.some((w) => w.startsWith(tok)))) return 4
  if (folded.some((t) => t.includes(q))) return 5
  return null
}

export interface SearchResults {
  pages: SearchEntry[]
  props: SearchEntry[]
  sections: SearchEntry[]
  /** La mejor de todas, para Enter sin una sugerencia activa. */
  best: SearchEntry | null
}

export function search(entries: readonly SearchEntry[], query: string, limit = 6): SearchResults {
  const scored = entries
    .map((entry, i) => ({ entry, i, s: score(entry, query) }))
    .filter((x): x is { entry: SearchEntry; i: number; s: number } => x.s !== null)
    .sort((a, b) => a.s - b.s || a.i - b.i)
  const pick = (kind: SearchKind) =>
    scored
      .filter((x) => x.entry.kind === kind)
      .slice(0, limit)
      .map((x) => x.entry)
  // Una página o una prop gana a una sección con el mismo puntaje.
  const order: Record<SearchKind, number> = { page: 0, prop: 1, section: 2 }
  const best = [...scored].sort((a, b) => a.s - b.s || order[a.entry.kind] - order[b.entry.kind] || a.i - b.i)[0]
  return { pages: pick('page'), props: pick('prop'), sections: pick('section'), best: best?.entry ?? null }
}
