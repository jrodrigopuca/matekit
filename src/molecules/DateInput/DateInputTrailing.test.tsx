// DateInputTrailing (ADR-0056): el icono o botón al final del campo de fecha, en el lugar de 48 del icono final del
// TextField, después del input en el DOM y en el orden de Tab, con el color de error del campo.
import { renderToString } from 'react-dom/server'
import { describe, expect, test } from 'vitest'
import { userEvent } from 'vitest/browser'
import { DateInput, DateInputLabel, DateInputSupporting } from './DateInput.tsx'
import { DateInputTrailing } from './DateInputSlots.tsx'
import { TextField, TextFieldInput, TextFieldLabel } from '../TextField/TextField.tsx'
import { TextFieldTrailing } from '../TextField/TextFieldSlots.tsx'
import { IconButton } from '../IconButton/IconButton.tsx'
import { TodayIcon } from '../../icons/index.ts'
import { render, roleColor, style } from '../../test/render.tsx'

const q = <T extends Element = HTMLElement>(c: ParentNode, sel: string) => c.querySelector(sel) as T
const field = (c: ParentNode = document) => q<HTMLInputElement>(c, '.mk-date-input-input')
// Posición y tamaño de un elemento desde la esquina del campo.
const at = (root: Element, el: Element) => {
  const f = root.getBoundingClientRect()
  const r = el.getBoundingClientRect()
  return { x: r.left - f.left, y: r.top - f.top, width: r.width, height: r.height }
}
const expectBoxClose = (actual: ReturnType<typeof at>, expected: ReturnType<typeof at>, what: string) => {
  for (const k of ['x', 'y', 'width', 'height'] as const) expect(actual[k], `${what} ${k}`).toBeCloseTo(expected[k], 2)
}
const following = (a: Node, b: Node) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0

// Un rol mezclado con transparente, como lo devuelve getComputedStyle.
function mixColor(role: string, percent: number): string {
  const probe = document.createElement('span')
  probe.style.color = `color-mix(in srgb, var(--md-sys-color-${role}) ${percent}%, transparent)`
  document.body.append(probe)
  const value = getComputedStyle(probe).color
  probe.remove()
  return value
}

function Calendar({ disabled }: { disabled?: boolean | undefined }) {
  return (
    <IconButton label="Choose from calendar" aria-haspopup="dialog" disabled={disabled}>
      <TodayIcon />
    </IconButton>
  )
}

describe('ubicación: el lugar de 48 al final del campo', () => {
  test('las mismas medidas que TextFieldTrailing en un TextField delineado; el campo sigue en 280 y el texto se achica', async () => {
    const c = await render(
      <>
        {/* Escrita antes que la etiqueta: igual va al final. */}
        <DateInput className="di" locale="es-AR">
          <DateInputTrailing><Calendar /></DateInputTrailing>
          <DateInputLabel>Date</DateInputLabel>
        </DateInput>
        <TextField className="tf" variant="outlined">
          <TextFieldLabel>Date</TextFieldLabel>
          <TextFieldInput />
          <TextFieldTrailing><Calendar /></TextFieldTrailing>
        </TextField>
        <DateInput className="plain" locale="es-AR" />
      </>,
    )
    const di = q(c, '.di')
    const tf = q(c, '.tf')
    expect(di.getBoundingClientRect().width).toBeCloseTo(280, 2)
    for (const sel of ['.mk-text-field-trailing', '.mk-icon-button', '.mk-icon-button .mk-icon', '.mk-text-field-input', '.mk-text-field-container'])
      expectBoxClose(at(di, q(di, sel)), at(tf, q(tf, sel)), sel)
    // El área de 48 a 232 del inicio, centrada en los 56; el IconButton de 40 en el medio.
    expectBoxClose(at(di, q(di, '.mk-text-field-trailing')), { x: 232, y: 4, width: 48, height: 48 }, 'área')
    expectBoxClose(at(di, q(di, '.mk-icon-button')), { x: 236, y: 8, width: 40, height: 40 }, 'IconButton')
    expect(style(field(di)).paddingRight).toBe('4px')
    expect(field(di).getBoundingClientRect().width).toBeLessThan(field(q(c, '.plain')).getBoundingClientRect().width)
  })

  test('un icono suelto: 24 centrado en el área', async () => {
    const c = await render(
      <DateInput locale="es-AR">
        <DateInputTrailing><TodayIcon /></DateInputTrailing>
      </DateInput>,
    )
    const root = q(c, '.mk-date-input')
    expectBoxClose(at(root, q(root, '.mk-text-field-trailing .mk-icon')), { x: 244, y: 16, width: 24, height: 24 }, 'icono')
  })

  for (const wrapped of [false, true]) {
    test(`después del input y antes de la ayuda en el DOM, aunque se escriba antes${wrapped ? ' (en un fragmento)' : ''}; Tab llega al campo y después al botón`, async () => {
      const parts = (
        <>
          <DateInputSupporting>Today or later</DateInputSupporting>
          <DateInputTrailing><Calendar /></DateInputTrailing>
        </>
      )
      const c = await render(
        <DateInput locale="es-AR">
          {wrapped ? parts : parts.props.children}
          <DateInputLabel>Date</DateInputLabel>
        </DateInput>,
      )
      const trailing = q(c, '.mk-text-field-trailing')
      expect(following(field(c), trailing)).toBe(true)
      expect(following(trailing, q(c, '.mk-text-field-supporting'))).toBe(true)
      // Visualmente, al final de la fila del campo.
      expect(trailing.getBoundingClientRect().left).toBeGreaterThanOrEqual(field(c).getBoundingClientRect().right - 0.5)
      await userEvent.tab()
      expect(document.activeElement).toBe(field(c))
      await userEvent.tab()
      expect(document.activeElement).toBe(q(c, '.mk-icon-button'))
    })
  }

  test('HTML del servidor: el botón ya va después del input y antes de la ayuda', () => {
    const html = renderToString(
      <DateInput locale="es-AR">
        <DateInputSupporting>Today or later</DateInputSupporting>
        <DateInputTrailing><Calendar /></DateInputTrailing>
      </DateInput>,
    )
    const input = html.indexOf('mk-date-input-input')
    const trailing = html.indexOf('mk-text-field-trailing')
    const supporting = html.indexOf('mk-text-field-supporting')
    expect(input).toBeGreaterThan(-1)
    expect(trailing).toBeGreaterThan(input)
    expect(supporting).toBeGreaterThan(trailing)
  })

  test('className y props nativas llegan al <span>', async () => {
    const c = await render(
      <DateInput locale="es-AR">
        <DateInputTrailing className="mine" data-testid="t" title="x"><TodayIcon /></DateInputTrailing>
      </DateInput>,
    )
    const t = q(c, '[data-testid="t"]')
    expect(t.tagName).toBe('SPAN')
    expect(t.classList.contains('mk-text-field-trailing')).toBe(true)
    expect(t.classList.contains('mk-date-input-trailing')).toBe(true)
    expect(t.classList.contains('mine')).toBe(true)
    expect(t.title).toBe('x')
  })
})

describe('color: el del icono final del campo, también en error', () => {
  const colors = (c: ParentNode) => ({
    button: style(q(c, '.mk-icon-button')).color,
    icon: style(q(c, '.plain-icon')).color,
  })
  const Both = (props: { error?: boolean | undefined; required?: boolean | undefined; disabled?: boolean | undefined }) => (
    <DateInput locale="es-AR" name="d" {...props}>
      <DateInputTrailing><Calendar disabled={props.disabled} /></DateInputTrailing>
      <DateInputTrailing className="plain-icon"><TodayIcon /></DateInputTrailing>
    </DateInput>
  )

  test('en reposo: on-surface-variant', async () => {
    const c = await render(<Both />)
    expect(colors(c)).toEqual({ button: roleColor('on-surface-variant'), icon: roleColor('on-surface-variant') })
  })

  test('fecha inválida (error propio): error', async () => {
    const c = await render(<Both />)
    await userEvent.type(field(c), '31/02/2026')
    await userEvent.unhover(field(c))
    await expect.poll(() => q(c, '.mk-date-input').hasAttribute('data-error')).toBe(true)
    expect(colors(c)).toEqual({ button: roleColor('error'), icon: roleColor('error') })
  })

  test('required vacío al enviar (error del navegador, ADR-0054): error', async () => {
    const c = await render(
      <form onSubmit={(e) => e.preventDefault()}>
        <Both required />
      </form>,
    )
    q<HTMLFormElement>(c, 'form').requestSubmit()
    await expect.poll(() => q(c, '.mk-date-input').hasAttribute('data-error')).toBe(true)
    expect(colors(c)).toEqual({ button: roleColor('error'), icon: roleColor('error') })
  })

  test('el error de la app: error', async () => {
    const c = await render(<Both error />)
    expect(colors(c)).toEqual({ button: roleColor('error'), icon: roleColor('error') })
  })

  test('deshabilitado, con disabled en el IconButton (lo pide el JSDoc): los dos en on-surface al 38 %', async () => {
    const c = await render(<Both disabled />)
    expect((q(c, '.mk-icon-button') as HTMLButtonElement).disabled).toBe(true)
    const off = mixColor('on-surface', 38)
    expect(colors(c)).toEqual({ button: off, icon: off })
  })
})
