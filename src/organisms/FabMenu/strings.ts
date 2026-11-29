// Textos por defecto de FabMenu (en inglés: son salida para quien usa la librería). El índice
// src/strings/index.ts los reúne con los demás.

export interface FabMenuStrings {
  /**
   * Nombre accesible del FAB que abre y cierra el menú (`FabMenuTrigger` `label`), que solo muestra
   * un icono; también nombra al menú. No cambia al abrir: el estado lo anuncia `aria-expanded`
   * (ADR-0033). Conviene uno que nombre las acciones ("Create").
   */
  label: string
}

export const fabMenuStrings: FabMenuStrings = {
  label: 'More actions',
}
