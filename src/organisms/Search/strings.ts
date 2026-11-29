// Textos por defecto de Search (en inglés: son salida para quien usa la librería). Cada clave se
// llama como la prop que lo cambia; el índice src/strings/index.ts los reúne con los demás.
// Universal: sin 'use client', sin estado ni llamadas al cargar el módulo.

export interface SearchStrings {
  /** `SearchBar` `clearLabel`: the button that clears the text. */
  clearLabel: string
  /** `SearchView` `closeLabel`: the button that closes the full-screen view. */
  closeLabel: string
  /** `SearchView` `loadingLabel`: the progress bar and the loading announcement. */
  loadingLabel: string
  /** `SearchView` `emptyLabel`: the text shown when typed text has no suggestions. */
  emptyLabel: string
  /** `SearchView` `removeHint`: the hidden description of suggestions that can be removed. */
  removeHint: string
  /**
   * `SearchView` `formatCount`: the announcement of the number of suggestions. A function per
   * language, so each one builds its own plurals (with `Intl.PluralRules` if it has more than two
   * forms).
   */
  formatCount: (count: number) => string
  /** `SearchView` `formatRemoved`: the announcement when a suggestion is removed, with its text. */
  formatRemoved: (text: string) => string
}

export const searchStrings: SearchStrings = {
  clearLabel: 'Clear search',
  closeLabel: 'Close search',
  loadingLabel: 'Searching…',
  emptyLabel: 'No results',
  removeHint: 'Press Delete to remove',
  formatCount: (count) => (count === 1 ? '1 suggestion' : `${count} suggestions`),
  formatRemoved: (text) => `Removed ${text}`,
}
