// Textos por defecto de BottomSheet (en inglés: son salida para quien usa la librería). Cada clave
// se llama como la prop de `BottomSheetHandle` que lo cambia; el índice src/strings/index.ts los
// reúne con los demás.

export interface BottomSheetStrings {
  /** `BottomSheetHandle` `expandLabel`: the handle when it expands the partial sheet. */
  expandLabel: string
  /** `BottomSheetHandle` `collapseLabel`: the handle when it takes the expanded sheet to partial. */
  collapseLabel: string
  /** `BottomSheetHandle` `closeLabel`: the handle when it closes the sheet (no partial state). */
  closeLabel: string
}

export const bottomSheetStrings: BottomSheetStrings = {
  expandLabel: 'Expand',
  collapseLabel: 'Collapse',
  closeLabel: 'Close',
}
