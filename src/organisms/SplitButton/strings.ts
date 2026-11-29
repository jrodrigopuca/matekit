// Textos por defecto de SplitButton (en inglés: son salida para quien usa la librería). El índice
// src/strings/index.ts los reúne con los demás.

export interface SplitButtonStrings {
  /**
   * Nombre accesible del botón que abre el menú (`SplitButtonTrigger` `label`), que solo muestra
   * una flecha. Conviene uno que nombre las opciones ("More send options") si hay varios en la
   * pantalla.
   */
  label: string
}

export const splitButtonStrings: SplitButtonStrings = {
  label: 'More options',
}
