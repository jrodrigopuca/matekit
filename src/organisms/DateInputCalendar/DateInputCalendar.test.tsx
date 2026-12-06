// DateInputCalendar (ADR-0058, entrega B): el botón de calendario del DateInput y la capa docked del kit (360, radio
// 16, Surface Container High, sin sombra, 7 debajo del texto de ayuda, Cancel y OK en la vista de días), con borrador,
// foco de APG y el modal en una ventana compacta.
import { useState } from 'react'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { DateInput, DateInputLabel, DateInputSupporting, type DateInputChangeEvent } from '../../molecules/DateInput/DateInput.tsx'
import { DateInputTrailing } from '../../molecules/DateInput/DateInputSlots.tsx'
import { IconButton } from '../../molecules/IconButton/IconButton.tsx'
import { TodayIcon } from '../../icons/index.ts'
import { render, roleColor, style } from '../../test/render.tsx'
import { hydrate } from '../../test/hydrate.tsx'
import { fallbackPosition } from '../../internal/anchor-position.ts'
import { DateInputCalendar, type DateInputCalendarOpenChangeReason } from './DateInputCalendar.tsx'

const q = <T extends Element = HTMLElement>(c: ParentNode, sel: string) => c.querySelector(sel) as T
const rect = (el: Element) => el.getBoundingClientRect()
const field = (c: ParentNode = document) => q<HTMLInputElement>(c, '.mk-date-input-input')
const button = (c: ParentNode = document) => q<HTMLButtonElement>(c, '.mk-date-input-calendar-trailing .mk-icon-button')
const layer = () => document.querySelector<HTMLElement>('.mk-date-input-calendar')
const isOpen = () => layer()?.matches(':popover-open') === true
const day = (date: string) => q<HTMLButtonElement>(document, `.mk-date-input-calendar .mk-date-picker-day[data-date="${date}"]`)
const actions = () => [...document.querySelectorAll<HTMLButtonElement>('.mk-date-input-calendar-actions .mk-button')]
const okButton = () => actions().find((b) => b.textContent === 'OK')!
const cancelButton = () => actions().find((b) => b.textContent === 'Cancel')!
const following = (a: Node, b: Node) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0

// Ventana de escritorio para el docked; la de las pruebas (414 de ancho) es compacta.
const BASE = { width: 414, height: 896 }
const DESKTOP = { width: 1280, height: 900 }
async function viewport(size: { width: number; height: number }) {
  if (window.innerWidth === size.width && window.innerHeight === size.height) return
  await page.viewport(size.width, size.height)
  await expect.poll(() => [window.innerWidth, window.innerHeight]).toEqual([size.width, size.height])
}
afterEach(async () => {
  await viewport(BASE)
})

interface PickerProps {
  value?: string
  min?: string
  max?: string
  disabled?: boolean
  isDateDisabled?: (date: string) => boolean
  onValueChange?: (value: string, event: DateInputChangeEvent) => void
  onOpenChange?: (open: boolean, reason: DateInputCalendarOpenChangeReason) => void
  supporting?: boolean
  style?: React.CSSProperties
}

// Un DateInput controlado con su calendario, escrito antes que la etiqueta (igual va al final del campo).
function Picker({ value: initial = '', supporting = true, onValueChange, onOpenChange, style: wrapperStyle, ...props }: PickerProps) {
  const [value, setValue] = useState(initial)
  return (
    <div style={{ padding: 16, ...wrapperStyle }}>
      <DateInput
        locale="en-US"
        today="2026-12-02"
        value={value}
        onValueChange={(v, e) => {
          setValue(v)
          onValueChange?.(v, e)
        }}
        {...props}
      >
        <DateInputCalendar onOpenChange={onOpenChange} />
        <DateInputLabel>Start date</DateInputLabel>
        {supporting && <DateInputSupporting>MM/DD/YYYY</DateInputSupporting>}
      </DateInput>
      <input className="next" aria-label="Next" />
      <p id="outside" style={{ position: 'fixed', top: 0, right: 0, margin: 0 }}>
        Outside
      </p>
    </div>
  )
}

async function openCalendar(c: ParentNode = document) {
  await userEvent.click(button(c))
  await expect.poll(isOpen).toBe(true)
}

describe('docked (ventana de escritorio)', () => {
  beforeEach(async () => {
    await viewport(DESKTOP)
  })

  test('el botón: el lugar de 48 de DateInputTrailing con calendar_today, después del input y antes de la ayuda; nombre, aria-haspopup y aria-expanded', async () => {
    const c = await render(
      <>
        <Picker />
        <DateInput className="ref" locale="en-US">
          <DateInputLabel>Start date</DateInputLabel>
          <DateInputTrailing>
            <IconButton label="Choose from calendar">
              <TodayIcon />
            </IconButton>
          </DateInputTrailing>
          <DateInputSupporting>MM/DD/YYYY</DateInputSupporting>
        </DateInput>
      </>,
    )
    const root = q(c, '.mk-date-input')
    const ref = q(c, '.ref')
    const at = (r: Element, el: Element) => ({ x: rect(el).left - rect(r).left, y: rect(el).top - rect(r).top, w: rect(el).width, h: rect(el).height })
    for (const sel of ['.mk-text-field-trailing', '.mk-icon-button', '.mk-icon-button .mk-icon', '.mk-text-field-input']) {
      const a = at(root, q(root, sel))
      const b = at(ref, q(ref, sel))
      for (const k of ['x', 'y', 'w', 'h'] as const) expect(a[k], `${sel} ${k}`).toBeCloseTo(b[k], 2)
    }
    // El mismo icono que TodayIcon (calendar_today).
    expect(q(root, '.mk-icon-button .mk-icon').outerHTML).toBe(q(ref, '.mk-icon-button .mk-icon').outerHTML)
    const b = button(c)
    expect(b.getAttribute('aria-label')).toBe('Choose from calendar')
    expect(b.getAttribute('aria-haspopup')).toBe('dialog')
    expect(b.getAttribute('aria-expanded')).toBe('false')
    expect(following(field(root), b)).toBe(true)
    expect(following(b, q(root, '.mk-text-field-supporting'))).toBe(true)
    expect(style(b).color).toBe(roleColor('on-surface-variant'))
  })

  test('abre una capa no modal (popover, role="dialog") nombrada por la etiqueta del campo; aria-expanded y aria-controls acompañan', async () => {
    const c = await render(<Picker value="2026-12-15" />)
    await openCalendar(c)
    const l = layer()!
    expect(l.getAttribute('role')).toBe('dialog')
    expect(l.tagName).toBe('DIV')
    expect(l.getAttribute('aria-modal')).toBeNull()
    expect(document.getElementById(l.getAttribute('aria-labelledby')!)?.textContent).toBe('Start date')
    expect(button(c).getAttribute('aria-expanded')).toBe('true')
    expect(button(c).getAttribute('aria-controls')).toBe(l.id)
    expect(q(l, '.mk-date-picker').dataset['variant']).toBe('docked')
    // No modal: el resto de la página sigue tomando el puntero.
    await userEvent.click(field(c))
    expect(document.activeElement).toBe(field(c))
  })

  test('el foco entra a la fecha elegida, o a hoy sin valor', async () => {
    const c = await render(<Picker value="2026-12-15" />)
    await openCalendar(c)
    expect(document.activeElement).toBe(day('2026-12-15'))
    await userEvent.keyboard('{Escape}')
    await expect.poll(isOpen).toBe(false)
    const d = await render(<Picker />)
    await openCalendar(d)
    expect(document.activeElement).toBe(day('2026-12-02'))
  })

  test('medidas del kit: 360, radio 16, Surface Container High, sin sombra, 7 debajo del texto de ayuda y alineada al inicio del campo; días 460 con acciones de 56', async () => {
    const c = await render(<Picker value="2026-12-15" />)
    await openCalendar(c)
    const l = layer()!
    const s = style(l)
    expect(rect(l).width).toBeCloseTo(360, 2)
    expect(s.borderTopLeftRadius).toBe('16px')
    expect(s.borderBottomRightRadius).toBe('16px')
    expect(s.backgroundColor).toBe(roleColor('surface-container-high'))
    expect(s.boxShadow).toBe('none')
    // El calendario no pone su tarjeta adentro de la capa.
    expect(style(q(l, '.mk-date-picker')).backgroundColor).toBe('rgba(0, 0, 0, 0)')
    expect(style(q(l, '.mk-date-picker')).borderTopLeftRadius).toBe('0px')
    const supporting = q(c, '.mk-text-field-supporting')
    expect(rect(l).top - rect(supporting).bottom).toBeCloseTo(7, 1)
    expect(rect(l).left).toBeCloseTo(rect(q(c, '.mk-date-input')).left, 1)
    expect(l.dataset['side']).toBe('bottom')
    expect(rect(l).height).toBeCloseTo(460, 1)
    const row = q(l, '.mk-date-input-calendar-actions')
    expect(rect(row).height).toBeCloseTo(56, 2)
    expect(style(row).padding).toBe('4px 12px')
    expect(style(row).columnGap).toBe('8px')
    expect(rect(row).bottom).toBeCloseTo(rect(l).bottom, 1)
    expect(actions().map((b) => [b.textContent, b.dataset['variant'], b.dataset['size']])).toEqual([
      ['Cancel', 'text', 'sm'],
      ['OK', 'text', 'sm'],
    ])
    expect(rect(okButton()).right).toBeCloseTo(rect(l).right - 12, 1)
    expect(rect(okButton()).left - rect(cancelButton()).right).toBeCloseTo(8, 1)
  })

  test('sin texto de ayuda, 7 debajo del campo', async () => {
    const c = await render(<Picker supporting={false} />)
    await openCalendar(c)
    expect(rect(layer()!).top - rect(q(c, '.mk-date-input')).bottom).toBeCloseTo(7, 1)
  })

  test('las acciones solo en la vista de días: en las listas de meses y de años, 428 sin acciones', async () => {
    const c = await render(<Picker value="2026-12-15" />)
    await openCalendar(c)
    const l = layer()!
    await userEvent.click(q(l, '.mk-date-picker-menu-button[data-part="month"]'))
    await expect.poll(() => q(l, '.mk-date-picker').dataset['view']).toBe('month')
    expect(style(q(l, '.mk-date-input-calendar-actions')).display).toBe('none')
    expect(rect(l).height).toBeCloseTo(428, 1)
    // Escape en la lista vuelve a los días y no cierra la capa.
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => q(l, '.mk-date-picker').dataset['view']).toBe('day')
    expect(isOpen()).toBe(true)
    expect(style(q(l, '.mk-date-input-calendar-actions')).display).toBe('flex')
    await userEvent.click(q(l, '.mk-date-picker-menu-button[data-part="year"]'))
    await expect.poll(() => q(l, '.mk-date-picker').dataset['view']).toBe('year')
    expect(rect(l).height).toBeCloseTo(428, 1)
  })

  test('elegir un día cambia el borrador; OK lo pasa al campo con onValueChange y el evento, cierra y devuelve el foco al botón', async () => {
    const onValueChange = vi.fn()
    const onOpenChange = vi.fn()
    const c = await render(<Picker value="2026-12-15" onValueChange={onValueChange} onOpenChange={onOpenChange} />)
    await openCalendar(c)
    await userEvent.click(day('2026-12-20'))
    expect(day('2026-12-20').closest('[role="gridcell"]')?.getAttribute('aria-selected')).toBe('true')
    // Todavía es un borrador.
    expect(onValueChange).not.toHaveBeenCalled()
    expect(field(c).value).toBe('12/15/2026')
    await userEvent.click(okButton())
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange.mock.calls[0]![0]).toBe('2026-12-20')
    expect((onValueChange.mock.calls[0]![1] as { type: string }).type).toBe('click')
    await expect.poll(isOpen).toBe(false)
    expect(field(c).value).toBe('12/20/2026')
    expect(document.activeElement).toBe(button(c))
    expect(button(c).getAttribute('aria-expanded')).toBe('false')
    expect(onOpenChange.mock.calls).toEqual([
      [true, 'trigger'],
      [false, 'confirm'],
    ])
  })

  test('sin controlar (defaultValue), OK también cambia el valor y el texto', async () => {
    const c = await render(
      <DateInput locale="en-US" today="2026-12-02" name="d">
        <DateInputCalendar />
      </DateInput>,
    )
    await openCalendar(c)
    await userEvent.click(day('2026-12-09'))
    await userEvent.click(okButton())
    await expect.poll(isOpen).toBe(false)
    expect(field(c).value).toBe('12/09/2026')
    expect(q<HTMLInputElement>(c, '.mk-date-input-native').value).toBe('2026-12-09')
  })

  for (const how of ['Cancel', 'Escape', 'afuera'] as const) {
    test(`${how} cierra sin cambiar el valor y el foco vuelve al botón`, async () => {
      const onValueChange = vi.fn()
      const onOpenChange = vi.fn()
      const c = await render(<Picker value="2026-12-15" onValueChange={onValueChange} onOpenChange={onOpenChange} />)
      await openCalendar(c)
      await userEvent.click(day('2026-12-20'))
      if (how === 'Cancel') await userEvent.click(cancelButton())
      else if (how === 'Escape') await userEvent.keyboard('{Escape}')
      else await userEvent.click(q(c, '#outside'))
      await expect.poll(isOpen).toBe(false)
      expect(onValueChange).not.toHaveBeenCalled()
      expect(field(c).value).toBe('12/15/2026')
      await expect.poll(() => document.activeElement).toBe(button(c))
      expect(button(c).getAttribute('aria-expanded')).toBe('false')
      expect(onOpenChange).toHaveBeenLastCalledWith(false, how === 'Cancel' ? 'cancel' : how === 'Escape' ? 'escape' : 'outside')
      // Al volver a abrir, el borrador arranca de nuevo en el valor.
      await openCalendar(c)
      expect(document.activeElement).toBe(day('2026-12-15'))
    })
  }

  test('un clic afuera en otro control cierra y deja el foco ahí', async () => {
    const c = await render(<Picker />)
    await openCalendar(c)
    await userEvent.click(q(c, '.next'))
    await expect.poll(isOpen).toBe(false)
    expect(document.activeElement).toBe(q(c, '.next'))
  })

  test('el botón abre y cierra (trigger); Tab fuera de la capa la cierra (focus-out) y el foco sigue', async () => {
    const onOpenChange = vi.fn()
    const c = await render(<Picker onOpenChange={onOpenChange} />)
    await openCalendar(c)
    await userEvent.click(button(c))
    await expect.poll(isOpen).toBe(false)
    expect(onOpenChange).toHaveBeenLastCalledWith(false, 'trigger')
    await openCalendar(c)
    okButton().focus()
    await userEvent.tab()
    await expect.poll(isOpen).toBe(false)
    expect(onOpenChange).toHaveBeenLastCalledWith(false, 'focus-out')
    expect(document.activeElement).toBe(q(c, '.next'))
  })

  test('controlado: open y onOpenChange; la app puede vetar el cierre', async () => {
    function Controlled() {
      const [open, setOpen] = useState(true)
      return (
        <DateInput locale="en-US" today="2026-12-02">
          <DateInputCalendar open={open} onOpenChange={(next, reason) => reason !== 'escape' && setOpen(next)} />
        </DateInput>
      )
    }
    const c = await render(<Controlled />)
    await expect.poll(isOpen).toBe(true)
    await expect.poll(() => document.activeElement).toBe(day('2026-12-02'))
    await userEvent.keyboard('{Escape}')
    expect(isOpen()).toBe(true)
    await userEvent.click(cancelButton())
    await expect.poll(isOpen).toBe(false)
    expect(document.activeElement).toBe(button(c))
  })

  test('arriba si abajo no entra: el borde de abajo 7 por encima del campo', async () => {
    const c = await render(<Picker style={{ position: 'fixed', bottom: 0, left: 40 }} />)
    await openCalendar(c)
    const l = layer()!
    expect(rect(l).bottom).toBeCloseTo(rect(q(c, '.mk-date-input')).top - 7, 1)
    expect(rect(l).top).toBeGreaterThanOrEqual(0)
    expect(l.dataset['side']).toBe('top')
  })

  test('min, max e isDateDisabled del campo llegan al calendario', async () => {
    const onValueChange = vi.fn()
    const c = await render(
      <Picker min="2026-12-05" max="2026-12-25" isDateDisabled={(d) => d === '2026-12-10'} onValueChange={onValueChange} />,
    )
    await openCalendar(c)
    expect(day('2026-12-04').getAttribute('aria-disabled')).toBe('true')
    expect(day('2026-12-26').getAttribute('aria-disabled')).toBe('true')
    expect(day('2026-12-10').getAttribute('aria-disabled')).toBe('true')
    expect(day('2026-12-11').getAttribute('aria-disabled')).toBeNull()
    // Un día no elegible no cambia el borrador: OK no cambia el valor.
    day('2026-12-10').click()
    await userEvent.click(okButton())
    expect(onValueChange).not.toHaveBeenCalled()
    // El mes siguiente está fuera de max.
    await openCalendar(c)
    expect(q(layer()!, '.mk-date-picker-next').getAttribute('aria-disabled')).toBe('true')
  })

  test('el idioma del campo llega al calendario', async () => {
    const c = await render(
      <DateInput locale="es-AR" today="2026-12-02" defaultValue="2026-12-15">
        <DateInputCalendar />
      </DateInput>,
    )
    await openCalendar(c)
    expect(day('2026-12-15').getAttribute('aria-label')).toMatch(/diciembre/)
  })

  test('con el campo deshabilitado, el botón también', async () => {
    const c = await render(<Picker disabled />)
    expect(button(c).disabled).toBe(true)
    button(c).click()
    await new Promise((r) => requestAnimationFrame(r))
    expect(layer()).toBeNull()
  })

  test('las props nativas y la ref llegan al botón; los textos se cambian por props', async () => {
    let ref: HTMLButtonElement | null = null
    const c = await render(
      <DateInput locale="en-US" today="2026-12-02">
        <DateInputCalendar
          ref={(el) => {
            ref = el
          }}
          data-testid="cal"
          label="Pick"
          cancelLabel="Back"
          confirmLabel="Done"
        />
      </DateInput>,
    )
    expect(ref).toBe(button(c))
    expect(button(c).dataset['testid']).toBe('cal')
    expect(button(c).getAttribute('aria-label')).toBe('Pick')
    await openCalendar(c)
    expect(actions().map((b) => b.textContent)).toEqual(['Back', 'Done'])
  })

  test('fuera de un DateInput lanza MK_PART_OUTSIDE_PARENT', async () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      await expect(render(<DateInputCalendar />)).rejects.toMatchObject({ code: 'MK_PART_OUTSIDE_PARENT' })
    } finally {
      errors.mockRestore()
    }
  })
})

describe('ventana compacta: el modal', () => {
  beforeEach(async () => {
    await viewport({ width: 390, height: 844 })
  })

  test('por debajo de 600 el mismo botón abre un DatePickerDialog modal con el calendario modal, encabezado, Cancel y OK', async () => {
    const onValueChange = vi.fn()
    const c = await render(<Picker value="2026-12-15" onValueChange={onValueChange} />)
    await userEvent.click(button(c))
    const dialog = q<HTMLDialogElement>(document, 'dialog.mk-date-picker-dialog')
    await expect.poll(() => dialog.matches(':modal')).toBe(true)
    expect(layer()).toBeNull()
    expect(q(dialog, '.mk-date-picker').dataset['variant']).toBe('modal')
    expect(q(dialog, '.mk-dialog-headline').textContent).toBe('Select date')
    expect(q(dialog, '.mk-date-picker-headline').textContent).not.toBe('')
    expect(document.activeElement).toBe(q(dialog, '.mk-date-picker-day[data-date="2026-12-15"]'))
    expect(button(c).getAttribute('aria-expanded')).toBe('true')
    await userEvent.click(q(dialog, '.mk-date-picker-day[data-date="2026-12-21"]'))
    expect(onValueChange).not.toHaveBeenCalled()
    const ok = [...dialog.querySelectorAll<HTMLButtonElement>('.mk-dialog-actions .mk-button')].find((b) => b.textContent === 'OK')!
    await userEvent.click(ok)
    await expect.poll(() => dialog.open).toBe(false)
    expect(onValueChange.mock.calls[0]![0]).toBe('2026-12-21')
    expect(field(c).value).toBe('12/21/2026')
    await expect.poll(() => document.activeElement).toBe(button(c))
  })

  // Hallado al usarlo en mk-mail (0.6.0): una fecha del campo fuera de `min` (escrita a mano, con su error) llegaba al
  // borrador, y la cabecera del modal mostraba una fecha que el calendario no deja elegir.
  test('una fecha del campo que no se puede elegir no pasa al borrador: la cabecera queda vacía y OK no la escribe', async () => {
    const onValueChange = vi.fn()
    const c = await render(<Picker value="2026-01-05" min="2026-12-02" onValueChange={onValueChange} />)
    await userEvent.click(button(c))
    const dialog = q<HTMLDialogElement>(document, 'dialog.mk-date-picker-dialog')
    await expect.poll(() => dialog.matches(':modal')).toBe(true)
    expect(q(dialog, '.mk-date-picker-headline').textContent).not.toContain('Jan')
    // El calendario abre en el mes de hoy, con el foco en hoy.
    expect(document.activeElement).toBe(q(dialog, '.mk-date-picker-day[data-date="2026-12-02"]'))
    const ok = [...dialog.querySelectorAll<HTMLButtonElement>('.mk-dialog-actions .mk-button')].find((b) => b.textContent === 'OK')!
    await userEvent.click(ok)
    await expect.poll(() => dialog.open).toBe(false)
    expect(onValueChange).not.toHaveBeenCalled()
    expect(field(c).value).toBe('01/05/2026')
  })

  test('Escape cierra el modal sin cambiar el valor y el foco vuelve al botón', async () => {
    const onOpenChange = vi.fn()
    const c = await render(<Picker value="2026-12-15" onOpenChange={onOpenChange} />)
    await userEvent.click(button(c))
    const dialog = q<HTMLDialogElement>(document, 'dialog.mk-date-picker-dialog')
    await expect.poll(() => dialog.open).toBe(true)
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => dialog.open).toBe(false)
    expect(onOpenChange).toHaveBeenLastCalledWith(false, 'escape')
    expect(field(c).value).toBe('12/15/2026')
    await expect.poll(() => document.activeElement).toBe(button(c))
  })

  test('una ventana ancha pero baja (menos de 480) también es compacta, como Dialog view="auto"', async () => {
    await viewport({ width: 900, height: 420 })
    const c = await render(<Picker />)
    await userEvent.click(button(c))
    await expect.poll(() => document.querySelector('dialog.mk-date-picker-dialog')?.matches(':modal')).toBe(true)
  })
})

describe('HTML del servidor e hidratación', () => {
  test('el servidor dibuja el botón (después del input, antes de la ayuda, con aria-expanded="false") sin la capa; hidrata sin errores y abre', async () => {
    await viewport(DESKTOP)
    const errors = vi.spyOn(console, 'error')
    const ui = (
      <DateInput locale="en-US" today="2026-12-02" defaultValue="2026-12-15">
        <DateInputSupporting>MM/DD/YYYY</DateInputSupporting>
        <DateInputCalendar />
        <DateInputLabel>Start date</DateInputLabel>
      </DateInput>
    )
    const Sibling = () => null
    const host = document.createElement('div')
    host.innerHTML = renderToString(
      <>
        {ui}
        <Sibling />
      </>,
    )
    const html = host.innerHTML
    expect(html.indexOf('mk-date-input-calendar-trailing')).toBeGreaterThan(html.indexOf('mk-date-input-input'))
    expect(html.indexOf('mk-text-field-supporting')).toBeGreaterThan(html.indexOf('mk-date-input-calendar-trailing'))
    expect(html).toContain('aria-expanded="false"')
    expect(html).not.toContain('role="dialog"')
    expect(html).toMatch(/anchor-name:--mk-date-input-/)
    document.body.append(host)
    try {
      const { root, recoverable } = await hydrate(host, ui)
      expect(recoverable).toEqual([])
      expect(errors).not.toHaveBeenCalled()
      await openCalendar(host)
      expect(document.activeElement).toBe(day('2026-12-15'))
      root.unmount()
    } finally {
      host.remove()
      errors.mockRestore()
    }
  })

  test('un DateInput sin la parte no cambia su estilo (sin anchor-name)', () => {
    expect(renderToString(<DateInput locale="en-US" />)).not.toContain('anchor-name')
  })
})

// Sin anchor positioning (Safari anterior a 26, Firefox anterior a 147) la capa se ubica con el cálculo de respaldo y
// la misma separación de 7 (el margen del CSS va solo con anchor positioning). Los tres motores de las pruebas tienen
// anchor positioning (comprobado el 2026-12-06), así que el respaldo se prueba como función.
describe('posición de respaldo con la separación del kit', () => {
  const field = { top: 100, left: 40, right: 320, bottom: 180 }
  const card = { width: 360, height: 460 }
  test('debajo, 7 por debajo del campo y alineada a su inicio', () => {
    expect(fallbackPosition(field, card, { width: 1280, height: 900 }, { gap: 7 })).toEqual({ top: 187, left: 40, side: 'bottom', align: 'left' })
  })
  test('arriba si abajo no entra: el borde de abajo 7 por encima del campo', () => {
    const low = { top: 700, left: 40, right: 320, bottom: 780 }
    expect(fallbackPosition(low, card, { width: 1280, height: 900 }, { gap: 7 })).toEqual({ top: 700 - 7 - 460, left: 40, side: 'top', align: 'left' })
  })
})
