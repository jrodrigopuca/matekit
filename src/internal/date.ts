// Ayudas de fecha del date picker (ítem 28a, ADR-0052): aritmética sobre el valor "YYYY-MM-DD" y el mes
// "YYYY-MM" con `Temporal` (decisión del autor del 2026-12-02), el primer día de la semana del idioma y los
// textos de Intl con caché por idioma. Universal y sin Temporal al cargar: cada función lo pide al llamarse
// (requireTemporal), y solo las llaman el render del cliente después de hidratar y los manejadores. La base
// para el rango y el docked futuros.
//
// Todos los formatos llevan `calendar: 'gregory'` y `numberingSystem: 'latn'`: sin ellos, `fa-IR` da el
// calendario persa en los tres motores y `ar-SA` el islámico en WebKit, y los dígitos del idioma (el autor
// decidió el 2026-11-30 quedarse con 0–9). Sonda en docs/motores.md § Idioma y fechas.

import { parseDateValue } from '../date-value.ts'
import { requireTemporal } from './temporal.ts'

/** First day of the week: `'mon'` to `'sun'`. */
export type DayOfWeek = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'

export const DAYS_OF_WEEK: readonly DayOfWeek[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']

// Límites del calendario sin min/max: el `YearRange` de Compose (DatePickerDefaults, 1900–2100).
export const DEFAULT_MIN = '1900-01-01'
export const DEFAULT_MAX = '2100-12-31'

const T = () => requireTemporal('DatePicker')
const plain = (value: string) => T().PlainDate.from(value)
// Temporal escribe los años de cinco cifras con signo ("+010000-…"): el valor tiene cuatro; lo que se pasa
// de 9999 (o queda antes de 0001) se lleva al límite.
const text = (date: Temporal.PlainDate) => (date.year > 9999 ? '9999-12-31' : date.year < 1 ? '0001-01-01' : date.toString())

export const isDateValue = (value: string) => parseDateValue(value) !== null

export const addDays = (value: string, days: number) => text(plain(value).add({ days }))

// Meses con el día recortado al último del mes (`overflow: 'constrain'`, el de Temporal por defecto): el
// 31 de enero más un mes es el 28 o 29 de febrero, como pide APG con Re Pág.
export const addMonths = (value: string, months: number) => text(plain(value).add({ months }))

export const clampDate = (value: string, min: string, max: string) => (value < min ? min : value > max ? max : value)

// Mes "YYYY-MM".
const MONTH_RE = /^(\d{4})-(\d{2})$/
export function isMonthValue(month: string): boolean {
  const match = MONTH_RE.exec(month)
  return !!match && Number(match[1]) >= 1 && Number(match[2]) >= 1 && Number(match[2]) <= 12
}

export const monthOf = (value: string) => value.slice(0, 7)
export const yearOf = (valueOrMonth: string) => Number(valueOrMonth.slice(0, 4))
export const monthNumberOf = (valueOrMonth: string) => Number(valueOrMonth.slice(5, 7))
export const formatMonth = (year: number, month: number) => `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}`

export function addMonthsToMonth(month: string, months: number): string {
  const next = T().PlainYearMonth.from(month).add({ months })
  return formatMonth(next.year, next.month)
}

// El mismo día (o el último del mes) en otro mes.
export function sameDayIn(value: string, month: string): string {
  const target = T().PlainYearMonth.from(month)
  return text(target.toPlainDate({ day: Math.min(plain(value).day, target.daysInMonth) }))
}

export interface MonthCell {
  // '' en las celdas de otros meses (vacías, como Compose).
  date: string
  day: number
}

// Las 6 semanas × 7 días de un mes (siempre 6 filas: el kit y `MaxCalendarRows` de Compose), empezando por
// `firstDay` (ISO 1–7).
export function monthGrid(month: string, firstDay: number): MonthCell[][] {
  const yearMonth = T().PlainYearMonth.from(month)
  const lead = (yearMonth.toPlainDate({ day: 1 }).dayOfWeek - firstDay + 7) % 7
  const total = yearMonth.daysInMonth
  const weeks: MonthCell[][] = []
  for (let w = 0; w < 6; w++) {
    const row: MonthCell[] = []
    for (let d = 0; d < 7; d++) {
      const day = w * 7 + d - lead + 1
      row.push(day >= 1 && day <= total ? { date: `${month}-${String(day).padStart(2, '0')}`, day } : { date: '', day: 0 })
    }
    weeks.push(row)
  }
  return weeks
}

// Inicio y fin de la semana de una fecha, con el primer día del idioma (Inicio y Fin de APG).
export function startOfWeek(value: string, firstDay: number): string {
  const date = plain(value)
  return text(date.subtract({ days: (date.dayOfWeek - firstDay + 7) % 7 }))
}

export const endOfWeek = (value: string, firstDay: number) => addDays(startOfWeek(value, firstDay), 6)

// Hoy donde corre el código (la zona del sistema).
export const localToday = () => T().Now.plainDateISO().toString()

// Primer día de la semana del idioma (ISO 1–7): `getWeekInfo()` (los tres motores de Playwright,
// 2026-12-02), el getter viejo `weekInfo` (Chrome 99–129) y, sin ninguno, lunes (ISO 8601). Lee también la
// extensión `-u-fw-` del idioma. Solo Intl: no necesita Temporal.
const firstDayCache = new Map<string, number>()
export function localeFirstDay(locale: string): number {
  let first = firstDayCache.get(locale)
  if (first === undefined) {
    first = 1
    try {
      const loc = new Intl.Locale(locale) as Intl.Locale & {
        getWeekInfo?: () => { firstDay: number }
        weekInfo?: { firstDay: number }
      }
      const info = typeof loc.getWeekInfo === 'function' ? loc.getWeekInfo() : loc.weekInfo
      if (info && info.firstDay >= 1 && info.firstDay <= 7) first = info.firstDay
    } catch {
      first = 1
    }
    firstDayCache.set(locale, first)
  }
  return first
}

export const isoOf = (day: DayOfWeek) => DAYS_OF_WEEK.indexOf(day) + 1

// Formatos con caché por idioma y opciones. Una etiqueta inválida (Intl lanza RangeError) cae en 'en-US'.
const formats = new Map<string, Intl.DateTimeFormat>()
function format(locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `${locale}|${JSON.stringify(options)}`
  let f = formats.get(key)
  if (!f) {
    const all: Intl.DateTimeFormatOptions = { ...options, timeZone: 'UTC', calendar: 'gregory', numberingSystem: 'latn' }
    try {
      f = new Intl.DateTimeFormat(locale, all)
    } catch {
      f = new Intl.DateTimeFormat('en-US', all)
    }
    formats.set(key, f)
  }
  return f
}

// Instante de las 00:00 UTC de una fecha, para formatear con `timeZone: 'UTC'`.
const instant = (value: string) => plain(value).toZonedDateTime('UTC').epochMilliseconds

export const formatFullDate = (locale: string, value: string) => format(locale, { dateStyle: 'full' }).format(instant(value))

export const formatMonthYear = (locale: string, month: string) => format(locale, { month: 'long', year: 'numeric' }).format(instant(`${month}-01`))

// Nombres de los meses de enero a diciembre (índice 0 = enero), solos (la forma "standalone" del idioma, la de una
// lista o un botón): cortos (`short`, el menu button del docked) o completos (`long`, la lista de meses).
export function monthNames(locale: string, style: 'short' | 'long'): string[] {
  const f = format(locale, { month: style })
  return Array.from({ length: 12 }, (_, i) => f.format(instant(formatMonth(2024, i + 1) + '-01')))
}

export const formatHeadline = (locale: string, value: string) =>
  format(locale, { weekday: 'short', month: 'short', day: 'numeric' }).format(instant(value))

// Nombres de los días desde el lunes (ISO 1 = índice 0): iniciales (`narrow`) y completos (`long`).
export function weekdayNames(locale: string, style: 'narrow' | 'long'): string[] {
  const f = format(locale, { weekday: style })
  // 2024-01-01 fue lunes.
  return Array.from({ length: 7 }, (_, i) => f.format(instant(`2024-01-0${i + 1}`)))
}
