// Ayudas de hora compartidas por los modos del time picker (ítem 28b, ADR-0042): hoy la entrada por
// teclado (TimeInput); después la rueda (TimeScroll sobre ScrollField), que usa el mismo valor, el
// mismo ciclo de 12 o 24 horas y las mismas etiquetas AM/PM. Universal: sin React ni `window` al
// cargar (Intl se llama recién al pedir un dato, y se guarda por idioma).
//
// El valor es el de `<input type="time">` sin segundos: "HH:mm" en 24 horas, con ceros a la
// izquierda, o '' si no hay hora. Así es el mismo texto que envía el formulario y el que valida el
// `<input type="time">` oculto.

/** The clock the time is shown in: `12` (1–12 with AM/PM) or `24` (0–23). */
export type TimeHourCycle = 12 | 24

export interface TimeParts {
  // 0–23.
  hours: number
  // 0–59.
  minutes: number
}

const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/

// "HH:mm" → horas y minutos; `null` si el texto no es una hora válida (también '').
export function parseTime(value: string): TimeParts | null {
  const match = TIME_RE.exec(value)
  if (!match) return null
  return { hours: Number(match[1]), minutes: Number(match[2]) }
}

export const pad2 = (n: number) => String(n).padStart(2, '0')

export const formatTime = ({ hours, minutes }: TimeParts) => `${pad2(hours)}:${pad2(minutes)}`

// La hora que se muestra: 1–12 en 12 horas (0 y 12 son 12), 0–23 en 24.
export const displayHour = (hours: number, cycle: TimeHourCycle) => (cycle === 12 ? hours % 12 || 12 : hours)

// De la hora mostrada (y el período) a 0–23.
export const toHours24 = (shown: number, cycle: TimeHourCycle, pm: boolean) =>
  cycle === 12 ? (shown % 12) + (pm ? 12 : 0) : shown

export const hourRange = (cycle: TimeHourCycle) => (cycle === 12 ? { min: 1, max: 12 } : { min: 0, max: 23 })

// Ciclo del idioma: el que usa Intl para una hora sin más opciones. h11 (0–11, Japón con 12 horas) se
// muestra como 1–12 y h24 (1–24), como 0–23: matekit dibuja solo los dos relojes de Material.
const cycleCache = new Map<string, TimeHourCycle>()
export function localeHourCycle(locale: string): TimeHourCycle {
  let cycle = cycleCache.get(locale)
  if (cycle === undefined) {
    let resolved: string | undefined
    try {
      resolved = new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions().hourCycle
    } catch {
      resolved = undefined
    }
    cycle = resolved === 'h11' || resolved === 'h12' ? 12 : 24
    cycleCache.set(locale, cycle)
  }
  return cycle
}

// Nombres de AM y PM del idioma ("a. m." y "p. m." en español), de `formatToParts` sobre una fecha fija
// en UTC (no depende del día ni de la zona). `null` si el idioma no da un `dayPeriod`.
const periodCache = new Map<string, { am: string; pm: string } | null>()
export function localePeriodLabels(locale: string): { am: string; pm: string } | null {
  let labels = periodCache.get(locale)
  if (labels === undefined) {
    labels = null
    try {
      const format = new Intl.DateTimeFormat(locale, { hour: 'numeric', hourCycle: 'h12', timeZone: 'UTC' })
      const period = (hours: number) =>
        format.formatToParts(Date.UTC(2000, 0, 1, hours)).find((p) => p.type === 'dayPeriod')?.value
      const am = period(9)
      const pm = period(21)
      if (am && pm && am !== pm) labels = { am, pm }
    } catch {
      labels = null
    }
    periodCache.set(locale, labels)
  }
  return labels
}

// El idioma del navegador, para useSyncExternalStore: no cambia durante la vida de la página (un
// cambio de idioma del sistema recarga), así que la suscripción no hace nada.
export const subscribeToLocale = () => () => {}
export const clientLocale = () => Intl.DateTimeFormat().resolvedOptions().locale
// En el servidor (y al hidratar) no hay idioma del usuario: el componente usa sus valores fijos.
export const serverLocale = () => undefined
