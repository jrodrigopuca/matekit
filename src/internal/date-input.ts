// La entrada de fecha por teclado (DateInput, entrega B del ítem 28a, ADR-0052): el formato del idioma (orden
// de día, mes y año y su separador), el texto de una fecha en ese formato y la lectura flexible de lo que
// escribe la persona (decisión del autor del 2026-12-02). Puro y universal: sin React, sin `window` y sin
// Temporal (el valor se valida con parseDateValue), así se prueba en Node y corre en el servidor.
//
// Lectura flexible:
// - Los separadores `-`, `/`, `.` y los espacios valen igual, sea cual sea el del idioma ("2.12.2026" en
//   en-US se lee como "2/12/2026"); el componente no los inserta mientras se escribe (ver DateInput.tsx).
// - Sin separadores, 8 dígitos (o 6, con el año de dos) se leen en el orden del idioma ("02122026").
// - Un primer tramo de cuatro dígitos es ISO, año-mes-día, en cualquier idioma ("2026-12-02", lo que pega una
//   app o el autocompletado).
// - El año de dos dígitos se resuelve con una ventana deslizante alrededor del año de referencia (el de hoy):
//   de 80 años antes a 19 después, la regla de ICU y de SimpleDateFormat de Java. Con 2026: 26 → 2026,
//   45 → 2045, 46 → 1946, 85 → 1985. Si esa fecha cae fuera de min/max y la del otro siglo no, gana la del
//   otro siglo (una fecha de nacimiento con max hoy: 30 → 1930).

import { parseDateValue } from '../date-value.ts'

export type DateField = 'day' | 'month' | 'year'

export interface DateFormat {
  // El orden de los campos en el idioma.
  order: readonly DateField[]
  // El separador que se escribe al mostrar la fecha: `/`, `-` o `.`.
  separator: '/' | '-' | '.'
}

// El formato sin idioma (HTML del servidor sin `locale`): el del valor, año-mes-día con guiones.
export const ISO_FORMAT: DateFormat = { order: ['year', 'month', 'day'], separator: '-' }

const formatCache = new Map<string, DateFormat>()

// El orden y el separador del formato corto del idioma, de `formatToParts` con el calendario gregoriano y
// dígitos 0–9 (iguales en Chrome, Firefox, WebKit y Node para los idiomas probados, docs/motores.md). Las
// marcas de dirección (U+200E, U+200F del árabe) y los espacios se quitan; un separador que no es `/`, `-` ni
// `.` cae en `/`, como `datePatternAsInputFormat` de Compose.
export function localeDateFormat(locale: string): DateFormat {
  let cached = formatCache.get(locale)
  if (cached) return cached
  let parts: Intl.DateTimeFormatPart[]
  try {
    parts = new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      calendar: 'gregory',
      numberingSystem: 'latn',
      timeZone: 'UTC',
    }).formatToParts(Date.UTC(2026, 11, 2))
  } catch {
    parts = []
  }
  const order = parts.map((p) => p.type).filter((t): t is DateField => t === 'day' || t === 'month' || t === 'year')
  const literal = parts.find((p) => p.type === 'literal')?.value.replace(/[‎‏\s]/g, '') ?? ''
  const separator = literal.startsWith('-') ? '-' : literal.startsWith('.') ? '.' : '/'
  cached = order.length === 3 && new Set(order).size === 3 ? { order, separator } : { order: ['month', 'day', 'year'], separator: '/' }
  formatCache.set(locale, cached)
  return cached
}

export interface PlaceholderLetters {
  day: string
  month: string
  year: string
}

// "mm/dd/yyyy", "dd/mm/aaaa": las letras de cada campo en el orden y con el separador del idioma.
export const formatPlaceholder = (format: DateFormat, letters: PlaceholderLetters) =>
  format.order.map((field) => letters[field]).join(format.separator)

// El texto de una fecha válida en el formato: día y mes de dos cifras, año de cuatro ("12/02/2026").
export function formatDateText(value: string, format: DateFormat): string {
  const parts = parseDateValue(value)
  if (!parts) return ''
  const text: Record<DateField, string> = {
    day: String(parts.day).padStart(2, '0'),
    month: String(parts.month).padStart(2, '0'),
    year: String(parts.year).padStart(4, '0'),
  }
  return format.order.map((field) => text[field]).join(format.separator)
}

// Año de dos dígitos → año completo, en la ventana de 80 años antes a 19 después de `reference`.
export function windowYear(twoDigits: number, reference: number): number {
  const base = reference - 80
  const century = Math.floor(base / 100) * 100
  let year = century + twoDigits
  if (year < base) year += 100
  return year
}

export interface ParseOptions {
  // Resolver el año de dos dígitos (al salir del campo o con Enter); sin esto, un año de dos dígitos deja la
  // fecha incompleta, para no cambiar el valor de 2020 a 2026 mientras se escribe "2026".
  resolveShortYear: boolean
  // El año de referencia de la ventana (el de hoy).
  referenceYear: number
  // Los límites, para elegir el siglo del año de dos dígitos.
  min: string
  max: string
}

export type ParseResult =
  | { status: 'empty' }
  // Todavía no es una fecha completa (falta un campo, o el año tiene uno o tres dígitos).
  | { status: 'incomplete' }
  // Completa pero no es una fecha real ("02/30/2026", mes 13).
  | { status: 'invalid' }
  | { status: 'date'; value: string }

const pad = (n: number, width: number) => String(n).padStart(width, '0')

// Lee lo que escribió la persona con el formato del idioma.
export function parseDateText(text: string, format: DateFormat, options: ParseOptions): ParseResult {
  const trimmed = text.trim()
  if (trimmed === '') return { status: 'empty' }
  if (/[^\d\s./-]/.test(trimmed)) return { status: 'invalid' }

  let segments = trimmed.split(/[\s./-]+/).filter(Boolean)
  let order: readonly DateField[] = format.order

  if (segments.length === 1) {
    // Solo dígitos: 8 (año de cuatro) o 6 (año de dos) en el orden del idioma.
    const digits = segments[0]!
    if (digits.length !== 8 && digits.length !== 6) return digits.length > 8 ? { status: 'invalid' } : { status: 'incomplete' }
    const yearWidth = digits.length === 8 ? 4 : 2
    segments = []
    let i = 0
    for (const field of order) {
      const width = field === 'year' ? yearWidth : 2
      segments.push(digits.slice(i, i + width))
      i += width
    }
  } else if (segments[0]!.length === 4 && segments.length === 3) {
    // ISO pegado: año-mes-día en cualquier idioma.
    order = ['year', 'month', 'day']
  }

  if (segments.length < 3) return { status: 'incomplete' }
  if (segments.length > 3) return { status: 'invalid' }

  const field: Record<DateField, string> = { day: '', month: '', year: '' }
  order.forEach((name, i) => {
    field[name] = segments[i]!
  })
  if (field.day.length > 2 || field.month.length > 2 || field.year.length > 4) return { status: 'invalid' }
  if (field.year.length === 1 || field.year.length === 3) return { status: 'incomplete' }
  if (field.year.length === 2 && !options.resolveShortYear) return { status: 'incomplete' }

  const day = Number(field.day)
  const month = Number(field.month)
  let year = Number(field.year)
  if (field.year.length === 2) {
    year = windowYear(year, options.referenceYear)
    const candidate = `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`
    const inRange = (v: string) => v >= options.min && v <= options.max
    // El otro siglo: el anterior si la ventana dio un año futuro, el siguiente si dio uno pasado.
    const other = year > options.referenceYear ? year - 100 : year + 100
    const otherCandidate = `${pad(other, 4)}-${pad(month, 2)}-${pad(day, 2)}`
    if (!inRange(candidate) && other >= 1 && other <= 9999 && inRange(otherCandidate)) year = other
  }
  const value = `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`
  return parseDateValue(value) ? { status: 'date', value } : { status: 'invalid' }
}
