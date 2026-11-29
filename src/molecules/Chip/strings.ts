// Textos por defecto de los chips (en inglés: son salida para quien usa la librería). El índice
// src/strings/index.ts los reúne con los demás.

export interface InputChipStrings {
  /**
   * `InputChip` `removeLabel`: the remove button. Its accessible name is this text followed by the
   * chip's label ("Remove Ana").
   */
  removeLabel: string
}

export const inputChipStrings: InputChipStrings = {
  removeLabel: 'Remove',
}
