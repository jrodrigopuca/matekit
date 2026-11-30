// TextFieldTextarea que crece con el texto hasta `maxRows` líneas (M18, hallado por mk-mail), con
// `field-sizing: content` (comprobado el 2026-11-30 en Chrome 158, Firefox 159 y WebKit 27.2 de
// Playwright; docs/motores.md).
import { describe, expect, test } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { TextField, TextFieldLabel, TextFieldTextarea } from './TextField.tsx'
import { render, style } from '../../test/render.tsx'

const q = (c: ParentNode, sel: string) => c.querySelector(sel) as HTMLTextAreaElement

// Alto esperado para n líneas: n × line-height más los rellenos de arriba y abajo.
const heightFor = (el: HTMLTextAreaElement, lines: number) => {
  const s = style(el)
  return lines * parseFloat(s.lineHeight) + parseFloat(s.paddingTop) + parseFloat(s.paddingBottom)
}
const height = (el: Element) => el.getBoundingClientRect().height

describe('TextFieldTextarea maxRows', () => {
  test('crece con el texto desde rows hasta maxRows y después se desplaza', async () => {
    const c = await render(
      <TextField>
        <TextFieldTextarea aria-label="Message" rows={1} maxRows={4} />
      </TextField>,
    )
    const t = q(c, 'textarea')
    expect(height(t)).toBeCloseTo(heightFor(t, 1), 1)
    await userEvent.type(t, 'one{Shift>}{Enter}{/Shift}two')
    await expect.poll(() => height(t)).toBeCloseTo(heightFor(t, 2), 1)
    await userEvent.type(t, '{Shift>}{Enter}{/Shift}3{Shift>}{Enter}{/Shift}4{Shift>}{Enter}{/Shift}5{Shift>}{Enter}{/Shift}6')
    await expect.poll(() => height(t)).toBeCloseTo(heightFor(t, 4), 1)
    expect(t.scrollHeight).toBeGreaterThan(t.clientHeight)
    // Al borrar vuelve a una línea.
    await userEvent.clear(t)
    await expect.poll(() => height(t)).toBeCloseTo(heightFor(t, 1), 1)
  })

  test('sin rows, el mínimo es el del textarea nativo (2 líneas)', async () => {
    const c = await render(
      <TextField>
        <TextFieldLabel>Notes</TextFieldLabel>
        <TextFieldTextarea maxRows={5} />
      </TextField>,
    )
    const t = q(c, 'textarea')
    expect(height(t)).toBeCloseTo(heightFor(t, 2), 1)
    expect(t.dataset['maxRows']).toBe('5')
  })

  test('un valor inicial largo ya llega al máximo, también en el HTML del servidor (CSS, sin efecto)', async () => {
    const c = await render(
      <TextField>
        <TextFieldTextarea aria-label="Message" rows={1} maxRows={3} defaultValue={'a\nb\nc\nd\ne'} />
      </TextField>,
    )
    const t = q(c, 'textarea')
    expect(height(t)).toBeCloseTo(heightFor(t, 3), 1)
    expect(style(t).getPropertyValue('field-sizing')).toBe('content')
  })

  test('sin maxRows no cambia: alto fijo de rows', async () => {
    const c = await render(
      <TextField>
        <TextFieldTextarea aria-label="Message" rows={2} defaultValue={'a\nb\nc\nd\ne'} />
      </TextField>,
    )
    const t = q(c, 'textarea')
    expect(height(t)).toBeCloseTo(heightFor(t, 2), 1)
    expect(t.hasAttribute('data-max-rows')).toBe(false)
  })

  test('campo sin etiqueta: placeholder visible desde el inicio y nombre por aria-label', async () => {
    const c = await render(
      <TextField>
        <TextFieldTextarea aria-label="Message Ana" placeholder="Message" rows={1} maxRows={5} />
      </TextField>,
    )
    expect(page.getByRole('textbox', { name: 'Message Ana' }).element()).toBe(q(c, 'textarea'))
    // Sin TextFieldLabel no hay etiqueta que flote: el placeholder se ve en reposo.
    expect(getComputedStyle(q(c, 'textarea'), '::placeholder').opacity).not.toBe('0')
  })
})
