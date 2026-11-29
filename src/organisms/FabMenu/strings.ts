// Textos por defecto de FabMenu (en inglés: son salida para quien usa la librería). El índice
// src/strings/index.ts los reúne con los demás.

export interface FabMenuStrings {
  /**
   * Accessible name of the FAB that opens and closes the menu (`FabMenuTrigger` `label`), which only
   * shows an icon; it also names the menu. It does not change on open: `aria-expanded` announces the
   * state (ADR-0033). Prefer one that names the actions ("Create").
   */
  label: string
}

export const fabMenuStrings: FabMenuStrings = {
  label: 'More actions',
}
