/// <reference lib="esnext.temporal" preserve="true" />
// La referencia de arriba lleva los tipos de `Temporal` a la app que importa el paquete (este módulo sale por el
// índice): sin ella, una app con `lib` hasta es2023 (Next.js) da "Cannot find name 'Temporal'" y, con
// skipLibCheck, el `Temporal.PlainDate` de dateValueToPlainDate queda sin resolver (hallazgo 40 de mk-mail, 0.4.1).
// `preserve="true"` hace que tsc la copie al .d.ts (desde TypeScript 5.5 las borra); pnpm check-package lo prueba.
// Funciones públicas y universales del valor de fecha (ADR-0052, decisiones del autor del 2026-12-02): el
// valor de DatePicker y de DateInput es el texto de `<input type="date">`, "YYYY-MM-DD", sin zona horaria. Sin
// React ni `window`, y sin `Temporal` al cargar: el paquete se importa también en navegadores que no lo tienen
// (Safari anterior a 27.3), donde DateInput y el resto de la librería funcionan. `parseDateValue` y
// `dateValueToDate` son puras (sirven en el servidor y en esos navegadores); las que devuelven o usan `Temporal` lo
// piden recién al llamarlas y lanzan MK_TEMPORAL_UNAVAILABLE si falta (requireTemporal).

import { requireTemporal } from './internal/temporal.ts'

/** A calendar date: `year` (1–9999), `month` (1–12) and `day` (1–31), with no time zone. */
export interface DateParts {
  year: number
  month: number
  day: number
}

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/

// Días de un mes del calendario gregoriano proléptico (puro: lo usa la validación del servidor).
function daysInMonth(year: number, month: number): number {
  if (month === 2) return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 29 : 28
  return month === 4 || month === 6 || month === 9 || month === 11 ? 30 : 31
}

/**
 * Reads a date value: `"YYYY-MM-DD"` (the value of `<input type="date">` and of `DatePicker`) as its
 * parts, or `null` if the text is not a real date (`''`, `"2026-02-30"`, `"2026-2-3"`, year `0000`).
 * Pure: it does not need `Temporal`, so it also runs on servers without it.
 *
 * ```ts
 * parseDateValue('2026-12-02') // { year: 2026, month: 12, day: 2 }
 * ```
 */
export function parseDateValue(value: string): DateParts | null {
  const match = DATE_RE.exec(value)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) return null
  return { year, month, day }
}

/**
 * A date value as a `Temporal.PlainDate`, or `null` if the value is not a date. The way back is
 * `plainDate.toString()`. Needs `Temporal` (Chrome 144, Firefox 139, Safari 27.3, Node 26 or later):
 * without it, it throws a `MatekitError` with code `MK_TEMPORAL_UNAVAILABLE`.
 *
 * ```ts
 * dateValueToPlainDate('2026-12-02')?.add({ months: 3 }).toString() // "2027-03-02"
 * ```
 */
export function dateValueToPlainDate(value: string): Temporal.PlainDate | null {
  const parts = parseDateValue(value)
  if (!parts) return null
  return requireTemporal('dateValueToPlainDate').PlainDate.from(parts)
}

/**
 * The instant a date value starts in a time zone: milliseconds since the Unix epoch of the first instant
 * of that day in `timeZone` (an IANA name such as `"America/Argentina/Buenos_Aires"`, or `"UTC"`), or
 * `null` if the value is not a date. It is `Temporal.PlainDate.prototype.toZonedDateTime(timeZone)`:
 * 00:00, or the end of the gap when a daylight-saving change skips midnight. The time zone is required
 * on purpose: a date has no instant until one is chosen. Needs `Temporal` (see `dateValueToPlainDate`);
 * an unknown time zone throws the `RangeError` of `Temporal`.
 *
 * ```ts
 * dateValueToTimestamp('2026-12-02', 'UTC') // 1796169600000
 * ```
 */
export function dateValueToTimestamp(value: string, timeZone: string): number | null {
  const parts = parseDateValue(value)
  if (!parts) return null
  return requireTemporal('dateValueToTimestamp').PlainDate.from(parts).toZonedDateTime(timeZone).epochMilliseconds
}

/**
 * A date value as a `Date` at 00:00 local time (the time zone where the code runs), or `null` if the
 * value is not a date. For code that wants a `Date`; to store or send the date, keep the `"YYYY-MM-DD"`
 * text, which has no time zone. Pure: it does not need `Temporal`.
 */
export function dateValueToDate(value: string): Date | null {
  const parts = parseDateValue(value)
  if (!parts) return null
  const date = new Date(2000, 0, 1)
  // setFullYear y no el constructor: el constructor lee los años 0–99 como 1900–1999.
  date.setFullYear(parts.year, parts.month - 1, parts.day)
  date.setHours(0, 0, 0, 0)
  return date
}
