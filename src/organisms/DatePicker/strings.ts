// Textos por defecto de DatePicker (en inglés: son salida para quien usa la librería). El índice
// src/strings/index.ts los reúne con los demás. Los de Compose: m3c_date_picker_switch_to_previous_month y
// _next_month ("Change to previous month"), acortados como los de la mayoría de los calendarios web; los
// nombres de los meses y de los días salen de Intl, no de acá. Los del docked (ADR-0058): Compose no tiene un
// docked; los nombres de los menu buttons empiezan por el texto visible (WCAG 2.5.3) y dicen qué abren.

export interface DatePickerStrings {
  /** `DatePicker` `previousMonthLabel`: the button that shows the previous month. */
  previousMonthLabel: string
  /** `DatePicker` `nextMonthLabel`: the button that shows the next month. */
  nextMonthLabel: string
  /** `DatePicker` `yearsLabel`: the name of the year grid (the view the month and year button opens), or of the year list in `variant="docked"`. */
  yearsLabel: string
  /** `DatePicker` `previousYearLabel`: the button that shows the same month of the previous year (`variant="docked"`). */
  previousYearLabel: string
  /** `DatePicker` `nextYearLabel`: the button that shows the same month of the next year (`variant="docked"`). */
  nextYearLabel: string
  /** `DatePicker` `monthsLabel`: the name of the month list (`variant="docked"`). */
  monthsLabel: string
  /** `DatePicker` `formatMonthMenuLabel`: the name of the button that opens the month list, from the short month name it shows (`variant="docked"`). */
  formatMonthMenuLabel: (month: string) => string
  /** `DatePicker` `formatYearMenuLabel`: the name of the button that opens the year list, from the year it shows (`variant="docked"`). */
  formatYearMenuLabel: (year: string) => string
}

export const datePickerStrings: DatePickerStrings = {
  previousMonthLabel: 'Previous month',
  nextMonthLabel: 'Next month',
  yearsLabel: 'Years',
  previousYearLabel: 'Previous year',
  nextYearLabel: 'Next year',
  monthsLabel: 'Months',
  formatMonthMenuLabel: (month) => `${month}, choose month`,
  formatYearMenuLabel: (year) => `${year}, choose year`,
}
