// El calendario en un navegador sin Temporal (Safari anterior a 27.3, hallazgo 51 de mk-mail): se dibuja y elige con la
// implementación de temporalito. Va en su archivo porque temporalito elige al cargarse: acá se reemplaza su entrada
// por la implementación (`temporalito/implementation`, que nunca usa el nativo) y se quita el global, así un uso directo
// de `Temporal` en matekit falla. Que la entrada la elija cuando falta el nativo lo prueba tests/date.test.ts.

import { afterAll, beforeAll, expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { useState } from 'react'
import { DateInput, DateInputCalendar, DateInputLabel, DatePicker } from '../../index.ts'
import { render } from '../../test/render.tsx'

vi.mock('temporalito', () => import('temporalito/implementation'))

const saved = globalThis.Temporal
beforeAll(() => {
  // @ts-expect-error: se quita a propósito para simular un navegador sin Temporal.
  delete globalThis.Temporal
})
afterAll(() => {
  globalThis.Temporal = saved
})

const day = (root: ParentNode, name: string) =>
  [...root.querySelectorAll<HTMLElement>('.mk-date-picker-day')].find((e) => e.getAttribute('aria-label')?.includes(name))

test.each(['modal', 'docked'] as const)('sin Temporal nativo, el DatePicker %s se dibuja, se recorre y elige', async (variant) => {
  const onValueChange = vi.fn()
  const c = await render(
    <DatePicker aria-label="When" variant={variant} locale="en-US" defaultValue="2028-02-29" onValueChange={onValueChange} />,
  )
  const start = day(c, 'February 29, 2028')!
  expect(start.matches('[aria-selected="true"], [aria-selected="true"] *')).toBe(true)
  await userEvent.click(start)
  await userEvent.keyboard('{ArrowRight}')
  await expect.poll(() => document.activeElement?.getAttribute('aria-label')).toContain('March 1, 2028')
  await userEvent.keyboard('{Enter}')
  expect(onValueChange.mock.lastCall?.[0]).toBe('2028-03-01')
})

test('sin Temporal nativo, el DateInputCalendar abre y escribe la fecha en el campo', async () => {
  function Field() {
    const [date, setDate] = useState('2026-12-24')
    return (
      <DateInput value={date} onValueChange={setDate} locale="en-US">
        <DateInputLabel>Date</DateInputLabel>
        <DateInputCalendar />
      </DateInput>
    )
  }
  const c = await render(<Field />)
  await userEvent.click(c.querySelector<HTMLElement>('button')!)
  await expect.poll(() => day(document, 'December 31, 2026')).toBeTruthy()
  await userEvent.click(day(document, 'December 31, 2026')!)
  await userEvent.click([...document.querySelectorAll('button')].find((b) => b.textContent === 'OK')!)
  await expect.poll(() => c.querySelector('input')!.value).toBe('12/31/2026')
})
