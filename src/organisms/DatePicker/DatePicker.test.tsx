import { Component, useState, type ReactNode } from 'react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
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
