// La lectura flexible de DateInput (src/internal/date-input.ts, ADR-0052, entrega B): el formato del idioma, los
// separadores intercambiables, los 8 dígitos seguidos, el ISO pegado, el año de dos dígitos con la ventana y lo
// que no es una fecha.
// Uso: pnpm test

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formatDateText, formatPlaceholder, localeDateFormat, parseDateText, windowYear, type DateFormat } from '../src/internal/date-input.ts'

const US = localeDateFormat('en-US')
const AR = localeDateFormat('es-AR')
const OPTS = { resolveShortYear: false, referenceYear: 2026, min: '1900-01-01', max: '2100-12-31' }
const COMMIT = { ...OPTS, resolveShortYear: true }
const value = (text: string, format: DateFormat, options = OPTS) => {
  const r = parseDateText(text, format, options)
  return r.status === 'date' ? r.value : r.status
}

test('formato del idioma: orden y separador, sin marcas de dirección', () => {
  assert.deepEqual(US, { order: ['month', 'day', 'year'], separator: '/' })
  assert.deepEqual(AR, { order: ['day', 'month', 'year'], separator: '/' })
  assert.deepEqual(localeDateFormat('de-DE'), { order: ['day', 'month', 'year'], separator: '.' })
  assert.deepEqual(localeDateFormat('ja-JP'), { order: ['year', 'month', 'day'], separator: '/' })
  assert.deepEqual(localeDateFormat('ar-EG'), { order: ['day', 'month', 'year'], separator: '/' })
  // fa-IR tiene el calendario persa por defecto: con el gregoriano forzado, año/mes/día.
  assert.deepEqual(localeDateFormat('fa-IR'), { order: ['year', 'month', 'day'], separator: '/' })
  assert.equal(formatPlaceholder(US, { day: 'dd', month: 'mm', year: 'yyyy' }), 'mm/dd/yyyy')
  assert.equal(formatPlaceholder(AR, { day: 'dd', month: 'mm', year: 'aaaa' }), 'dd/mm/aaaa')
  assert.equal(formatDateText('2026-12-02', US), '12/02/2026')
  assert.equal(formatDateText('2026-12-02', AR), '02/12/2026')
  assert.equal(formatDateText('0050-03-01', AR), '01/03/0050')
  assert.equal(formatDateText('', AR), '')
})

test('separadores intercambiables: /, -, . y espacios valen igual en cualquier idioma', () => {
  for (const text of ['2/12/2026', '2-12-2026', '2.12.2026', '2 12 2026', '02/12/2026', ' 2 / 12 / 2026 ', '2.12-2026']) {
    assert.equal(value(text, AR), '2026-12-02', text)
  }
  assert.equal(value('12.2.2026', US), '2026-12-02')
  assert.equal(value('2026-12-02', localeDateFormat('ja-JP')), '2026-12-02')
})

test('8 dígitos seguidos en el orden del idioma; 6 con el año de dos al confirmar', () => {
  assert.equal(value('02122026', AR), '2026-12-02')
  assert.equal(value('12022026', US), '2026-12-02')
  assert.equal(value('021226', AR), 'incomplete')
  assert.equal(value('021226', AR, COMMIT), '2026-12-02')
  assert.equal(value('0212', AR), 'incomplete')
  assert.equal(value('021220261', AR), 'invalid')
})

test('ISO pegado (año de cuatro cifras primero) en cualquier idioma', () => {
  assert.equal(value('2026-12-02', AR), '2026-12-02')
  assert.equal(value('2026-12-02', US), '2026-12-02')
})

test('incompleto mientras se escribe; inválido si no es una fecha real o tiene letras', () => {
  assert.equal(value('', AR), 'empty')
  assert.equal(value('   ', AR), 'empty')
  for (const text of ['2', '2/', '2/12', '2/12/', '2/12/2', '2/12/202']) assert.equal(value(text, AR), 'incomplete', text)
  assert.equal(value('30/02/2026', AR), 'invalid')
  assert.equal(value('29/02/2026', AR), 'invalid')
  assert.equal(value('29/02/2028', AR), '2028-02-29')
  assert.equal(value('31/13/2026', AR), 'invalid')
  assert.equal(value('00/12/2026', AR), 'invalid')
  assert.equal(value('2/12/0000', AR), 'invalid')
  assert.equal(value('2/12/2026/1', AR), 'invalid')
  assert.equal(value('2 dic 2026', AR), 'invalid')
  assert.equal(value('123/12/2026', AR), 'invalid')
})

test('año de dos dígitos: solo al confirmar, con la ventana de 80 años antes a 19 después', () => {
  assert.equal(value('2/12/26', AR), 'incomplete')
  assert.equal(value('2/12/26', AR, COMMIT), '2026-12-02')
  assert.equal(value('2/12/85', AR, COMMIT), '1985-12-02')
  assert.equal(value('2/12/45', AR, COMMIT), '2045-12-02')
  assert.equal(value('2/12/46', AR, COMMIT), '1946-12-02')
  assert.equal(value('2/12/00', AR, COMMIT), '2000-12-02')
  assert.equal(windowYear(26, 2026), 2026)
  assert.equal(windowYear(45, 2026), 2045)
  assert.equal(windowYear(46, 2026), 1946)
  assert.equal(windowYear(85, 2026), 1985)
  assert.equal(windowYear(99, 2026), 1999)
  // La ventana se mueve con el año de referencia.
  assert.equal(windowYear(46, 2027), 2046)
  assert.equal(windowYear(47, 2027), 1947)
  assert.equal(windowYear(5, 2090), 2105)
})

test('año de dos dígitos: el otro siglo gana si solo él cae dentro de min/max', () => {
  const birth = { ...COMMIT, max: '2026-12-02' }
  // 30 → 2030 pasa de max (hoy): 1930.
  assert.equal(value('2/12/30', AR, birth), '1930-12-02')
  // 20 → 2020 está dentro: queda.
  assert.equal(value('2/12/20', AR, birth), '2020-12-02')
  // Una fecha futura con min hoy: 85 → 1985 queda antes de min, 2085 entra.
  assert.equal(value('2/12/85', AR, { ...COMMIT, min: '2026-12-02' }), '2085-12-02')
  // Si ninguno entra, queda el de la ventana (el componente muestra el error de rango).
  assert.equal(value('2/12/85', AR, { ...COMMIT, min: '2026-12-02', max: '2027-12-31' }), '1985-12-02')
})
