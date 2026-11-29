// Textos por defecto de SplitButton (en inglés: son salida para quien usa la librería). El índice
// src/strings/index.ts los reúne con los demás.

export interface SplitButtonStrings {
  /**
   * Accessible name of the button that opens the menu (`SplitButtonTrigger` `label`), which only
   * shows an arrow. Prefer one that names the options ("More send options") when there are several
   * on the screen.
   */
  label: string
}

export const splitButtonStrings: SplitButtonStrings = {
  label: 'More options',
}
