// Textos por defecto de DateInputCalendar (en inglés: son salida para quien usa la librería). El índice
// src/strings/index.ts los reúne con los demás. Compose no tiene un docked (ADR-0058): el nombre del botón es el del
// ejemplo "With a calendar button" del sitio; Cancel, OK y "Select date" son los del kit (y de Compose:
// m3c_date_picker_title).

export interface DateInputCalendarStrings {
  /** `DateInputCalendar` `label`: the name of the button that opens the calendar. */
  label: string
  /** `DateInputCalendar` `cancelLabel`: the button that closes the calendar without changing the date. */
  cancelLabel: string
  /** `DateInputCalendar` `confirmLabel`: the button that puts the chosen date in the field and closes the calendar. */
  confirmLabel: string
  /** `DateInputCalendar` `headline`: the title of the modal date picker it opens in a compact window. */
  headline: string
}

export const dateInputCalendarStrings: DateInputCalendarStrings = {
  label: 'Choose from calendar',
  cancelLabel: 'Cancel',
  confirmLabel: 'OK',
  headline: 'Select date',
}
