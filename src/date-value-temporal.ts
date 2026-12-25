/// <reference lib="esnext.temporal" preserve="true" />
// La referencia de arriba lleva los tipos de `Temporal` a la app que importa el paquete (este módulo sale por el
// índice): sin ella, una app con `lib` hasta es2023 (Next.js) da "Cannot find name 'Temporal'" y, con
// skipLibCheck, el `Temporal.PlainDate` de dateValueToPlainDate queda sin resolver (hallazgo 40 de mk-mail, 0.4.1).
// `preserve="true"` hace que tsc la copie al .d.ts (desde TypeScript 5.5 las borra); pnpm check-package lo prueba.
// Las funciones públicas del valor de fecha que usan `Temporal` (ADR-0052): el nativo o el de temporalito
// (src/internal/temporal.ts). Aparte de src/date-value.ts porque Next.js (Turbopack) incluye las dependencias de un
// módulo aunque solo se use una función que no las necesita (medido el 2026-12-25; Vite sí las recorta).

import { parseDateValue } from './date-value.ts'
import { temporal } from './internal/temporal.ts'

/**
 * A date value as a `Temporal.PlainDate`, or `null` if the value is not a date. The way back is
 * `plainDate.toString()`. Where there is no native `Temporal` (Safari before 27.3), the object comes from the
 * `temporalito` package: it has the same methods, but it is not an `instanceof` a `Temporal` loaded later.
 *
 * ```ts
 * dateValueToPlainDate('2026-12-02')?.add({ months: 3 }).toString() // "2027-03-02"
 * ```
 */
export function dateValueToPlainDate(value: string): Temporal.PlainDate | null {
  const parts = parseDateValue(value)
  if (!parts) return null
  return temporal.PlainDate.from(parts)
}

/**
 * The instant a date value starts in a time zone: milliseconds since the Unix epoch of the first instant
 * of that day in `timeZone` (an IANA name such as `"America/Argentina/Buenos_Aires"`, or `"UTC"`), or
 * `null` if the value is not a date. It is `Temporal.PlainDate.prototype.toZonedDateTime(timeZone)`:
 * 00:00, or the end of the gap when a daylight-saving change skips midnight. The time zone is required
 * on purpose: a date has no instant until one is chosen. An unknown time zone
 * throws the `RangeError` of `Temporal`.
 *
 * ```ts
 * dateValueToTimestamp('2026-12-02', 'UTC') // 1796169600000
 * ```
 */
export function dateValueToTimestamp(value: string, timeZone: string): number | null {
  const parts = parseDateValue(value)
  if (!parts) return null
  return temporal.PlainDate.from(parts).toZonedDateTime(timeZone).epochMilliseconds
}
