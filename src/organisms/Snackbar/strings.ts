// Textos por defecto de Snackbar (en inglés: son salida para quien usa la librería). El índice
// src/strings/index.ts los reúne con los demás.

export interface SnackbarStrings {
  /**
   * The close button: `SnackbarClose` `label`, and `SnackbarHost` `closeLabel` (when the snackbar
   * doesn't bring its own).
   */
  closeLabel: string
}

export const snackbarStrings: SnackbarStrings = {
  closeLabel: 'Close',
}
