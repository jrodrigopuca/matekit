// Fechas del date picker (ADR-0052): las funciones públicas de src/date-value.ts y la aritmética de
// src/internal/date.ts sobre Temporal (Node 26 lo trae): bisiestos, recorte al fin de mes, años chicos, los
// límites 0001 y 9999, la grilla de 6 semanas, el primer día de la semana del idioma y los formatos con
// calendario gregoriano y dígitos 0–9.
// Uso: pnpm test

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dateValueToDate, parseDateValue } from '../src/date-value.ts'
import { dateValueToPlainDate, dateValueToTimestamp } from '../src/date-value-temporal.ts'
import {
  addDays,
  addMonths,
  addMonthsToMonth,
  clampDate,
  endOfWeek,
  formatFullDate,
  formatHeadline,
  formatMonthYear,
  isMonthValue,
  localeFirstDay,
  localToday,
  monthGrid,
  sameDayIn,
  startOfWeek,
  weekdayNames,
} from '../src/internal/date.ts'

test('parseDateValue: solo fechas reales en "YYYY-MM-DD"', () => {
  assert.deepEqual(parseDateValue('2026-12-02'), { year: 2026, month: 12, day: 2 })
  assert.deepEqual(parseDateValue('2028-02-29'), { year: 2028, month: 2, day: 29 })
  assert.deepEqual(parseDateValue('2000-02-29'), { year: 2000, month: 2, day: 29 })
  assert.deepEqual(parseDateValue('0001-01-01'), { year: 1, month: 1, day: 1 })
  assert.deepEqual(parseDateValue('9999-12-31'), { year: 9999, month: 12, day: 31 })
  for (const bad of ['', '2026-02-29', '1900-02-29', '2026-02-30', '2026-13-01', '2026-00-10', '2026-2-3', '0000-01-01', '26-12-02', '2026-12-02T00:00', '+002026-12-02']) {
    assert.equal(parseDateValue(bad), null, bad)
  }
})

test('dateValueToPlainDate y dateValueToTimestamp con Temporal; null si no es una fecha', () => {
  assert.equal(dateValueToPlainDate('2026-12-02')?.add({ months: 3 }).toString(), '2027-03-02')
  assert.equal(dateValueToPlainDate('2026-02-30'), null)
  assert.equal(dateValueToTimestamp('2026-12-02', 'UTC'), Date.UTC(2026, 11, 2))
  assert.equal(dateValueToTimestamp('2026-12-02', 'America/Argentina/Buenos_Aires'), Date.UTC(2026, 11, 2, 3))
  // Medianoche que no existe (Chile adelanta la hora a las 00:00): el primer instante del día es la 01:00.
  assert.equal(dateValueToTimestamp('2026-09-06', 'America/Santiago'), Date.UTC(2026, 8, 6, 4))
  assert.equal(dateValueToTimestamp('', 'UTC'), null)
  assert.throws(() => dateValueToTimestamp('2026-12-02', 'Not/A_Zone'), RangeError)
})

test('dateValueToDate: las 00:00 locales, también en los años 0–99', () => {
  const d = dateValueToDate('2026-12-02')!
  assert.deepEqual([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()], [2026, 11, 2, 0, 0])
  const small = dateValueToDate('0050-03-01')!
  assert.deepEqual([small.getFullYear(), small.getMonth(), small.getDate()], [50, 2, 1])
  assert.equal(dateValueToDate('nope'), null)
})

// temporalito elige al cargarse: hace falta un proceso donde Temporal ya no esté cuando se importa matekit.
test('sin Temporal nativo, las fechas salen de temporalito, dan lo mismo y el global queda como estaba', () => {
  const code = `
    const native = process.argv[1] === 'con'
    if (!native) delete globalThis.Temporal
    const d = await import(${JSON.stringify(new URL('../src/internal/date.ts', import.meta.url).href)})
    const v = await import(${JSON.stringify(new URL('../src/date-value-temporal.ts', import.meta.url).href)})
    if (('Temporal' in globalThis) !== native) throw new Error('matekit cambió globalThis.Temporal')
    const out = []
    for (let day = '2023-12-25'; day < '2025-02-01'; day = d.addDays(day, 1)) {
      out.push(day, d.addMonths(day, 1), d.addMonths(day, -12), d.startOfWeek(day, 7), d.formatFullDate('en-US', day))
      out.push(v.dateValueToTimestamp(day, 'UTC'), v.dateValueToTimestamp(day, 'America/Santiago'), v.dateValueToPlainDate(day).dayOfWeek)
    }
    out.push(d.monthGrid('2024-02', 1), d.sameDayIn('2024-01-31', '2024-02'), d.addDays('9999-12-31', 1), d.addDays('0001-01-01', -1))
    console.log(JSON.stringify(out))`
  const run = (mode: string) => execFileSync(process.execPath, ['--input-type=module', '-e', code, mode], { encoding: 'utf8' })
  const without = run('sin')
  assert.ok(JSON.parse(without).length > 3000)
  assert.equal(without, run('con'))
})

// El grafo de módulos y no el tamaño de un bundle: Vite recorta dentro de cada módulo y Next.js no (0.10.0).
test('un DateInput sin calendario y las funciones puras no llegan a temporalito', () => {
  const reaches = (start: string) => {
    const seen = new Set<string>()
    const visit = (url: URL): boolean => {
      if (seen.has(url.href)) return false
      seen.add(url.href)
      const code = readFileSync(url, 'utf8')
      const specs = [...code.matchAll(/^(?:import|export)\s+(?!type\b)(?:[^'"]*?\sfrom\s+)?['"]([^'"]+)['"]/gm)].map((x) => x[1]!)
      return specs.some((spec) => spec === 'temporalito' || (/^\..*\.tsx?$/.test(spec) && visit(new URL(spec, url))))
    }
    return visit(new URL(start, import.meta.url))
  }
  assert.equal(reaches('../src/molecules/DateInput/DateInput.tsx'), false)
  assert.equal(reaches('../src/molecules/index.ts'), false)
  assert.equal(reaches('../src/date-value.ts'), false)
  // Control: el recorrido sí lo encuentra donde está.
  assert.equal(reaches('../src/organisms/DatePicker/DatePicker.tsx'), true)
  assert.equal(reaches('../src/date-value-temporal.ts'), true)
})

test('addDays y addMonths: bisiestos, recorte al último día del mes y los límites 0001 y 9999', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01')
  assert.equal(addDays('2028-02-28', 1), '2028-02-29')
  assert.equal(addDays('2027-02-28', 1), '2027-03-01')
  assert.equal(addDays('2026-03-01', -1), '2026-02-28')
  assert.equal(addMonths('2027-01-31', 1), '2027-02-28')
  assert.equal(addMonths('2028-01-31', 1), '2028-02-29')
  assert.equal(addMonths('2028-02-29', 12), '2029-02-28')
  assert.equal(addMonths('2026-03-31', -1), '2026-02-28')
  assert.equal(addMonths('2026-12-15', 1), '2027-01-15')
  // Años chicos con cuatro cifras; lo que pasa de los límites del valor queda en el límite.
  assert.equal(addDays('0099-12-31', 1), '0100-01-01')
  assert.equal(addDays('0001-01-01', -1), '0001-01-01')
  assert.equal(addMonths('9999-12-15', 1), '9999-12-31')
  assert.equal(addMonthsToMonth('2026-12', 1), '2027-01')
  assert.equal(addMonthsToMonth('2026-01', -1), '2025-12')
  assert.equal(sameDayIn('2026-01-31', '2026-02'), '2026-02-28')
  assert.equal(sameDayIn('2026-01-15', '2026-04'), '2026-04-15')
  assert.equal(clampDate('2026-01-01', '2026-02-01', '2026-03-01'), '2026-02-01')
  assert.equal(clampDate('2026-04-01', '2026-02-01', '2026-03-01'), '2026-03-01')
  assert.equal(clampDate('2026-02-10', '2026-02-01', '2026-03-01'), '2026-02-10')
  assert.equal(isMonthValue('2026-12'), true)
  assert.equal(isMonthValue('2026-13'), false)
  assert.equal(isMonthValue('2026-1'), false)
})

test('monthGrid: siempre 6 semanas, el día 1 en la columna del primer día de la semana', () => {
  // Diciembre de 2026 empieza el martes (ISO 2).
  const sunday = monthGrid('2026-12', 7)
  assert.equal(sunday.length, 6)
  assert.ok(sunday.every((week) => week.length === 7))
  assert.equal(sunday[0]!.findIndex((cell) => cell.day === 1), 2)
  assert.equal(monthGrid('2026-12', 1)[0]!.findIndex((cell) => cell.day === 1), 1)
  assert.equal(monthGrid('2026-12', 6)[0]!.findIndex((cell) => cell.day === 1), 3)
  const all = sunday.flat().filter((cell) => cell.date)
  assert.equal(all.length, 31)
  assert.equal(all.at(-1)!.date, '2026-12-31')
  // Febrero de 2026 empieza el domingo: con la semana desde el domingo ocupa justo 4 filas y quedan 2 vacías.
  const feb = monthGrid('2026-02', 7)
  assert.equal(feb.length, 6)
  assert.equal(feb[4]!.every((cell) => cell.date === ''), true)
  assert.equal(monthGrid('2028-02', 1).flat().filter((cell) => cell.date).length, 29)
})

test('startOfWeek y endOfWeek con el primer día de la semana', () => {
  // 2026-12-02 es miércoles.
  assert.equal(startOfWeek('2026-12-02', 7), '2026-11-29')
  assert.equal(endOfWeek('2026-12-02', 7), '2026-12-05')
  assert.equal(startOfWeek('2026-12-02', 1), '2026-11-30')
  assert.equal(endOfWeek('2026-12-02', 1), '2026-12-06')
  assert.equal(startOfWeek('2026-11-30', 1), '2026-11-30')
})

test('localeFirstDay: getWeekInfo del idioma, la extensión -u-fw- y lunes si no se puede', () => {
  assert.equal(localeFirstDay('en-US'), 7)
  assert.equal(localeFirstDay('en-GB'), 1)
  assert.equal(localeFirstDay('es-AR'), 1)
  assert.equal(localeFirstDay('pt-BR'), 7)
  assert.equal(localeFirstDay('ar-EG'), 6)
  assert.equal(localeFirstDay('en-US-u-fw-mon'), 1)
  assert.equal(localeFirstDay('not a locale!'), 1)
})

test('formatos: gregoriano y dígitos 0–9 en cualquier idioma, nombres de los días desde el lunes', () => {
  assert.equal(formatFullDate('en-US', '2026-12-02'), 'Wednesday, December 2, 2026')
  assert.equal(formatMonthYear('en-US', '2026-12'), 'December 2026')
  assert.equal(formatHeadline('en-US', '2026-12-02'), 'Wed, Dec 2')
  assert.match(formatMonthYear('fa-IR', '2026-12'), /2026/)
  assert.match(formatFullDate('ar-EG', '2026-12-02'), /2026/)
  assert.doesNotMatch(formatFullDate('ar-SA', '2026-12-02'), /[٠-٩]/)
  assert.deepEqual(weekdayNames('en-US', 'narrow'), ['M', 'T', 'W', 'T', 'F', 'S', 'S'])
  assert.equal(weekdayNames('en-US', 'long')[0], 'Monday')
  assert.equal(formatMonthYear('en-US', '0050-03'), 'March 50')
  assert.match(localToday(), /^\d{4}-\d{2}-\d{2}$/)
})
