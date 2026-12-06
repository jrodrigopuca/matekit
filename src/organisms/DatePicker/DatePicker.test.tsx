import { Component, useState, type ReactNode } from 'react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { commands, page, userEvent } from 'vitest/browser'
import { DatePicker, type DatePickerProps } from './DatePicker.tsx'
import { DatePickerDialog, DatePickerHeader } from '../DatePickerDialog/DatePickerDialog.tsx'
import { DatePickerHeadline } from '../DatePickerDialog/DatePickerHeadline.tsx'
import { DialogActions, DialogContent } from '../Dialog/DialogSlots.tsx'
import { DialogHeadline } from '../Dialog/Dialog.tsx'
import { Button } from '../../molecules/Button/Button.tsx'
import { render, roleColor, style } from '../../test/render.tsx'
import { hydrate } from '../../test/hydrate.tsx'

const q = <T extends Element = HTMLElement>(c: ParentNode, sel: string) => c.querySelector(sel) as T
const day = (date: string, c: ParentNode = document) => q<HTMLButtonElement>(c, `.mk-date-picker-day[data-date="${date}"]`)
const days = (c: ParentNode = document) => [...c.querySelectorAll<HTMLButtonElement>('.mk-date-picker-day')]
const monthLabel = (c: ParentNode = document) => q(c, '.mk-date-picker-month-label').textContent
const announcer = (c: ParentNode = document) => q(c, '.mk-date-picker-announcer').textContent
const focusedDate = () => (document.activeElement as HTMLElement | null)?.dataset['date']
const rect = (el: Element) => el.getBoundingClientRect()
const frame = () => new Promise((r) => requestAnimationFrame(() => r(null)))
// Columna (0–6) de una celda en su fila.
const column = (el: Element) => [...el.closest('tr')!.children].indexOf(el.closest('td')!)

// Hoy y el idioma fijos: el 2 de diciembre de 2026 es miércoles; diciembre empieza el martes.
const TODAY = '2026-12-02'

function Picker(props: Partial<DatePickerProps>) {
  return <DatePicker aria-label="Delivery date" locale="en-US" today={TODAY} {...props} />
}

function spy() {
  return vi.fn<(value: string, event: { type: string }) => void>()
}

describe('estructura y lector de pantalla', () => {
  test('grilla nombrada por el mes y año, 6 semanas, días con la fecha completa, hoy con aria-current y el elegido con aria-selected', async () => {
    const c = await render(<Picker defaultValue="2026-12-15" />)
    const root = q(c, '.mk-date-picker')
    expect(root.getAttribute('role')).toBe('group')
    expect(root.getAttribute('aria-label')).toBe('Delivery date')
    const grid = q(c, '[role="grid"]')
    const label = q(c, '.mk-date-picker-month-label')
    expect(grid.getAttribute('aria-labelledby')).toBe(label.id)
    expect(label.textContent).toBe('December 2026')
    expect(grid.querySelectorAll('tbody tr')).toHaveLength(6)
    expect(days(c)).toHaveLength(31)
    expect(day('2026-12-02').getAttribute('aria-label')).toBe('Wednesday, December 2, 2026')
    expect(day('2026-12-02').getAttribute('aria-current')).toBe('date')
    expect(day('2026-12-03').hasAttribute('aria-current')).toBe(false)
    const selected = [...c.querySelectorAll('[aria-selected="true"]')]
    expect(selected).toHaveLength(1)
    expect(selected[0]!.getAttribute('role')).toBe('gridcell')
    expect(selected[0]!.contains(day('2026-12-15'))).toBe(true)
    // Encabezados ocultos al lector (la celda ya dice el día), con el nombre completo en abbr.
    const head = q(c, 'thead')
    expect(head.getAttribute('aria-hidden')).toBe('true')
    expect([...head.querySelectorAll('th')].map((th) => th.textContent).join(' ')).toBe('S M T W T F S')
    expect(head.querySelector('th')!.getAttribute('abbr')).toBe('Sunday')
    // en-US empieza el domingo: el martes 1 va en la tercera columna.
    expect(column(day('2026-12-01'))).toBe(2)
    // Una sola parada de Tab: el elegido.
    expect(days(c).filter((d) => d.tabIndex === 0)).toEqual([day('2026-12-15')])
    // Botones del mes con nombre y el menu button con aria-expanded.
    expect(q(c, '.mk-date-picker-previous').getAttribute('aria-label')).toBe('Previous month')
    expect(q(c, '.mk-date-picker-next').getAttribute('aria-label')).toBe('Next month')
    expect(q(c, '.mk-date-picker-menu-button').getAttribute('aria-expanded')).toBe('false')
    // La región viva existe desde el principio, vacía.
    expect(q(c, '.mk-date-picker-announcer').getAttribute('aria-live')).toBe('polite')
    expect(announcer(c)).toBe('')
  })

  test('primer día de la semana: el del idioma (getWeekInfo) o firstDayOfWeek, que manda', async () => {
    const c = await render(<Picker locale="en-GB" />)
    // en-GB empieza el lunes (getWeekInfo().firstDay === 1 en los tres motores).
    expect(column(day('2026-12-01', c))).toBe(1)
    expect(q(c, 'thead th').getAttribute('abbr')).toBe('Monday')
    const d = await render(<Picker locale="en-GB" firstDayOfWeek="sun" />)
    expect(column(day('2026-12-01', d))).toBe(2)
    const e = await render(<Picker locale="en-US" firstDayOfWeek="sat" />)
    expect(column(day('2026-12-01', e))).toBe(3)
    // La extensión -u-fw- del idioma también vale.
    const f = await render(<Picker locale="en-US-u-fw-mon" />)
    expect(column(day('2026-12-01', f))).toBe(1)
  })

  test('el idioma cambia los nombres, con calendario gregoriano y dígitos 0–9 (fa-IR sería persa)', async () => {
    const c = await render(<Picker locale="es-AR" />)
    expect(monthLabel(c)).toBe('diciembre de 2026')
    expect(day('2026-12-02').getAttribute('aria-label')).toBe('miércoles, 2 de diciembre de 2026')
    const d = await render(<Picker locale="fa-IR" />)
    // Diciembre gregoriano: 31 días con los números 1–31 en dígitos 0–9.
    expect(days(d)).toHaveLength(31)
    expect(day('2026-12-31', d).textContent).toBe('31')
    expect(monthLabel(d)).toContain('2026')
  })

  test('un valor que no es "YYYY-MM-DD" queda sin elegir y avisa MK_DATE_VALUE_INVALID', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      const c = await render(<Picker value="2026-02-30" />)
      expect(c.querySelector('[aria-selected="true"]')).toBeNull()
      const codes = warn.mock.calls.map((call) => (call[1] as { code?: string } | undefined)?.code)
      expect(codes).toContain('MK_DATE_VALUE_INVALID')
      expect(String(warn.mock.calls.find((call) => String(call[0]).includes('MK_DATE_VALUE_INVALID'))?.[0])).toContain('Fix:')
    } finally {
      warn.mockRestore()
    }
  })
})

describe('elegir', () => {
  test('el clic elige: onValueChange con el valor y el evento, aria-selected y el valor del formulario', async () => {
    const onValueChange = spy()
    const c = await render(
      <form>
        <Picker name="when" onValueChange={onValueChange} />
      </form>,
    )
    await userEvent.click(day('2026-12-15'))
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange.mock.calls[0]![0]).toBe('2026-12-15')
    expect(onValueChange.mock.calls[0]![1].type).toBe('click')
    expect(day('2026-12-15').closest('td')!.getAttribute('aria-selected')).toBe('true')
    expect(new FormData(q<HTMLFormElement>(c, 'form')).get('when')).toBe('2026-12-15')
  })

  test('controlado: el valor de la app manda, y un valor en otro mes lleva el calendario a ese mes', async () => {
    function Controlled() {
      const [value, setValue] = useState('2026-12-02')
      return (
        <>
          <Picker value={value} onValueChange={setValue} />
          <button type="button" id="jump" onClick={() => setValue('2027-03-10')}>
            jump
          </button>
        </>
      )
    }
    const c = await render(<Controlled />)
    await userEvent.click(day('2026-12-20'))
    expect(day('2026-12-20').closest('td')!.getAttribute('aria-selected')).toBe('true')
    await userEvent.click(q(c, '#jump'))
    expect(monthLabel(c)).toBe('March 2027')
    expect(day('2027-03-10').closest('td')!.getAttribute('aria-selected')).toBe('true')
  })

  test('fechas no elegibles: se enfocan con las flechas, con aria-disabled, y el clic no las elige', async () => {
    const onValueChange = spy()
    const weekend = (date: string) => [0, 6].includes(new Date(`${date}T00:00`).getDay())
    await render(<Picker isDateDisabled={weekend} onValueChange={onValueChange} defaultValue="2026-12-04" />)
    expect(day('2026-12-05').getAttribute('aria-disabled')).toBe('true')
    expect(day('2026-12-04').hasAttribute('aria-disabled')).toBe(false)
    day('2026-12-04').focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(focusedDate()).toBe('2026-12-05')
    await userEvent.keyboard('{Enter}')
    // Playwright no hace clic en un elemento con aria-disabled: el clic del DOM.
    day('2026-12-06').click()
    expect(onValueChange).not.toHaveBeenCalled()
    expect(style(day('2026-12-05')).color).not.toBe(roleColor('on-surface'))
  })

  test('min y max: los días de afuera deshabilitados, el foco no sale y los botones del mes quedan con aria-disabled', async () => {
    const onMonthChange = vi.fn()
    const c = await render(<Picker min="2026-12-10" max="2027-01-05" onMonthChange={onMonthChange} />)
    expect(day('2026-12-09').getAttribute('aria-disabled')).toBe('true')
    expect(day('2026-12-10').hasAttribute('aria-disabled')).toBe(false)
    // La parada de Tab: hoy (el 2) cae antes de min: va a min.
    expect(days(c).find((d) => d.tabIndex === 0)).toBe(day('2026-12-10'))
    expect(q(c, '.mk-date-picker-previous').getAttribute('aria-disabled')).toBe('true')
    q<HTMLButtonElement>(c, '.mk-date-picker-previous').click()
    await frame()
    expect(monthLabel(c)).toBe('December 2026')
    day('2026-12-10').focus()
    await userEvent.keyboard('{ArrowLeft}')
    expect(focusedDate()).toBe('2026-12-10')
    await userEvent.keyboard('{PageDown}')
    expect(focusedDate()).toBe('2027-01-05')
    expect(monthLabel(c)).toBe('January 2027')
    expect(q(c, '.mk-date-picker-next').getAttribute('aria-disabled')).toBe('true')
    await userEvent.keyboard('{ArrowDown}')
    expect(focusedDate()).toBe('2027-01-05')
    expect(onMonthChange).toHaveBeenCalledWith('2027-01', 'keyboard')
  })
})

describe('teclado', () => {
  test('una parada de Tab: entra en el elegido (o en hoy) y sale', async () => {
    const c = await render(
      <>
        <button type="button" id="before">
          before
        </button>
        <Picker />
        <button type="button" id="after">
          after
        </button>
      </>,
    )
    // Sin elegido, hoy.
    expect(days(c).filter((d) => d.tabIndex === 0)).toEqual([day(TODAY)])
    q<HTMLButtonElement>(c, '#before').focus()
    await userEvent.tab() // menu button
    await userEvent.tab() // anterior
    await userEvent.tab() // siguiente
    await userEvent.tab() // grilla
    expect(focusedDate()).toBe(TODAY)
    await userEvent.tab()
    expect(document.activeElement).toBe(q(c, '#after'))
  })

  test('flechas por día y semana, Inicio y Fin por semana, Re Pág y Av Pág por mes, con Mayús por año', async () => {
    const c = await render(<Picker defaultValue="2026-12-16" />)
    day('2026-12-16').focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(focusedDate()).toBe('2026-12-17')
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}')
    expect(focusedDate()).toBe('2026-12-15')
    await userEvent.keyboard('{ArrowDown}')
    expect(focusedDate()).toBe('2026-12-22')
    await userEvent.keyboard('{ArrowUp}{ArrowUp}')
    expect(focusedDate()).toBe('2026-12-08')
    // La semana de en-US va de domingo a sábado.
    await userEvent.keyboard('{Home}')
    expect(focusedDate()).toBe('2026-12-06')
    await userEvent.keyboard('{End}')
    expect(focusedDate()).toBe('2026-12-12')
    await userEvent.keyboard('{PageDown}')
    expect(focusedDate()).toBe('2027-01-12')
    expect(monthLabel(c)).toBe('January 2027')
    await userEvent.keyboard('{PageUp}{PageUp}')
    expect(focusedDate()).toBe('2026-11-12')
    await userEvent.keyboard('{Shift>}{PageDown}{/Shift}')
    expect(focusedDate()).toBe('2027-11-12')
    expect(monthLabel(c)).toBe('November 2027')
    await userEvent.keyboard('{Shift>}{PageUp}{/Shift}')
    expect(focusedDate()).toBe('2026-11-12')
    // Cruzar el borde del mes con una flecha cambia el mes.
    day('2026-11-30').focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(focusedDate()).toBe('2026-12-01')
    expect(monthLabel(c)).toBe('December 2026')
    // Enter elige.
    await userEvent.keyboard('{Enter}')
    expect(day('2026-12-01').closest('td')!.getAttribute('aria-selected')).toBe('true')
  })

  test('Re Pág recorta al último día del mes (31 de enero → 28 de febrero; 29 en un año bisiesto)', async () => {
    await render(<Picker defaultValue="2027-01-31" />)
    day('2027-01-31').focus()
    await userEvent.keyboard('{PageDown}')
    expect(focusedDate()).toBe('2027-02-28')
    await render(<Picker defaultValue="2028-01-31" />)
    day('2028-01-31').focus()
    await userEvent.keyboard('{PageDown}')
    expect(focusedDate()).toBe('2028-02-29')
    await userEvent.keyboard('{Shift>}{PageDown}{/Shift}')
    expect(focusedDate()).toBe('2029-02-28')
  })

  test('en RTL las flechas a los costados se invierten y los chevrones se espejan', async () => {
    const c = await render(
      <div dir="rtl">
        <Picker locale="ar-EG" defaultValue="2026-12-16" />
      </div>,
    )
    // ar-EG empieza el sábado (getWeekInfo().firstDay === 6): el martes 1 en la cuarta columna, a la izquierda
    // del sábado en la pantalla.
    expect(column(day('2026-12-01', c))).toBe(3)
    expect(rect(day('2026-12-01', c)).left).toBeLessThan(rect(day('2026-12-05', c)).left + 1)
    day('2026-12-16').focus()
    await userEvent.keyboard('{ArrowLeft}')
    expect(focusedDate()).toBe('2026-12-17')
    await userEvent.keyboard('{ArrowRight}{ArrowRight}')
    expect(focusedDate()).toBe('2026-12-15')
    expect(style(q(c, '.mk-date-picker-previous .mk-icon')).scale).toBe('-1 1')
  })
})

describe('mes y año', () => {
  test('los botones cambian el mes y la región viva lo anuncia; el teclado en la grilla no', async () => {
    const onMonthChange = vi.fn()
    const c = await render(<Picker onMonthChange={onMonthChange} />)
    await userEvent.click(q(c, '.mk-date-picker-next'))
    expect(monthLabel(c)).toBe('January 2027')
    expect(announcer(c)).toBe('January 2027')
    expect(onMonthChange).toHaveBeenLastCalledWith('2027-01', 'next')
    await userEvent.click(q(c, '.mk-date-picker-previous'))
    await userEvent.click(q(c, '.mk-date-picker-previous'))
    expect(monthLabel(c)).toBe('November 2026')
    expect(announcer(c)).toBe('November 2026')
    expect(onMonthChange).toHaveBeenLastCalledWith('2026-11', 'previous')
    // La parada de Tab sigue al mismo día del mes nuevo.
    expect(days(c).find((d) => d.tabIndex === 0)).toBe(day('2026-11-02'))
    day('2026-11-02').focus()
    await userEvent.keyboard('{PageDown}')
    expect(monthLabel(c)).toBe('December 2026')
    expect(announcer(c)).toBe('November 2026')
  })

  test('mes controlado: month manda y onMonthChange pide el cambio', async () => {
    function Controlled() {
      const [month, setMonth] = useState('2027-05')
      return <Picker month={month} onMonthChange={setMonth} />
    }
    const c = await render(<Controlled />)
    expect(monthLabel(c)).toBe('May 2027')
    await userEvent.click(q(c, '.mk-date-picker-next'))
    expect(monthLabel(c)).toBe('June 2027')
  })

  test('vista de años: el menu button la abre con el foco en el año visible; flechas de 1 y 3; Enter vuelve a los días en ese año', async () => {
    const onMonthChange = vi.fn()
    const c = await render(<Picker defaultValue="2026-12-02" onMonthChange={onMonthChange} />)
    const menu = q<HTMLButtonElement>(c, '.mk-date-picker-menu-button')
    await userEvent.click(menu)
    expect(menu.getAttribute('aria-expanded')).toBe('true')
    const years = q(c, '.mk-date-picker-years')
    expect(years.getAttribute('role')).toBe('grid')
    expect(years.getAttribute('aria-label')).toBe('Years')
    expect(menu.getAttribute('aria-controls')).toBe(years.id)
    expect(c.querySelector('.mk-date-picker-grid')).toBeNull()
    // 1900–2100 por defecto, tres por fila.
    expect(years.querySelectorAll('.mk-date-picker-year')).toHaveLength(201)
    expect(years.querySelector('[role="row"]')!.children).toHaveLength(3)
    await expect.poll(() => document.activeElement?.textContent).toBe('2026')
    expect(document.activeElement!.closest('[role="gridcell"]')!.getAttribute('aria-selected')).toBe('true')
    // El año a la vista dentro de su contenedor.
    const y = rect(document.activeElement!)
    expect(y.top).toBeGreaterThanOrEqual(rect(years).top - 1)
    expect(y.bottom).toBeLessThanOrEqual(rect(years).bottom + 1)
    await userEvent.keyboard('{ArrowDown}{ArrowRight}')
    expect(document.activeElement!.textContent).toBe('2030')
    await userEvent.keyboard('{Home}')
    expect(document.activeElement!.textContent).toBe('2029')
    await userEvent.keyboard('{PageDown}')
    expect(document.activeElement!.textContent).toBe('2041')
    await userEvent.keyboard('{PageUp}{Enter}')
    expect(menu.getAttribute('aria-expanded')).toBe('false')
    expect(monthLabel(c)).toBe('December 2029')
    expect(announcer(c)).toBe('December 2029')
    expect(onMonthChange).toHaveBeenLastCalledWith('2029-12', 'year')
    await expect.poll(focusedDate).toBe('2029-12-02')
  })

  test('Escape cierra la vista de años y devuelve el foco al menu button', async () => {
    const c = await render(<Picker />)
    const menu = q<HTMLButtonElement>(c, '.mk-date-picker-menu-button')
    await userEvent.click(menu)
    await expect.poll(() => document.activeElement?.textContent).toBe('2026')
    await userEvent.keyboard('{Escape}')
    expect(menu.getAttribute('aria-expanded')).toBe('false')
    await expect.poll(() => document.activeElement).toBe(menu)
    expect(monthLabel(c)).toBe('December 2026')
  })

  test('con min y max, la vista de años solo tiene esos años y elegir uno respeta los meses permitidos', async () => {
    const c = await render(<Picker min="2025-03-15" max="2027-06-30" defaultMonth="2026-10" />)
    await userEvent.click(q(c, '.mk-date-picker-menu-button'))
    const list = [...c.querySelectorAll('.mk-date-picker-year')].map((b) => b.textContent)
    expect(list).toEqual(['2025', '2026', '2027'])
    await userEvent.click(c.querySelectorAll<HTMLButtonElement>('.mk-date-picker-year')[2]!)
    // Octubre de 2027 pasa de max: queda en junio.
    expect(monthLabel(c)).toBe('June 2027')
  })
})

describe('medidas y color (kit)', () => {
  test('fila de 56, celdas de 48 con contenedor de 40, elegido Primary, hoy con borde Primary', async () => {
    const c = await render(<Picker defaultValue="2026-12-15" />)
    expect(rect(q(c, '.mk-date-picker')).width).toBeCloseTo(360, 1)
    expect(rect(q(c, '.mk-date-picker-header')).height).toBeCloseTo(56, 1)
    expect(rect(q(c, '.mk-date-picker-menu-button')).height).toBeCloseTo(40, 1)
    const cell = day('2026-12-15').closest('td')!
    expect(rect(cell).width).toBeCloseTo(48, 1)
    expect(rect(cell).height).toBeCloseTo(48, 1)
    expect(rect(day('2026-12-15')).width).toBeCloseTo(40, 1)
    expect(rect(day('2026-12-15')).height).toBeCloseTo(40, 1)
    expect(rect(q(c, 'thead th')).height).toBeCloseTo(48, 1)
    expect(rect(q(c, '.mk-date-picker-grid')).height).toBeCloseTo(7 * 48, 1)
    expect(rect(q(c, '.mk-date-picker-grid tbody tr')).left - rect(q(c, '.mk-date-picker')).left).toBeCloseTo(12, 1)
    expect(style(day('2026-12-15')).backgroundColor).toBe(roleColor('primary'))
    expect(style(day('2026-12-15')).color).toBe(roleColor('on-primary'))
    expect(style(day(TODAY)).color).toBe(roleColor('primary'))
    expect(style(day(TODAY)).boxShadow).toContain(roleColor('primary'))
    expect(style(day('2026-12-16')).color).toBe(roleColor('on-surface'))
    expect(style(day('2026-12-16')).fontSize).toBe('16px')
    expect(style(q(c, '.mk-date-picker-menu-button')).color).toBe(roleColor('on-surface-variant'))
  })

  test('vista de años: filas de 52 separadas 8, el elegido es una píldora Primary de 72 × 36', async () => {
    const c = await render(<Picker />)
    await userEvent.click(q(c, '.mk-date-picker-menu-button'))
    const selected = q(c, '.mk-date-picker-year[data-selected]')
    expect(rect(selected).width).toBeCloseTo(72, 1)
    expect(rect(selected).height).toBeCloseTo(36, 1)
    expect(style(selected).backgroundColor).toBe(roleColor('primary'))
    expect(style(selected).fontWeight).toBe('500')
    const rows = c.querySelectorAll('[role="row"]')
    expect(rect(rows[0]!).height).toBeCloseTo(52, 1)
    expect(rect(rows[1]!).top - rect(rows[0]!).bottom).toBeCloseTo(8, 1)
    // Del alto de la grilla de días: no salta al cambiar de vista.
    expect(rect(q(c, '.mk-date-picker-years')).height).toBeCloseTo(7 * 48, 1)
  })

  test('deshabilitado: nada se enfoca ni se elige, y no se envía', async () => {
    const c = await render(
      <form>
        <Picker name="when" defaultValue="2026-12-15" disabled />
      </form>,
    )
    expect(days(c).every((d) => d.disabled)).toBe(true)
    expect(q<HTMLButtonElement>(c, '.mk-date-picker-menu-button').disabled).toBe(true)
    expect(new FormData(q<HTMLFormElement>(c, 'form')).get('when')).toBeNull()
    expect(style(day('2026-12-16')).color).not.toBe(roleColor('on-surface'))
  })
})

describe('formulario', () => {
  test('required frena el envío sin fecha y el foco pasa a la grilla; reset vuelve a defaultValue', async () => {
    const onSubmit = vi.fn((e: { preventDefault: () => void }) => e.preventDefault())
    const c = await render(
      <form onSubmit={onSubmit}>
        <Picker name="when" required defaultValue="" />
        <button type="submit">Send</button>
        <button type="reset">Reset</button>
      </form>,
    )
    const native = q<HTMLInputElement>(c, '.mk-date-picker-native')
    expect(native.validity.valueMissing).toBe(true)
    await userEvent.click(q(c, 'button[type="submit"]'))
    expect(onSubmit).not.toHaveBeenCalled()
    await expect.poll(focusedDate).toBe(TODAY)
    await userEvent.click(day('2026-12-20'))
    expect(native.validity.valid).toBe(true)
    await userEvent.click(q(c, 'button[type="reset"]'))
    await expect.poll(() => c.querySelector('[aria-selected="true"]')).toBeNull()
    expect(native.value).toBe('')
  })
})

// ADR-0054: el error del navegador se muestra en el calendario y no en la burbuja. Ni el kit ni Compose dibujan un
// error del calendario: una línea de ayuda propia (Body Small en Error, como la de TimeInput) describe la parada de
// la grilla; el foco a esa parada; elegir un día o reset limpian.
describe('error del navegador en el calendario (ADR-0054)', () => {
  const inError = (c: ParentNode = document) => q(c, '.mk-date-picker').hasAttribute('data-error')
  const line = (c: ParentNode = document) => c.querySelector<HTMLElement>('.mk-date-picker-supporting')
  const native = (c: ParentNode = document) => q<HTMLInputElement>(c, '.mk-date-picker-native')

  test('required vacío al enviar: sin burbuja, en error, el mensaje describe la parada y el foco va a ella', async () => {
    const onInvalid = vi.fn()
    const c = await render(
      <form onSubmit={(e) => e.preventDefault()}>
        <Picker name="when" required onInvalid={onInvalid} />
      </form>,
    )
    const form = q<HTMLFormElement>(c, 'form')
    expect(form.checkValidity()).toBe(false)
    expect(inError(c)).toBe(false)
    expect(line(c)).toBeNull()
    onInvalid.mockClear()
    const events: Event[] = []
    native(c).addEventListener('invalid', (e) => events.push(e))
    form.requestSubmit()
    expect(events.map((e) => e.defaultPrevented)).toEqual([true])
    // El onInvalid de la app recibe el evento.
    expect(onInvalid).toHaveBeenCalledTimes(1)
    expect(onInvalid.mock.calls[0]![0].type).toBe('invalid')
    await expect.poll(() => inError(c)).toBe(true)
    expect(native(c).validationMessage).not.toBe('')
    expect(line(c)?.textContent).toBe(native(c).validationMessage)
    expect(style(line(c)!).color).toBe(roleColor('error'))
    expect(document.activeElement).toBe(day(TODAY))
    expect(day(TODAY).getAttribute('aria-describedby')).toBe(line(c)!.id)
    // Solo la parada lleva la descripción (no se repite en cada día al moverse con las flechas).
    expect(day('2026-12-03').hasAttribute('aria-describedby')).toBe(false)
    // Elegir un día quita el error y la línea.
    await userEvent.click(day('2026-12-20'))
    await expect.poll(() => inError(c)).toBe(false)
    expect(line(c)).toBeNull()
    expect(day('2026-12-20').hasAttribute('aria-describedby')).toBe(false)
  })

  test('reset limpia el error; el texto de setCustomValidity se muestra en la línea, sin ensanchar el calendario', async () => {
    let input: HTMLInputElement | null = null
    const c = await render(
      <form onSubmit={(e) => e.preventDefault()}>
        <Picker name="when" required inputRef={(el) => void (input = el)} />
      </form>,
    )
    const form = q<HTMLFormElement>(c, 'form')
    form.requestSubmit()
    await expect.poll(() => inError(c)).toBe(true)
    form.reset()
    await expect.poll(() => inError(c)).toBe(false)
    expect(line(c)).toBeNull()
    const width = rect(q(c, '.mk-date-picker')).width
    input!.setCustomValidity('Pick a delivery day')
    form.requestSubmit()
    await expect.poll(() => line(c)?.textContent).toBe('Pick a delivery day')
    // Un mensaje largo se parte en líneas: no ensancha el calendario (que mide lo que su contenido).
    input!.setCustomValidity('Pick a delivery day between Monday and Friday, at least two business days from today, so the courier can plan the route')
    form.requestSubmit()
    await expect.poll(() => line(c)?.textContent).toContain('courier')
    expect(rect(q(c, '.mk-date-picker')).width).toBeCloseTo(width, 1)
  })

  test('en la vista de años, el error se ve y el foco va a la parada de años', async () => {
    const c = await render(
      <form onSubmit={(e) => e.preventDefault()}>
        <Picker name="when" required />
      </form>,
    )
    await userEvent.click(q(c, '.mk-date-picker-menu-button'))
    q<HTMLFormElement>(c, 'form').requestSubmit()
    await expect.poll(() => inError(c)).toBe(true)
    const year = q(c, '.mk-date-picker-year[tabindex="0"]')
    expect(document.activeElement).toBe(year)
    expect(year.getAttribute('aria-describedby')).toBe(line(c)!.id)
  })
})

describe('HTML del servidor e hidratación', () => {
  test('el servidor dibuja el marco sin textos del idioma ni días; al hidratar se llena, sin errores', async () => {
    const errors = vi.spyOn(console, 'error')
    const ui = (
      <form>
        <DatePicker aria-label="When" name="when" defaultValue="2026-12-15" />
        <DatePicker aria-label="Other" locale="es-AR" />
      </form>
    )
    const Sibling = () => null
    const host = document.createElement('div')
    host.innerHTML = renderToString(
      <>
        {ui}
        <Sibling />
      </>,
    )
    document.body.append(host)
    try {
      const [first] = [...host.querySelectorAll<HTMLElement>('.mk-date-picker')]
      expect(first!.querySelectorAll('.mk-date-picker-day')).toHaveLength(0)
      expect(first!.querySelectorAll('tbody tr')).toHaveLength(6)
      expect(monthLabel(first!)).toBe('')
      // El valor del formulario ya está en el HTML del servidor.
      expect(new FormData(q<HTMLFormElement>(host, 'form')).get('when')).toBe('2026-12-15')
      const height = rect(first!).height
      const { root, recoverable } = await hydrate(host, ui)
      await frame()
      expect(recoverable).toEqual([])
      expect(errors).not.toHaveBeenCalled()
      await expect.poll(() => first!.querySelectorAll('.mk-date-picker-day').length).toBe(31)
      expect(rect(first!).height).toBeCloseTo(height, 0)
      expect(monthLabel(first!)).not.toBe('')
      root.unmount()
    } finally {
      host.remove()
      errors.mockRestore()
    }
  })

  test('sin Temporal, el render del cliente lanza MK_TEMPORAL_UNAVAILABLE (no un ReferenceError)', async () => {
    class Boundary extends Component<{ children: ReactNode }, { error: unknown }> {
      override state = { error: null as unknown }
      static getDerivedStateFromError(error: unknown) {
        return { error }
      }
      override render() {
        const error = this.state.error as { code?: string; message?: string } | null
        return error ? <p id="caught">{`${error.code} ${error.message}`}</p> : this.props.children
      }
    }
    const saved = globalThis.Temporal
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
    // @ts-expect-error: se quita a propósito para simular un navegador sin Temporal.
    delete globalThis.Temporal
    try {
      const c = await render(
        <Boundary>
          <Picker />
        </Boundary>,
      )
      const text = q(c, '#caught').textContent ?? ''
      expect(text).toContain('MK_TEMPORAL_UNAVAILABLE')
      expect(text).toContain('Fix:')
    } finally {
      globalThis.Temporal = saved
      errors.mockRestore()
    }
  })
})

describe('DatePickerDialog', () => {
  const BASE = { width: 414, height: 896 }
  afterEach(async () => {
    if (window.innerWidth !== BASE.width) {
      await page.viewport(BASE.width, BASE.height)
      await expect.poll(() => window.innerWidth).toBe(BASE.width)
    }
  })

  // Abre con el foco en el disparador (el foco vuelve ahí al cerrar). Con el clic del DOM: en Firefox, el clic de
  // Playwright sobre el disparador de este archivo no llegó a la página (sin pointerdown, causa sin encontrar; el
  // mismo árbol en un archivo aparte sí abría), y WebKit de macOS no enfoca un botón con el clic.
  const openWith = (trigger: HTMLElement) => {
    trigger.focus()
    trigger.click()
  }

  function Example({ onClose = () => {}, initial = '2026-12-15' }: { onClose?: (reason: string) => void; initial?: string }) {
    const [open, setOpen] = useState(false)
    const [date, setDate] = useState(initial)
    const [draft, setDraft] = useState(initial)
    return (
      <>
        <Button
          id="trigger"
          onClick={() => {
            setDraft(date)
            setOpen(true)
          }}
        >
          Choose date
        </Button>
        <output id="date">{date}</output>
        <DatePickerDialog
          open={open}
          onClose={(reason) => {
            onClose(reason)
            setOpen(false)
          }}
        >
          <DatePickerHeader>
            <DialogHeadline>Select date</DialogHeadline>
            <DatePickerHeadline value={draft} locale="en-US" />
          </DatePickerHeader>
          <DialogContent>
            <DatePicker value={draft} onValueChange={setDraft} locale="en-US" today={TODAY} />
          </DialogContent>
          <DialogActions>
            <Button variant="text" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="text"
              id="ok"
              onClick={() => {
                setDate(draft)
                setOpen(false)
              }}
            >
              OK
            </Button>
          </DialogActions>
        </DatePickerDialog>
      </>
    )
  }

  test('360 de ancho, encabezado de 120 con el título que nombra el diálogo y la fecha; foco inicial en el elegido', async () => {
    const c = await render(<Example />)
    openWith(q(c, '#trigger'))
    const dialog = q<HTMLDialogElement>(document, '.mk-date-picker-dialog')
    await expect.poll(() => dialog.open).toBe(true)
    await expect.poll(focusedDate).toBe('2026-12-15')
    expect(rect(dialog).width).toBeCloseTo(360, 1)
    const header = q(dialog, '.mk-date-picker-header-block')
    expect(rect(header).height).toBeCloseTo(120, 1)
    expect(style(header).borderBottomColor).toBe(roleColor('outline-variant'))
    const headline = q(dialog, '.mk-dialog-headline')
    expect(dialog.getAttribute('aria-labelledby')).toBe(headline.id)
    expect(style(headline).fontSize).toBe('14px')
    expect(style(headline).color).toBe(roleColor('on-surface-variant'))
    const date = q(dialog, '.mk-date-picker-headline')
    expect(date.textContent).toBe('Tue, Dec 15')
    expect(style(date).fontSize).toBe('32px')
    expect(style(date).color).toBe(roleColor('on-surface'))
    expect(rect(q(dialog, '.mk-date-picker')).left).toBeCloseTo(rect(dialog).left, 1)
  })

  test('elegir cambia el borrador y el encabezado; OK lo confirma; Escape cierra y devuelve el foco al disparador', async () => {
    const onClose = vi.fn()
    const c = await render(<Example onClose={onClose} />)
    openWith(q(c, '#trigger'))
    const dialog = q<HTMLDialogElement>(document, '.mk-date-picker-dialog')
    await expect.poll(focusedDate).toBe('2026-12-15')
    await userEvent.keyboard('{ArrowRight}{Enter}')
    expect(q(dialog, '.mk-date-picker-headline').textContent).toBe('Wed, Dec 16')
    expect(q(c, '#date').textContent).toBe('2026-12-15')
    await userEvent.click(q(dialog, '#ok'))
    await expect.poll(() => dialog.open).toBe(false)
    expect(q(c, '#date').textContent).toBe('2026-12-16')
    openWith(q(c, '#trigger'))
    await expect.poll(() => dialog.open).toBe(true)
    await expect.poll(focusedDate).toBe('2026-12-16')
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => dialog.open).toBe(false)
    expect(onClose).toHaveBeenCalledWith('escape')
    await expect.poll(() => document.activeElement).toBe(q(c, '#trigger'))
  })

  test('Escape en la vista de años la cierra sin cerrar el diálogo', async () => {
    const onClose = vi.fn()
    const c = await render(<Example onClose={onClose} />)
    openWith(q(c, '#trigger'))
    const dialog = q<HTMLDialogElement>(document, '.mk-date-picker-dialog')
    await expect.poll(() => dialog.open).toBe(true)
    await userEvent.click(q(dialog, '.mk-date-picker-menu-button'))
    await expect.poll(() => document.activeElement?.textContent).toBe('2026')
    await userEvent.keyboard('{Escape}')
    await frame()
    expect(dialog.open).toBe(true)
    expect(onClose).not.toHaveBeenCalled()
    expect(q(dialog, '.mk-date-picker-menu-button').getAttribute('aria-expanded')).toBe('false')
  })

  test('sin fecha, el encabezado dice "Selected date"', async () => {
    const c = await render(<Example initial="" />)
    openWith(q(c, '#trigger'))
    const dialog = q<HTMLDialogElement>(document, '.mk-date-picker-dialog')
    await expect.poll(() => dialog.open).toBe(true)
    expect(q(dialog, '.mk-date-picker-headline').textContent).toBe('Selected date')
    await expect.poll(focusedDate).toBe(TODAY)
  })

  test('a 320 px de ventana entra sin desplazamiento lateral: las celdas se achican', async () => {
    await page.viewport(320, 640)
    await expect.poll(() => window.innerWidth).toBe(320)
    const c = await render(<Example />)
    openWith(q(c, '#trigger'))
    const dialog = q<HTMLDialogElement>(document, '.mk-date-picker-dialog')
    await expect.poll(() => dialog.open).toBe(true)
    expect(rect(dialog).width).toBeLessThanOrEqual(272.5)
    const content = q(dialog, '.mk-dialog-content')
    expect(content.scrollWidth).toBeLessThanOrEqual(content.clientWidth)
    expect(rect(day('2026-12-31')).right).toBeLessThanOrEqual(rect(dialog).right)
    expect(rect(day('2026-12-15')).width).toBeGreaterThanOrEqual(24)
  })
})

// --- variant="docked" (ADR-0058, entrega A): la fila de selección del docked del kit con dos selectores y las vistas de
// meses y de años como listas. Medidas: docs/research/05-medidas.md § "Docked input date picker [desktop]".
describe('variant="docked"', () => {
  function Docked(props: Partial<DatePickerProps>) {
    return <Picker variant="docked" {...props} />
  }
  const menu = (part: 'month' | 'year', c: ParentNode = document) => q<HTMLButtonElement>(c, `.mk-date-picker-menu-button[data-part="${part}"]`)
  const menuText = (part: 'month' | 'year', c: ParentNode = document) => menu(part, c).querySelector('.mk-date-picker-menu-text')!.textContent
  const selector = (part: 'month' | 'year', c: ParentNode = document) => q(c, `.mk-date-picker-selector[data-part="${part}"]`)
  const list = (c: ParentNode = document) => q(c, '.mk-date-picker-list')
  const items = (c: ParentNode = document) => [...c.querySelectorAll<HTMLElement>('.mk-date-picker-list-item')]
  const item = (text: string, c: ParentNode = document) => items(c).find((i) => i.textContent === text)!
  const activeText = () => document.activeElement?.textContent
  // El color de un rol mezclado con transparente, en el formato de getComputedStyle (el 38 % de lo inactivo).
  const mixed = (role: string, percent: number) => {
    const probe = document.createElement('span')
    probe.style.color = `color-mix(in srgb, var(--md-sys-color-${role}) ${percent}%, transparent)`
    document.body.append(probe)
    const value = getComputedStyle(probe).color
    probe.remove()
    return value
  }

  describe('estructura y nombres', () => {
    test('dos selectores (mes y año) con anterior, menu button y siguiente; nombres de strings.ts; grilla nombrada por el mes y año', async () => {
      const c = await render(<Docked defaultValue="2026-12-15" />)
      const root = q(c, '.mk-date-picker')
      expect(root.dataset['variant']).toBe('docked')
      expect(root.getAttribute('role')).toBe('group')
      // El selector del mes al inicio y el del año al final, en ese orden del DOM.
      const [first, second] = [...q(c, '.mk-date-picker-header').children]
      expect(first).toBe(selector('month', c))
      expect(second).toBe(selector('year', c))
      expect(menuText('month', c)).toBe('Dec')
      expect(menuText('year', c)).toBe('2026')
      // Los menu buttons: el texto visible al principio del nombre (WCAG 2.5.3) y aria-expanded.
      expect(menu('month', c).getAttribute('aria-label')).toBe('Dec, choose month')
      expect(menu('year', c).getAttribute('aria-label')).toBe('2026, choose year')
      expect(menu('month', c).getAttribute('aria-expanded')).toBe('false')
      expect(menu('year', c).getAttribute('aria-expanded')).toBe('false')
      expect(q(selector('month', c), '.mk-date-picker-previous').getAttribute('aria-label')).toBe('Previous month')
      expect(q(selector('month', c), '.mk-date-picker-next').getAttribute('aria-label')).toBe('Next month')
      expect(q(selector('year', c), '.mk-date-picker-previous-year').getAttribute('aria-label')).toBe('Previous year')
      expect(q(selector('year', c), '.mk-date-picker-next-year').getAttribute('aria-label')).toBe('Next year')
      // La grilla de siempre, nombrada por el mes y año completos (los menu buttons dicen "Dec" y "2026").
      const grid = q(c, '[role="grid"]')
      expect(grid.getAttribute('aria-label')).toBe('December 2026')
      expect(grid.querySelectorAll('tbody tr')).toHaveLength(6)
      expect(days(c).filter((d) => d.tabIndex === 0)).toEqual([day('2026-12-15')])
      // Sin la etiqueta de mes y año del modal.
      expect(c.querySelector('.mk-date-picker-month-label')).toBeNull()
    })

    test('cada nombre tiene su prop', async () => {
      const c = await render(
        <Docked
          previousMonthLabel="Mes anterior"
          nextMonthLabel="Mes siguiente"
          previousYearLabel="Año anterior"
          nextYearLabel="Año siguiente"
          formatMonthMenuLabel={(m) => `${m}: elegir mes`}
          formatYearMenuLabel={(y) => `${y}: elegir año`}
          monthsLabel="Meses"
          yearsLabel="Años"
          locale="es-AR"
        />,
      )
      expect(q(c, '.mk-date-picker-previous').getAttribute('aria-label')).toBe('Mes anterior')
      expect(q(c, '.mk-date-picker-next').getAttribute('aria-label')).toBe('Mes siguiente')
      expect(q(c, '.mk-date-picker-previous-year').getAttribute('aria-label')).toBe('Año anterior')
      expect(q(c, '.mk-date-picker-next-year').getAttribute('aria-label')).toBe('Año siguiente')
      // El mes corto del idioma (Intl).
      expect(menuText('month', c)).toBe('dic')
      expect(menu('month', c).getAttribute('aria-label')).toBe('dic: elegir mes')
      expect(menu('year', c).getAttribute('aria-label')).toBe('2026: elegir año')
      await userEvent.click(menu('month', c))
      expect(list(c).getAttribute('aria-label')).toBe('Meses')
      expect(items(c)[0]!.textContent).toBe('enero')
      await userEvent.keyboard('{Escape}')
      await userEvent.click(menu('year', c))
      expect(list(c).getAttribute('aria-label')).toBe('Años')
    })

    test('orden de Tab: el selector del mes, el del año y la grilla', async () => {
      const c = await render(
        <>
          <button type="button" id="before">
            before
          </button>
          <Docked />
        </>,
      )
      q<HTMLButtonElement>(c, '#before').focus()
      const order: (Element | null)[] = []
      for (let i = 0; i < 7; i++) {
        await userEvent.tab()
        order.push(document.activeElement)
      }
      expect(order).toEqual([
        q(c, '.mk-date-picker-previous'),
        menu('month', c),
        q(c, '.mk-date-picker-next'),
        q(c, '.mk-date-picker-previous-year'),
        menu('year', c),
        q(c, '.mk-date-picker-next-year'),
        day(TODAY),
      ])
    })
  })

  describe('flechas', () => {
    test('las del mes cambian de mes y las del año de año; onMonthChange con el motivo y la región viva', async () => {
      const onMonthChange = vi.fn()
      const c = await render(<Docked onMonthChange={onMonthChange} />)
      await userEvent.click(q(c, '.mk-date-picker-next'))
      expect([menuText('month', c), menuText('year', c)]).toEqual(['Jan', '2027'])
      expect(onMonthChange).toHaveBeenLastCalledWith('2027-01', 'next')
      await userEvent.click(q(c, '.mk-date-picker-next-year'))
      expect([menuText('month', c), menuText('year', c)]).toEqual(['Jan', '2028'])
      expect(onMonthChange).toHaveBeenLastCalledWith('2028-01', 'next-year')
      expect(announcer(c)).toBe('January 2028')
      await userEvent.click(q(c, '.mk-date-picker-previous-year'))
      await userEvent.click(q(c, '.mk-date-picker-previous-year'))
      expect(menuText('year', c)).toBe('2026')
      expect(onMonthChange).toHaveBeenLastCalledWith('2026-01', 'previous-year')
      await userEvent.click(q(c, '.mk-date-picker-previous'))
      expect([menuText('month', c), menuText('year', c)]).toEqual(['Dec', '2025'])
      expect(q(c, '[role="grid"]').getAttribute('aria-label')).toBe('December 2025')
      // La parada de Tab sigue al mismo día.
      expect(days(c).find((d) => d.tabIndex === 0)).toBe(day('2025-12-02'))
    })

    test('min y max: las flechas del borde quedan con aria-disabled y el año recorta el mes al rango', async () => {
      const c = await render(<Docked min="2025-03-15" max="2027-06-30" defaultMonth="2026-01" />)
      expect(q(c, '.mk-date-picker-previous-year').getAttribute('aria-disabled')).toBeNull()
      await userEvent.click(q(c, '.mk-date-picker-previous-year'))
      // Enero de 2025 está antes de min: queda en marzo.
      expect([menuText('month', c), menuText('year', c)]).toEqual(['Mar', '2025'])
      expect(q(c, '.mk-date-picker-previous-year').getAttribute('aria-disabled')).toBe('true')
      expect(q(c, '.mk-date-picker-previous').getAttribute('aria-disabled')).toBe('true')
      // El clic del DOM: Playwright no hace clic en un elemento con aria-disabled (espera a que se habilite).
      q(c, '.mk-date-picker-previous-year').click()
      await frame()
      expect(menuText('year', c)).toBe('2025')
      await userEvent.click(q(c, '.mk-date-picker-next-year'))
      await userEvent.click(q(c, '.mk-date-picker-next-year'))
      expect([menuText('month', c), menuText('year', c)]).toEqual(['Mar', '2027'])
      expect(q(c, '.mk-date-picker-next-year').getAttribute('aria-disabled')).toBe('true')
      expect(q(c, '.mk-date-picker-next').getAttribute('aria-disabled')).toBeNull()
    })
  })

  describe('listas de meses y de años', () => {
    test('el menu button del mes abre la lista (listbox) con el foco en el mes visible; teclado de APG; Enter vuelve a los días', async () => {
      const onMonthChange = vi.fn()
      const c = await render(<Docked defaultValue="2026-12-15" onMonthChange={onMonthChange} />)
      await userEvent.click(menu('month', c))
      const root = q(c, '.mk-date-picker')
      expect(root.dataset['view']).toBe('month')
      expect(menu('month', c).getAttribute('aria-expanded')).toBe('true')
      expect(list(c).getAttribute('role')).toBe('listbox')
      expect(list(c).getAttribute('aria-label')).toBe('Months')
      expect(menu('month', c).getAttribute('aria-controls')).toBe(list(c).id)
      expect(c.querySelector('.mk-date-picker-grid')).toBeNull()
      expect(items(c).map((i) => i.textContent)).toEqual([
        'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December',
      ])
      expect(items(c).every((i) => i.getAttribute('role') === 'option')).toBe(true)
      expect(item('December', c).getAttribute('aria-selected')).toBe('true')
      expect(item('November', c).getAttribute('aria-selected')).toBe('false')
      await expect.poll(activeText).toBe('December')
      // Una sola parada de Tab en la lista.
      expect(items(c).filter((i) => i.tabIndex === 0)).toEqual([item('December', c)])
      // El elegido a la vista dentro de la lista.
      expect(rect(item('December', c)).bottom).toBeLessThanOrEqual(rect(list(c)).bottom + 1)
      await userEvent.keyboard('{ArrowUp}')
      expect(activeText()).toBe('November')
      await userEvent.keyboard('{Home}')
      expect(activeText()).toBe('January')
      await userEvent.keyboard('{ArrowUp}')
      expect(activeText()).toBe('January')
      await userEvent.keyboard('{End}')
      expect(activeText()).toBe('December')
      await userEvent.keyboard('{ArrowDown}')
      expect(activeText()).toBe('December')
      // Búsqueda por letra (APG listbox).
      await userEvent.keyboard('m')
      expect(activeText()).toBe('March')
      await userEvent.keyboard('{ArrowDown}{Enter}')
      expect(root.dataset['view']).toBe('day')
      expect(menu('month', c).getAttribute('aria-expanded')).toBe('false')
      expect(menuText('month', c)).toBe('Apr')
      expect(onMonthChange).toHaveBeenLastCalledWith('2026-04', 'month')
      expect(announcer(c)).toBe('April 2026')
      await expect.poll(focusedDate).toBe('2026-04-15')
    })

    test('el menu button del año abre la lista de años; Espacio elige y vuelve a los días en el mismo mes; el clic también', async () => {
      const onMonthChange = vi.fn()
      const c = await render(<Docked defaultValue="2026-12-15" onMonthChange={onMonthChange} />)
      await userEvent.click(menu('year', c))
      expect(q(c, '.mk-date-picker').dataset['view']).toBe('year')
      expect(menu('year', c).getAttribute('aria-expanded')).toBe('true')
      expect(list(c).getAttribute('aria-label')).toBe('Years')
      expect(menu('year', c).getAttribute('aria-controls')).toBe(list(c).id)
      // 1900–2100 por defecto.
      expect(items(c)).toHaveLength(201)
      await expect.poll(activeText).toBe('2026')
      expect(document.activeElement!.getAttribute('aria-selected')).toBe('true')
      const y = rect(document.activeElement!)
      expect(y.top).toBeGreaterThanOrEqual(rect(list(c)).top - 1)
      expect(y.bottom).toBeLessThanOrEqual(rect(list(c)).bottom + 1)
      await userEvent.keyboard('{ArrowDown}{ArrowDown}')
      expect(activeText()).toBe('2028')
      await userEvent.keyboard('{Home}')
      expect(activeText()).toBe('1900')
      await userEvent.keyboard('{End}')
      expect(activeText()).toBe('2100')
      await userEvent.keyboard('2030')
      expect(activeText()).toBe('2030')
      await userEvent.keyboard('{ArrowUp}')
      await userEvent.keyboard(' ')
      expect(q(c, '.mk-date-picker').dataset['view']).toBe('day')
      expect([menuText('month', c), menuText('year', c)]).toEqual(['Dec', '2029'])
      expect(onMonthChange).toHaveBeenLastCalledWith('2029-12', 'year')
      await expect.poll(focusedDate).toBe('2029-12-15')
      await userEvent.click(menu('year', c))
      await userEvent.click(item('2031', c))
      expect(menuText('year', c)).toBe('2031')
    })

    test('Escape vuelve a los días con el foco en el menu button de la lista, sin llegar al contenedor; el menu button también la cierra', async () => {
      const outer = vi.fn()
      const c = await render(
        <div onKeyDown={(e) => outer(e.key)}>
          <Docked />
        </div>,
      )
      await userEvent.click(menu('month', c))
      await expect.poll(activeText).toBe('December')
      await userEvent.keyboard('{Escape}')
      expect(q(c, '.mk-date-picker').dataset['view']).toBe('day')
      await expect.poll(() => document.activeElement).toBe(menu('month', c))
      expect(outer).not.toHaveBeenCalledWith('Escape')
      await userEvent.click(menu('year', c))
      await expect.poll(activeText).toBe('2026')
      await userEvent.keyboard('{Escape}')
      await expect.poll(() => document.activeElement).toBe(menu('year', c))
      expect(menuText('year', c)).toBe('2026')
      // Abrir y cerrar con el mismo menu button.
      await userEvent.click(menu('year', c))
      expect(menu('year', c).getAttribute('aria-expanded')).toBe('true')
      await userEvent.click(menu('year', c))
      expect(menu('year', c).getAttribute('aria-expanded')).toBe('false')
      expect(c.querySelector('.mk-date-picker-grid')).not.toBeNull()
    })

    test('en una lista, la fila muestra solo el selector activo: las flechas ocultas y el otro menu button deshabilitado', async () => {
      const c = await render(<Docked />)
      await userEvent.click(menu('month', c))
      for (const sel of ['.mk-date-picker-previous', '.mk-date-picker-next', '.mk-date-picker-previous-year', '.mk-date-picker-next-year']) {
        expect(style(q(c, sel)).visibility, sel).toBe('hidden')
      }
      expect(menu('year', c).disabled).toBe(true)
      expect(style(menu('year', c).querySelector('.mk-icon')).visibility).toBe('hidden')
      expect(menu('month', c).disabled).toBe(false)
      await userEvent.keyboard('{Escape}')
      expect(menu('year', c).disabled).toBe(false)
      expect(style(q(c, '.mk-date-picker-next-year')).visibility).toBe('visible')
    })

    test('min, max e isDateDisabled deshabilitan meses en la lista (aria-disabled, el clic no elige); los años son los del rango', async () => {
      const c = await render(
        <Docked min="2025-03-15" max="2027-06-30" defaultMonth="2025-05" isDateDisabled={(d) => d.startsWith('2025-08')} />,
      )
      await userEvent.click(menu('month', c))
      const disabledMonths = items(c).filter((i) => i.getAttribute('aria-disabled') === 'true').map((i) => i.textContent)
      // Enero y febrero antes de min; agosto con todos sus días no elegibles.
      expect(disabledMonths).toEqual(['January', 'February', 'August'])
      item('January', c).click()
      await frame()
      expect(q(c, '.mk-date-picker').dataset['view']).toBe('month')
      // Se enfocan igual (como los días no elegibles): las flechas los recorren.
      await userEvent.keyboard('{Home}')
      expect(activeText()).toBe('January')
      await userEvent.keyboard('{Enter}')
      expect(q(c, '.mk-date-picker').dataset['view']).toBe('month')
      await userEvent.keyboard('{Escape}')
      await userEvent.click(menu('year', c))
      expect(items(c).map((i) => i.textContent)).toEqual(['2025', '2026', '2027'])
      await userEvent.click(item('2027', c))
      await userEvent.click(menu('month', c))
      const late = items(c).filter((i) => i.getAttribute('aria-disabled') === 'true').map((i) => i.textContent)
      expect(late).toEqual(['July', 'August', 'September', 'October', 'November', 'December'])
    })
  })

  describe('medidas y color (kit)', () => {
    test('tarjeta de 360, radio 16, Surface Container High sin sombra; fila de 64; selectores de 48 en los extremos; menu button de 40', async () => {
      const c = await render(<Docked defaultValue="2026-12-15" />)
      const root = q(c, '.mk-date-picker')
      expect(rect(root).width).toBeCloseTo(360, 1)
      expect(style(root).borderTopLeftRadius).toBe('16px')
      expect(style(root).borderBottomRightRadius).toBe('16px')
      expect(style(root).backgroundColor).toBe(roleColor('surface-container-high'))
      expect(style(root).boxShadow).toBe('none')
      const header = q(c, '.mk-date-picker-header')
      expect(rect(header).height).toBeCloseTo(64, 1)
      expect(rect(header).top - rect(root).top).toBeCloseTo(0, 1)
      for (const part of ['month', 'year'] as const) {
        expect(rect(selector(part, c)).height).toBeCloseTo(48, 1)
        expect(rect(selector(part, c)).top - rect(header).top).toBeCloseTo(8, 1)
        expect(rect(menu(part, c)).height).toBeCloseTo(40, 1)
        // El icon button estándar del kit ocupa 48 (visible 40): el de matekit mide 40 y lleva 4 a cada lado.
        const arrows = [...selector(part, c).querySelectorAll('.mk-icon-button')]
        expect(rect(arrows[0]!).width).toBeCloseTo(40, 1)
        expect(rect(arrows[0]!).left - rect(selector(part, c)).left).toBeCloseTo(4, 1)
        expect(rect(selector(part, c)).right - rect(arrows[1]!).right).toBeCloseTo(4, 1)
        expect(rect(menu(part, c)).left - rect(arrows[0]!).right).toBeCloseTo(4, 1)
        const m = style(menu(part, c))
        expect([m.paddingTop, m.paddingRight, m.paddingBottom, m.paddingLeft]).toEqual(['10px', '4px', '10px', '8px'])
        expect(m.columnGap).toBe('8px')
        // Radio completo: la mitad del alto o más.
        expect(Number.parseFloat(m.borderTopLeftRadius)).toBeGreaterThanOrEqual(20)
        expect(m.color).toBe(roleColor('on-surface-variant'))
        expect(m.fontSize).toBe('14px')
        expect(m.fontWeight).toBe('500')
        expect(rect(menu(part, c).querySelector('.mk-icon')!).width).toBeCloseTo(18, 1)
      }
      // El del mes al inicio y el del año al final, contra los bordes de la tarjeta.
      expect(rect(selector('month', c)).left - rect(root).left).toBeCloseTo(0, 1)
      expect(rect(root).right - rect(selector('year', c)).right).toBeCloseTo(0, 1)
      // La grilla igual que la del modal (celdas de 48 con contenedor de 40, 12 a los lados) y 4 debajo.
      const cell = day('2026-12-15').closest('td')!
      expect(rect(cell).width).toBeCloseTo(48, 1)
      expect(rect(cell).height).toBeCloseTo(48, 1)
      expect(rect(day('2026-12-15')).width).toBeCloseTo(40, 1)
      expect(rect(q(c, 'thead th')).top - rect(header).bottom).toBeCloseTo(0, 1)
      expect(rect(q(c, '.mk-date-picker-grid tbody tr')).left - rect(root).left).toBeCloseTo(12, 1)
      expect(rect(q(c, '.mk-date-picker-grid')).height).toBeCloseTo(7 * 48 + 4, 1)
      expect(style(day('2026-12-15')).backgroundColor).toBe(roleColor('primary'))
      // 64 + 340: el alto del kit (460) sin la fila de acciones de 56, que pone la capa (entrega B).
      expect(rect(root).height).toBeCloseTo(404, 1)
    })

    test('listas: borde inferior Outline Variant en la fila, 8 de separación, lista de 336 con ítems de 48; el elegido con check y la capa al 8 %', async () => {
      const c = await render(<Docked defaultValue="2026-12-15" />)
      const root = q(c, '.mk-date-picker')
      const header = q(c, '.mk-date-picker-header')
      expect(style(header).borderBottomWidth).toBe('0px')
      await userEvent.click(menu('month', c))
      expect(rect(root).width).toBeCloseTo(360, 1)
      expect(style(header).borderBottomWidth).toBe('1px')
      expect(style(header).borderBottomColor).toBe(roleColor('outline-variant'))
      expect(rect(header).height).toBeCloseTo(64, 1)
      expect(rect(list(c)).top - rect(header).bottom).toBeCloseTo(8, 1)
      expect(rect(list(c)).height).toBeCloseTo(336, 1)
      expect(['auto', 'scroll']).toContain(style(list(c)).overflowY)
      // 64 + 8 + 336 + 20: el alto del kit en las vistas de meses y años.
      expect(rect(root).height).toBeCloseTo(428, 1)
      const selected = item('December', c)
      const other = item('November', c)
      expect(rect(other).height).toBeCloseTo(48, 1)
      expect(rect(other).left - rect(root).left).toBeCloseTo(0, 1)
      const text = other.querySelector('.mk-date-picker-list-item-text')!
      const leading = other.querySelector('.mk-date-picker-list-item-leading')!
      expect(rect(leading).width).toBeCloseTo(24, 1)
      expect(rect(leading).left - rect(other).left).toBeCloseTo(16, 1)
      expect(rect(text).left - rect(other).left).toBeCloseTo(56, 1)
      expect(style(other).color).toBe(roleColor('on-surface'))
      expect(style(other).fontSize).toBe('16px')
      expect(style(other).fontWeight).toBe('400')
      // El elegido: check de 24 en el lugar del inicio y la capa On Surface al 8 %; los demás sin check ni capa.
      const check = selected.querySelector('.mk-date-picker-list-item-leading .mk-icon')!
      expect(check).not.toBeNull()
      expect(rect(check).width).toBeCloseTo(24, 1)
      expect(other.querySelector('.mk-date-picker-list-item-leading .mk-icon')).toBeNull()
      ;(document.activeElement as HTMLElement).blur()
      await commands.moveTo('body', 0, 0)
      const layer = selected.querySelector(':scope > .mk-state-layer')!
      await expect.poll(() => style(layer).opacity).toBe('0.08')
      expect(style(layer).backgroundColor).toBe(roleColor('on-surface'))
      expect(style(other.querySelector(':scope > .mk-state-layer')).opacity).toBe('0')
      expect(style(selected).color).toBe(roleColor('on-surface'))
      // Lo mismo en la lista de años, con el borde.
      await userEvent.click(menu('month', c))
      expect(style(header).borderBottomWidth).toBe('0px')
      await userEvent.click(menu('year', c))
      expect(style(header).borderBottomWidth).toBe('1px')
      expect(rect(item('2027', c)).height).toBeCloseTo(48, 1)
      expect(item('2026', c).querySelector('.mk-icon')).not.toBeNull()
    })

    test('el selector inactivo al 38 % (On Surface, como lo deshabilitado de Material) y el activo en On Surface Variant', async () => {
      const c = await render(<Docked />)
      await userEvent.click(menu('year', c))
      expect(style(menu('month', c)).color).toBe(mixed('on-surface', 38))
      expect(style(menu('year', c)).color).toBe(roleColor('on-surface-variant'))
      await userEvent.keyboard('{Escape}')
      await userEvent.click(menu('month', c))
      expect(style(menu('year', c)).color).toBe(mixed('on-surface', 38))
      // El texto queda donde estaba: la flecha oculta conserva su lugar.
      expect(rect(menu('year', c)).height).toBeCloseTo(40, 1)
    })

    test('RTL: el mes a la derecha y el año a la izquierda, chevrones espejados, el check del lado del inicio', async () => {
      const c = await render(
        <div dir="rtl">
          <Docked locale="en-US" defaultValue="2026-12-15" />
        </div>,
      )
      const root = q(c, '.mk-date-picker')
      expect(rect(root).right - rect(selector('month', c)).right).toBeCloseTo(0, 1)
      expect(rect(selector('year', c)).left - rect(root).left).toBeCloseTo(0, 1)
      expect(style(q(c, '.mk-date-picker-previous .mk-icon')).scale).toBe('-1 1')
      expect(style(q(c, '.mk-date-picker-previous-year .mk-icon')).scale).toBe('-1 1')
      expect(style(q(c, '.mk-date-picker-next-year .mk-icon')).scale).toBe('-1 1')
      // El anterior a la derecha del siguiente (el inicio está a la derecha).
      expect(rect(q(c, '.mk-date-picker-previous')).left).toBeGreaterThan(rect(q(c, '.mk-date-picker-next')).left)
      await userEvent.click(menu('month', c))
      const selected = item('December', c)
      expect(rect(selected).right - rect(selected.querySelector('.mk-date-picker-list-item-leading')!).right).toBeCloseTo(16, 1)
      expect(style(selected).paddingRight).toBe('16px')
      await expect.poll(activeText).toBe('December')
      await userEvent.keyboard('{ArrowUp}')
      expect(activeText()).toBe('November')
    })

    test('en un contenedor más angosto (308, el escenario del sitio a 390 px), los selectores se achican sin salirse de la tarjeta', async () => {
      const c = await render(
        <div style={{ inlineSize: 308 }}>
          <Docked />
        </div>,
      )
      const root = q(c, '.mk-date-picker')
      expect(rect(root).width).toBeCloseTo(308, 1)
      expect(rect(q(c, '.mk-date-picker-next-year')).right).toBeLessThanOrEqual(rect(root).right + 0.5)
      expect(rect(selector('month', c)).left).toBeGreaterThanOrEqual(rect(root).left - 0.5)
      expect(rect(selector('year', c)).left).toBeGreaterThanOrEqual(rect(selector('month', c)).right - 0.5)
      expect(rect(q(c, '.mk-date-picker-next-year')).width).toBeCloseTo(40, 1)
      expect(menuText('year', c)).toBe('2026')
    })

    test('deshabilitado: menu buttons y flechas deshabilitados', async () => {
      const c = await render(<Docked disabled />)
      expect(menu('month', c).disabled).toBe(true)
      expect(menu('year', c).disabled).toBe(true)
      expect(q<HTMLButtonElement>(c, '.mk-date-picker-previous-year').disabled).toBe(true)
      expect(q<HTMLButtonElement>(c, '.mk-date-picker-next-year').disabled).toBe(true)
      expect(style(menu('month', c)).color).toBe(mixed('on-surface', 38))
    })
  })

  test('HTML del servidor: la tarjeta y la fila con su alto, sin textos del idioma; al hidratar se llenan, sin errores', async () => {
    const errors = vi.spyOn(console, 'error')
    const ui = <DatePicker variant="docked" aria-label="When" defaultValue="2026-12-15" />
    const Sibling = () => null
    const host = document.createElement('div')
    host.innerHTML = renderToString(
      <>
        {ui}
        <Sibling />
      </>,
    )
    document.body.append(host)
    try {
      const root = q(host, '.mk-date-picker')
      expect(root.dataset['variant']).toBe('docked')
      expect(root.querySelectorAll('.mk-date-picker-day')).toHaveLength(0)
      expect(menuText('month', root)).toBe('')
      expect(menuText('year', root)).toBe('')
      expect(rect(q(root, '.mk-date-picker-header')).height).toBeCloseTo(64, 1)
      const { width, height } = rect(root)
      const { root: reactRoot, recoverable } = await hydrate(host, ui)
      await frame()
      expect(recoverable).toEqual([])
      expect(errors).not.toHaveBeenCalled()
      await expect.poll(() => root.querySelectorAll('.mk-date-picker-day').length).toBe(31)
      expect(menuText('month', root)).toBe('Dec')
      expect(menuText('year', root)).toBe('2026')
      expect(rect(root).height).toBeCloseTo(height, 0)
      expect(rect(root).width).toBeCloseTo(width, 0)
      reactRoot.unmount()
    } finally {
      host.remove()
      errors.mockRestore()
    }
  })
})
