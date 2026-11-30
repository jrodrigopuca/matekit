// Textos por defecto de TimeScroll (en inglés: son salida para quien usa la librería). Las mismas claves
// que TimeInput (las props se llaman igual, así una app cambia de modo sin cambiar los textos). El índice
// src/strings/index.ts los reúne con los demás. Compose nombra las ruedas "Select hour" y "Select
// minutes" (m3c_time_picker_hour_selection, _minute_selection); acá se usan los nombres de los campos de
// TimeInput ("Hour", "Minute"), que el lector dice junto al rol ("Hour, spin button").

export interface TimeScrollStrings {
  /** `TimeScroll` `hourLabel`: the accessible name of the hour wheel. */
  hourLabel: string
  /** `TimeScroll` `minuteLabel`: the accessible name of the minute wheel. */
  minuteLabel: string
  /** `TimeScroll` `periodLabel`: the name of the AM/PM selector (12-hour clock). */
  periodLabel: string
  /** `TimeScroll` `amLabel`: the morning option, when the locale gives no name of its own. */
  amLabel: string
  /** `TimeScroll` `pmLabel`: the afternoon option, when the locale gives no name of its own. */
  pmLabel: string
}

export const timeScrollStrings: TimeScrollStrings = {
  hourLabel: 'Hour',
  minuteLabel: 'Minute',
  periodLabel: 'AM or PM',
  amLabel: 'AM',
  pmLabel: 'PM',
}
