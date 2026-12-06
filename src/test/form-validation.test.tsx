// Un formulario con varios controles de matekit (ADR-0054): el foco va al primer campo inválido en el orden del
// formulario, sea del tipo que sea, y ninguno muestra la burbuja. Un control nativo ajeno a matekit sigue con su
// comportamiento (su `invalid` no se cancela y el navegador lo enfoca).
import { describe, expect, test } from 'vitest'
import { userEvent } from 'vitest/browser'
import {
  Select,
  SelectContent,
  SelectLabel,
  SelectOption,
  TextField,
  TextFieldInput,
  TextFieldLabel,
  TimeInput,
  DateInput,
} from '../index.ts'
import { render } from './render.tsx'

const q = <T extends Element = HTMLElement>(c: ParentNode, sel: string) => c.querySelector(sel) as T

function EventForm({ before }: { before?: boolean }) {
  return (
    <form onSubmit={(e) => e.preventDefault()}>
      {before && <input id="plain" aria-label="Plain" required />}
      <TextField>
        <TextFieldLabel>Title</TextFieldLabel>
        <TextFieldInput name="title" required defaultValue="Standup" />
      </TextField>
      <Select name="room" required>
        <SelectLabel>Room</SelectLabel>
        <SelectContent>
          <SelectOption value="a">Room A</SelectOption>
        </SelectContent>
      </Select>
      <DateInput name="day" locale="en-US" required />
      <TimeInput name="start" aria-label="Start" hourCycle={24} required />
      <TextField>
        <TextFieldLabel>Notes</TextFieldLabel>
        <TextFieldInput name="notes" required />
      </TextField>
    </form>
  )
}

describe('formulario con varios campos de matekit (ADR-0054)', () => {
  test('el foco va al primer inválido (el Select) y todos quedan en error sin burbuja', async () => {
    const c = await render(<EventForm />)
    const form = q<HTMLFormElement>(c, 'form')
    const events: Event[] = []
    form.addEventListener('invalid', (e) => events.push(e), true)
    form.requestSubmit()
    expect(events).toHaveLength(4)
    expect(events.every((e) => e.defaultPrevented)).toBe(true)
    await expect.poll(() => document.activeElement).toBe(q(c, '[role="combobox"]'))
    expect(q(c, '.mk-select').hasAttribute('data-error')).toBe(true)
    expect(q(c, '.mk-date-input').hasAttribute('data-error')).toBe(true)
    expect(q(c, '.mk-time-input').hasAttribute('data-error')).toBe(true)
    expect(q(c, '.mk-text-field:has([name="notes"])').hasAttribute('data-error')).toBe(true)
    expect(q(c, '.mk-text-field:has([name="title"])').hasAttribute('data-error')).toBe(false)
    // Corregir uno no toca a los demás; un nuevo envío lleva el foco al siguiente inválido.
    await userEvent.keyboard('{Enter}{Enter}')
    await expect.poll(() => q(c, '.mk-select').hasAttribute('data-error')).toBe(false)
    form.requestSubmit()
    await expect.poll(() => document.activeElement).toBe(q(c, '.mk-date-input-input'))
    expect(q(c, '.mk-time-input').hasAttribute('data-error')).toBe(true)
  })

  test('un control nativo inválido antes: no se cancela su evento y matekit no le roba el foco', async () => {
    const c = await render(<EventForm before />)
    const form = q<HTMLFormElement>(c, 'form')
    const plain = q<HTMLInputElement>(c, '#plain')
    const events: Event[] = []
    plain.addEventListener('invalid', (e) => events.push(e))
    form.requestSubmit()
    expect(events.map((e) => e.defaultPrevented)).toEqual([false])
    await expect.poll(() => document.activeElement).toBe(plain)
    expect(q(c, '.mk-select').hasAttribute('data-error')).toBe(true)
  })
})
