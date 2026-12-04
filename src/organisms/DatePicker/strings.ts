// Textos por defecto de DatePicker (en inglés: son salida para quien usa la librería). El índice
// src/strings/index.ts los reúne con los demás. Los de Compose: m3c_date_picker_switch_to_previous_month y
// _next_month ("Change to previous month"), acortados como los de la mayoría de los calendarios web; los
// nombres de los meses y de los días salen de Intl, no de acá.

export interface DatePickerStrings {
  /** `DatePicker` `previousMonthLabel`: the button that shows the previous month. */
  previousMonthLabel: string
  /** `DatePicker` `nextMonthLabel`: the button that shows the next month. */
  nextMonthLabel: string
  /** `DatePicker` `yearsLabel`: the name of the year grid (the view the month and year button opens). */
  yearsLabel: string
}

export const datePickerStrings: DatePickerStrings = {
  previousMonthLabel: 'Previous month',
  nextMonthLabel: 'Next month',
  yearsLabel: 'Years',
}
