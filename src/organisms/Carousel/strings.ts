// Textos por defecto de Carousel (en inglés: son salida para quien usa la librería). El índice
// src/strings/index.ts los reúne con los demás.

export interface CarouselStrings {
  /** What screen readers call the carousel (`Carousel` `roleDescription`, `aria-roledescription`). */
  roleDescription: string
  /** What screen readers call each item (`Carousel` `itemRoleDescription`). */
  itemRoleDescription: string
  /**
   * The name of an item without its own `aria-label` or `aria-labelledby` (`Carousel`
   * `formatItemLabel`): its position, from 1, and the item count.
   */
  formatItemLabel: (position: number, count: number) => string
  /** `CarouselPrevious` `label`. */
  previousLabel: string
  /** `CarouselNext` `label`. */
  nextLabel: string
}

export const carouselStrings: CarouselStrings = {
  roleDescription: 'carousel',
  itemRoleDescription: 'slide',
  formatItemLabel: (position, count) => `${position} of ${count}`,
  previousLabel: 'Previous item',
  nextLabel: 'Next item',
}
