// Textos por defecto de TimeInput (en inglés: son salida para quien usa la librería). El índice
// src/strings/index.ts los reúne con los demás. Los de Compose: m3c_time_picker_hour, _minute, _am,
// _pm y _period_toggle_description (material3/src/androidMain/res/values/strings.xml).

export interface TimeInputStrings {
  /** `TimeInput` `hourLabel`: the label below the hour field, which names it. */
  hourLabel: string
  /** `TimeInput` `minuteLabel`: the label below the minute field, which names it. */
  minuteLabel: string
  /** `TimeInput` `periodLabel`: the name of the AM/PM selector (12-hour clock). */
  periodLabel: string
  /** `TimeInput` `amLabel`: the morning option, when the locale gives no name of its own. */
  amLabel: string
  /** `TimeInput` `pmLabel`: the afternoon option, when the locale gives no name of its own. */
  pmLabel: string
}

export const timeInputStrings: TimeInputStrings = {
  hourLabel: 'Hour',
  minuteLabel: 'Minute',
  periodLabel: 'AM or PM',
  amLabel: 'AM',
  pmLabel: 'PM',
}
