// Textos por defecto de DateInput (en inglés: son salida para quien usa la librería). El índice
// src/strings/index.ts los reúne con los demás. Los de Compose: m3c_date_input_label ("Date") y los errores
// m3c_date_input_invalid_for_pattern, _invalid_year_range e _invalid_not_allowed, reescritos como pedidos
// ("Enter a date…"); las letras de la máscara son las del kit ("mm/dd/yyyy").

export interface DateInputStrings {
  /** `DateInput` `label`: the field's label when there is no `DateInputLabel`. */
  label: string
  /** `DateInput` `dayPlaceholder`: the letters for the day in the format hint (`"dd"`). */
  dayPlaceholder: string
  /** `DateInput` `monthPlaceholder`: the letters for the month in the format hint (`"mm"`). */
  monthPlaceholder: string
  /** `DateInput` `yearPlaceholder`: the letters for the year in the format hint (`"yyyy"`). */
  yearPlaceholder: string
  /** `DateInput` `formatInvalidDate`: the error for text that is not a date, with the expected format (`"mm/dd/yyyy"`). */
  formatInvalidDate: (format: string) => string
  /** `DateInput` `formatOutOfRange`: the error for a date outside `min`–`max`, with both limits as the field writes them. */
  formatOutOfRange: (min: string, max: string) => string
  /** `DateInput` `formatDisabledDate`: the error for a date `isDateDisabled` rejects, as the field writes it. */
  formatDisabledDate: (date: string) => string
}

export const dateInputStrings: DateInputStrings = {
  label: 'Date',
  dayPlaceholder: 'dd',
  monthPlaceholder: 'mm',
  yearPlaceholder: 'yyyy',
  formatInvalidDate: (format) => `Enter a valid date (${format})`,
  formatOutOfRange: (min, max) => `Enter a date from ${min} to ${max}`,
  formatDisabledDate: (date) => `${date} is not available`,
}
