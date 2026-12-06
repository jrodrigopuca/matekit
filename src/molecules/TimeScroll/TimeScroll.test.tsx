import { useState } from 'react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { commands, page, userEvent } from 'vitest/browser'
import { TimeScroll, TimeScrollLabel, TimeScrollSupporting, type TimeScrollProps } from './TimeScroll.tsx'
import { TimeInput } from '../TimeInput/TimeInput.tsx'
import { TimePickerDialog } from '../../organisms/TimePickerDialog/TimePickerDialog.tsx'
import { DialogActions, DialogContent } from '../../organisms/Dialog/DialogSlots.tsx'
import { DialogHeadline } from '../../organisms/Dialog/Dialog.tsx'
import { Button } from '../Button/Button.tsx'
import { render, roleColor, style } from '../../test/render.tsx'
import { hydrate } from '../../test/hydrate.tsx'

const q = <T extends Element = HTMLElement>(c: ParentNode, sel: string) => c.querySelector(sel) as T
const wheels = (c: ParentNode = document) => [...c.querySelectorAll<HTMLDivElement>('.mk-scroll-field-scroller')]
const hour = (c: ParentNode = document) => wheels(c)[0]!
const minute = (c: ParentNode = document) => wheels(c)[1]!
const native = (c: ParentNode = document) => q<HTMLInputElement>(c, '.mk-time-scroll-native')
const radios = (c: ParentNode = document) => [...c.querySelectorAll<HTMLButtonElement>('[role="radio"]')]
const checked = (c: ParentNode = document) => q(c, '[role="radio"][aria-checked="true"]')?.textContent
const rect = (el: Element) => el.getBoundingClientRect()
const frame = () => new Promise((r) => requestAnimationFrame(() => r(null)))
// El número en el medio de una rueda, por posición.
const centered = (wheel: HTMLElement) => {
  const box = rect(wheel)
  const mid = box.top + box.height / 2
  return [...wheel.querySelectorAll<HTMLElement>('.mk-scroll-field-item')].find((el) => {
    const r = rect(el)
    return r.top <= mid && r.bottom > mid
  })?.textContent
}

// Con locale fijo: los nombres de AM y PM salen del idioma (el WebKit de Playwright usa otro).
function Alarm(props: Partial<TimeScrollProps>) {
  return (
    <TimeScroll locale="en-US" {...props}>
      <TimeScrollLabel>Alarm</TimeScrollLabel>
      <TimeScrollSupporting>Rings on weekdays</TimeScrollSupporting>
    </TimeScroll>
  )
}

function spy() {
  return vi.fn<(value: string, event: { type: string }) => void>()
}

describe('estructura y accesibilidad', () => {
  test('grupo nombrado por TimeScrollLabel; dos spinbuttons "Hour" y "Minute" con rango, valor y descripción', async () => {
    const c = await render(<Alarm defaultValue="19:05" hourCycle={24} />)
    const group = q(c, '[role="group"]')
    expect(group.getAttribute('aria-labelledby')).toBe(q(c, '.mk-time-scroll-label').id)
    const [h, m] = [hour(c), minute(c)]
    expect(h.getAttribute('role')).toBe('spinbutton')
    expect(h.getAttribute('aria-label')).toBe('Hour')
    expect(m.getAttribute('aria-label')).toBe('Minute')
    expect([h.getAttribute('aria-valuemin'), h.getAttribute('aria-valuemax'), h.getAttribute('aria-valuenow')]).toEqual(['0', '23', '19'])
    expect([m.getAttribute('aria-valuemin'), m.getAttribute('aria-valuemax'), m.getAttribute('aria-valuenow')]).toEqual(['0', '59', '5'])
    expect(h.hasAttribute('aria-valuetext')).toBe(false)
    const supporting = q(c, '.mk-time-scroll-supporting')
    expect(h.getAttribute('aria-describedby')).toBe(supporting.id)
    expect(m.getAttribute('aria-describedby')).toBe(supporting.id)
    expect(q(c, '.mk-time-scroll-separator').getAttribute('aria-hidden')).toBe('true')
    expect(c.querySelector('[role="radiogroup"]')).toBeNull()
    expect(centered(h)).toBe('19')
    expect(centered(m)).toBe('05')
  })

  test('12 horas: hora en 1–12 anunciada con el período ("7 PM") y radiogroup "AM or PM"; vacío, sin aria-valuenow', async () => {
    const c = await render(<Alarm defaultValue="19:05" hourCycle={12} />)
    expect([hour(c).getAttribute('aria-valuemin'), hour(c).getAttribute('aria-valuemax'), hour(c).getAttribute('aria-valuenow')]).toEqual(['1', '12', '7'])
    expect(hour(c).getAttribute('aria-valuetext')).toBe('7 PM')
    expect(minute(c).hasAttribute('aria-valuetext')).toBe(false)
    expect(q(c, '[role="radiogroup"]').getAttribute('aria-label')).toBe('AM or PM')
    expect(checked(c)).toBe('PM')
    expect(centered(hour(c))).toBe('07')
    const empty = await render(<TimeScroll aria-label="Empty" hourCycle={12} locale="en-US" />)
    expect(hour(empty).hasAttribute('aria-valuenow')).toBe(false)
    expect(hour(empty).hasAttribute('aria-valuetext')).toBe(false)
    expect(checked(empty)).toBe('AM')
    expect(centered(hour(empty))).toBe('01')
    expect(empty.querySelector('[data-selected]')).toBeNull()
  })

  test('textos propios por props; props nativas, className y ref al grupo, hourRef a la rueda de la hora, inputRef al <input>', async () => {
    let group: HTMLDivElement | null = null
    let first: HTMLDivElement | null = null
    let input: HTMLInputElement | null = null
    const c = await render(
      <TimeScroll
        aria-label="Hora"
        id="t"
        className="mine"
        hourCycle={12}
        hourLabel="Hora"
        minuteLabel="Minuto"
        periodLabel="a. m. o p. m."
        amLabel="AM!"
        pmLabel="PM!"
        ref={(el) => {
          group = el
        }}
        hourRef={(el) => {
          first = el
        }}
        inputRef={(el) => {
          input = el
        }}
      />,
    )
    expect(hour(c).getAttribute('aria-label')).toBe('Hora')
    expect(minute(c).getAttribute('aria-label')).toBe('Minuto')
    expect(q(c, '[role="radiogroup"]').getAttribute('aria-label')).toBe('a. m. o p. m.')
    expect(radios(c).map((r) => r.textContent)).toEqual(['AM!', 'PM!'])
    const el = q(c, '#t')
    expect(group).toBe(el)
    expect(el.classList.contains('mk-time-scroll') && el.classList.contains('mine')).toBe(true)
    expect(first).toBe(hour(c))
    expect(input).toBe(native(c))
    expect(native(c).tabIndex).toBe(-1)
    expect(native(c).getAttribute('aria-hidden')).toBe('true')
  })

  test('una parte fuera de TimeScroll lanza MK_PART_OUTSIDE_PARENT; envuelta, se registra al montar', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      await expect(render(<TimeScrollLabel>Suelta</TimeScrollLabel>)).rejects.toMatchObject({
        code: 'MK_PART_OUTSIDE_PARENT',
        details: { component: 'TimeScrollLabel', parent: 'TimeScroll' },
      })
      await expect(render(<TimeScrollSupporting>Suelta</TimeScrollSupporting>)).rejects.toMatchObject({ code: 'MK_PART_OUTSIDE_PARENT' })
    } finally {
      error.mockRestore()
    }
    const MyLabel = () => <TimeScrollLabel id="own">Wrapped</TimeScrollLabel>
    const c = await render(
      <TimeScroll>
        <MyLabel />
      </TimeScroll>,
    )
    await expect.poll(() => q(c, '[role="group"]').getAttribute('aria-labelledby')).toBe('own')
  })

  test('Tab recorre la hora, el minuto y el período elegido (una parada por rueda)', async () => {
    const c = await render(<Alarm defaultValue="07:30" hourCycle={12} />)
    await userEvent.tab()
    expect(document.activeElement).toBe(hour(c))
    await userEvent.tab()
    expect(document.activeElement).toBe(minute(c))
    await userEvent.tab()
    expect(document.activeElement).toBe(radios(c)[0])
  })
})

describe('valor', () => {
  test('la rueda del mouse en el minuto termina en un número y avisa "HH:mm" con el evento scrollend', async () => {
    const onValueChange = spy()
    const c = await render(<Alarm defaultValue="07:30" hourCycle={24} onValueChange={onValueChange} />)
    await commands.wheel('.mk-time-scroll-clock > .mk-scroll-field:last-child .mk-scroll-field-scroller', 60)
    await expect.poll(() => onValueChange.mock.calls.length).toBe(1)
    const [value, event] = onValueChange.mock.calls[0]!
    expect(value).toMatch(/^07:3[1-9]$/)
    expect(event.type).toBe('scrollend')
    expect(native(c).value).toBe(value)
    expect(minute(c).getAttribute('aria-valuenow')).toBe(String(Number(value.slice(3))))
  })

  test('teclado: flechas con vuelta, Re Pág y Av Pág de 2 horas y 15 minutos, Inicio y Fin, dígitos', async () => {
    const onValueChange = spy()
    const c = await render(<Alarm defaultValue="23:50" hourCycle={24} onValueChange={onValueChange} />)
    await userEvent.tab()
    await userEvent.keyboard('{ArrowUp}')
    expect(onValueChange).toHaveBeenLastCalledWith('00:50', expect.objectContaining({ type: 'keydown' }))
    await userEvent.keyboard('{PageDown}')
    expect(onValueChange).toHaveBeenLastCalledWith('22:50', expect.anything())
    await userEvent.keyboard('{Home}')
    expect(onValueChange).toHaveBeenLastCalledWith('00:50', expect.anything())
    await userEvent.keyboard('{End}')
    expect(onValueChange).toHaveBeenLastCalledWith('23:50', expect.anything())
    await userEvent.keyboard('9')
    expect(onValueChange).toHaveBeenLastCalledWith('09:50', expect.anything())
    await userEvent.tab()
    await userEvent.keyboard('{PageUp}')
    expect(onValueChange).toHaveBeenLastCalledWith('09:05', expect.anything())
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}')
    expect(onValueChange).toHaveBeenLastCalledWith('09:59', expect.anything())
    await expect.poll(() => centered(minute(c))).toBe('59')
    await expect.poll(() => centered(hour(c))).toBe('09')
  })

  test('12 horas: clic en PM pasa de "07:30" a "19:30"; A y P en una rueda eligen el período', async () => {
    const onValueChange = spy()
    const c = await render(<Alarm defaultValue="07:30" hourCycle={12} onValueChange={onValueChange} />)
    await userEvent.click(radios(c)[1]!)
    expect(onValueChange).toHaveBeenLastCalledWith('19:30', expect.objectContaining({ type: 'click' }))
    expect(hour(c).getAttribute('aria-valuetext')).toBe('7 PM')
    // Con el foco en la hora por script: WebKit de macOS no enfoca un botón con el clic (CLAUDE.md, "Motores").
    hour(c).focus()
    await userEvent.keyboard('a')
    expect(onValueChange).toHaveBeenLastCalledWith('07:30', expect.objectContaining({ type: 'keydown' }))
    await userEvent.keyboard('{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}')
    // De 11 a 12 no cambia el período; de 12 a 1 tampoco (como TimeInput).
    expect(onValueChange).toHaveBeenLastCalledWith('00:30', expect.anything())
  })

  test('sin hora, mover una rueda da una hora completa con lo que muestra la otra; el período solo, no', async () => {
    const onValueChange = spy()
    const c = await render(<Alarm hourCycle={12} onValueChange={onValueChange} />)
    await userEvent.click(radios(c)[1]!)
    expect(onValueChange).not.toHaveBeenCalled()
    expect(checked(c)).toBe('PM')
    minute(c).focus()
    await userEvent.keyboard('{ArrowUp}')
    // Hora "01" de la rueda en reposo, PM elegido, minuto 00.
    expect(onValueChange).toHaveBeenLastCalledWith('13:00', expect.anything())
    const d = await render(<Alarm hourCycle={24} onValueChange={onValueChange} />)
    await userEvent.tab()
    await userEvent.keyboard('{ArrowUp}')
    expect(onValueChange).toHaveBeenLastCalledWith('00:00', expect.anything())
    expect(d.querySelectorAll('[data-selected]')).toHaveLength(2)
  })

  test('controlado: las ruedas siguen al valor de la app; cambiar hourCycle muestra el mismo valor', async () => {
    function Controlled() {
      const [v, setV] = useState('08:15')
      const [cycle, setCycle] = useState<12 | 24>(24)
      return (
        <>
          <Alarm value={v} onValueChange={setV} hourCycle={cycle} />
          <button type="button" onClick={() => setV('21:40')}>
            set
          </button>
          <button type="button" onClick={() => setCycle(12)}>
            cycle
          </button>
        </>
      )
    }
    const c = await render(<Controlled />)
    await userEvent.click(c.querySelectorAll('button[type="button"]:not([role])')[0]!)
    await expect.poll(() => centered(hour(c))).toBe('21')
    await expect.poll(() => centered(minute(c))).toBe('40')
    await userEvent.click(c.querySelectorAll('button[type="button"]:not([role])')[1]!)
    await expect.poll(() => centered(hour(c))).toBe('09')
    expect(checked(c)).toBe('PM')
  })

  test('una app cambia de TimeInput a TimeScroll con las mismas props y el mismo valor', async () => {
    function Switchable() {
      const [time, setTime] = useState('06:45')
      const [wheel, setWheel] = useState(false)
      const Picker = wheel ? TimeScroll : TimeInput
      return (
        <>
          <Picker value={time} onValueChange={setTime} hourCycle={12} locale="en-US" name="t" aria-label="Time" />
          <button type="button" className="switch" onClick={() => setWheel(!wheel)}>
            switch
          </button>
        </>
      )
    }
    const c = await render(<Switchable />)
    expect(q<HTMLInputElement>(c, '.mk-time-input-input').value).toBe('06')
    await userEvent.click(q(c, '.switch'))
    expect(centered(hour(c))).toBe('06')
    expect(centered(minute(c))).toBe('45')
    expect(native(c).value).toBe('06:45')
    await userEvent.click(radios(c)[1]!)
    await userEvent.click(q(c, '.switch'))
    expect(q<HTMLInputElement>(c, '.mk-time-input-native').value).toBe('18:45')
  })

  test('un valor que no es "HH:mm" muestra vacío y avisa MK_TIME_VALUE_INVALID', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      const c = await render(<TimeScroll aria-label="Bad" hourCycle={24} value="7:05 PM" />)
      expect(hour(c).hasAttribute('aria-valuenow')).toBe(false)
      expect(native(c).value).toBe('')
      const codes = warn.mock.calls.map((call) => (call[1] as { code?: string } | undefined)?.code)
      expect(codes).toContain('MK_TIME_VALUE_INVALID')
    } finally {
      warn.mockRestore()
    }
  })
})

// ADR-0054: el error del navegador se muestra en el campo, como en TimeInput (borde de error en las dos ruedas,
// aria-invalid y el validationMessage del input oculto en la ayuda) y no en la burbuja; el foco a la hora; reset limpia.
describe('error del navegador en el campo (ADR-0054)', () => {
  const inError = (c: ParentNode = document) => q(c, '.mk-time-scroll').hasAttribute('data-error')
  const supportingText = (c: ParentNode = document) => c.querySelector('.mk-time-scroll-supporting')?.textContent ?? null

  test('required vacío al enviar: sin burbuja, en error, el mensaje en TimeScrollSupporting y el foco en la hora', async () => {
    const onInvalid = vi.fn()
    const c = await render(
      <form onSubmit={(e) => e.preventDefault()}>
        <Alarm hourCycle={24} name="alarm" required onInvalid={onInvalid} />
      </form>,
    )
    const form = q<HTMLFormElement>(c, 'form')
    expect(form.checkValidity()).toBe(false)
    expect(inError(c)).toBe(false)
    onInvalid.mockClear()
    const events: Event[] = []
    native(c).addEventListener('invalid', (e) => events.push(e))
    form.requestSubmit()
    expect(events.map((e) => e.defaultPrevented)).toEqual([true])
    // El onInvalid de la app recibe el evento.
    expect(onInvalid).toHaveBeenCalledTimes(1)
    expect(onInvalid.mock.calls[0]![0].type).toBe('invalid')
    await expect.poll(() => inError(c)).toBe(true)
    expect(hour(c).getAttribute('aria-invalid')).toBe('true')
    expect(minute(c).getAttribute('aria-invalid')).toBe('true')
    expect(native(c).validationMessage).not.toBe('')
    expect(supportingText(c)).toBe(native(c).validationMessage)
    expect(style(q(c, '.mk-time-scroll-supporting')).color).toBe(roleColor('error'))
    expect(style(q(c, '.mk-time-scroll-wheel')).outlineColor).toBe(roleColor('error'))
    expect(document.activeElement).toBe(hour(c))
    // Elegir una hora quita el error y vuelve la ayuda.
    await userEvent.keyboard('{ArrowUp}')
    await expect.poll(() => inError(c)).toBe(false)
    expect(hour(c).getAttribute('aria-invalid')).toBeNull()
    expect(supportingText(c)).toBe('Rings on weekdays')
  })

  test('sin TimeScrollSupporting, una línea de ayuda que describe las ruedas; reset limpia', async () => {
    const c = await render(
      <form onSubmit={(e) => e.preventDefault()}>
        <TimeScroll aria-label="Alarm" hourCycle={24} name="alarm" required />
      </form>,
    )
    const form = q<HTMLFormElement>(c, 'form')
    form.requestSubmit()
    await expect.poll(() => supportingText(c)).toBe(native(c).validationMessage)
    const line = q(c, '.mk-time-scroll-supporting')
    expect(hour(c).getAttribute('aria-describedby')).toBe(line.id)
    expect(minute(c).getAttribute('aria-describedby')).toBe(line.id)
    form.reset()
    await expect.poll(() => inError(c)).toBe(false)
    expect(supportingText(c)).toBeNull()
    expect(hour(c).hasAttribute('aria-describedby')).toBe(false)
  })

  test('el error de la app gana, con su texto de ayuda', async () => {
    const c = await render(
      <form onSubmit={(e) => e.preventDefault()}>
        <TimeScroll aria-label="Alarm" hourCycle={24} name="alarm" required error>
          <TimeScrollSupporting>Set a time</TimeScrollSupporting>
        </TimeScroll>
      </form>,
    )
    q<HTMLFormElement>(c, 'form').requestSubmit()
    await expect.poll(() => document.activeElement).toBe(hour(c))
    expect(supportingText(c)).toBe('Set a time')
    expect(inError(c)).toBe(true)
  })
})

describe('formulario', () => {
  test('envía "HH:mm" con name; required valida y el envío fallido enfoca la rueda de la hora', async () => {
    const onSubmit = vi.fn((e: SubmitEvent) => e.preventDefault())
    const onInvalid = vi.fn()
    const c = await render(
      <form>
        <Alarm hourCycle={24} name="alarm" required onInvalid={onInvalid} />
      </form>,
    )
    const form = q<HTMLFormElement>(c, 'form')
    form.addEventListener('submit', onSubmit)
    expect(form.checkValidity()).toBe(false)
    expect(hour(c).getAttribute('aria-required')).toBe('true')
    form.requestSubmit()
    await expect.poll(() => document.activeElement).toBe(hour(c))
    expect(onSubmit).not.toHaveBeenCalled()
    expect(onInvalid).toHaveBeenCalled()
    await userEvent.keyboard('{ArrowUp}')
    expect(form.checkValidity()).toBe(true)
    expect(new FormData(form).get('alarm')).toBe('00:00')
    expect([...new FormData(form).keys()]).toEqual(['alarm'])
  })

  test('form.reset() vuelve a defaultValue; deshabilitado no se envía, no se enfoca ni se desplaza', async () => {
    const c = await render(
      <form>
        <Alarm hourCycle={24} name="start" defaultValue="08:00" />
        <TimeScroll aria-label="Off" name="off" defaultValue="10:00" disabled required />
      </form>,
    )
    const form = q<HTMLFormElement>(c, 'form')
    await userEvent.tab()
    await userEvent.keyboard('{ArrowUp}')
    expect(new FormData(form).get('start')).toBe('09:00')
    form.reset()
    await expect.poll(() => hour(c).getAttribute('aria-valuenow')).toBe('8')
    await expect.poll(() => centered(hour(c))).toBe('08')
    expect(new FormData(form).has('off')).toBe(false)
    expect(form.checkValidity()).toBe(true)
    const off = c.querySelectorAll('.mk-time-scroll')[1]!
    expect(wheels(off).every((w) => !w.hasAttribute('tabindex') && w.getAttribute('aria-disabled') === 'true')).toBe(true)
  })
})

describe('medidas (Compose)', () => {
  test('ruedas de 100 × 120, separador de 16, período de 52 × 120 a 12; 280 de ancho en 12 horas y 216 en 24', async () => {
    const c = await render(<Alarm hourCycle={12} defaultValue="10:30" />)
    const [h, m] = [q(c, '.mk-scroll-field'), c.querySelectorAll('.mk-scroll-field')[1]!]
    expect(rect(h).width).toBeCloseTo(100, 1)
    expect(rect(h).height).toBeCloseTo(120, 1)
    const sep = q(c, '.mk-time-scroll-separator')
    expect(rect(sep).width).toBeCloseTo(16, 1)
    expect(rect(m).left - rect(h).right).toBeCloseTo(16, 1)
    expect(style(sep).color).toBe(roleColor('on-surface'))
    expect(style(sep).fontSize).toBe('57px')
    const period = rect(q(c, '.mk-time-input-period'))
    expect(period.width).toBeCloseTo(52, 1)
    expect(period.height).toBeCloseTo(120, 1)
    expect(period.left - rect(m).right).toBeCloseTo(12, 1)
    expect(rect(q(c, '.mk-time-scroll-row')).width).toBeCloseTo(280, 1)
    const d = await render(<Alarm hourCycle={24} defaultValue="10:30" />)
    expect(rect(q(d, '.mk-time-scroll-row')).width).toBeCloseTo(216, 1)
  })

  test('error: aria-invalid en las dos ruedas, borde de 2 y ayuda en Error', async () => {
    const c = await render(<Alarm hourCycle={24} error />)
    expect(hour(c).getAttribute('aria-invalid')).toBe('true')
    expect(minute(c).getAttribute('aria-invalid')).toBe('true')
    const box = q(c, '.mk-scroll-field')
    expect(style(box).outlineColor).toBe(roleColor('error'))
    expect(style(box).outlineWidth).toBe('2px')
    expect(style(q(c, '.mk-time-scroll-supporting')).color).toBe(roleColor('error'))
  })

  test('RTL: la hora sigue a la izquierda del minuto y el período queda del lado del inicio (izquierda)', async () => {
    const c = await render(
      <div dir="rtl">
        <Alarm hourCycle={12} defaultValue="10:30" />
      </div>,
    )
    expect(rect(hour(c)).left).toBeLessThan(rect(minute(c)).left)
    expect(rect(q(c, '.mk-time-input-period')).right).toBeLessThan(rect(hour(c)).left)
  })
})

describe('HTML del servidor', () => {
  test('sale con los valores en el medio de las ruedas y se hidrata sin errores ni corrimientos', async () => {
    const errors = vi.spyOn(console, 'error')
    const ui = (
      <form>
        <Alarm name="t" defaultValue="19:05" hourCycle={24} />
      </form>
    )
    // El árbol del servidor, igual al que hidrata `hydrate` (ui y un componente vacío): así coinciden los useId.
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
      await document.fonts.ready
      expect(centered(hour(host))).toBe('19')
      expect(centered(minute(host))).toBe('05')
      expect(new FormData(q<HTMLFormElement>(host, 'form')).get('t')).toBe('19:05')
      const { root, recoverable } = await hydrate(host, ui)
      await frame()
      expect(recoverable).toEqual([])
      expect(errors).not.toHaveBeenCalled()
      expect(hour(host).hasAttribute('data-ready')).toBe(true)
      expect(centered(hour(host))).toBe('19')
      expect(centered(minute(host))).toBe('05')
      root.unmount()
    } finally {
      host.remove()
      errors.mockRestore()
    }
  })
})

describe('en TimePickerDialog', () => {
  const BASE = { width: 414, height: 896 }
  afterEach(async () => {
    if (window.innerWidth !== BASE.width) {
      await page.viewport(BASE.width, BASE.height)
      await expect.poll(() => window.innerWidth).toBe(BASE.width)
    }
  })

  function Picker({ cycle }: { cycle: 12 | 24 }) {
    const [open, setOpen] = useState(false)
    const [draft, setDraft] = useState('08:15')
    return (
      <>
        <button type="button" className="open" onClick={() => setOpen(true)}>
          open
        </button>
        <TimePickerDialog open={open} onClose={() => setOpen(false)}>
          <DialogHeadline>Select time</DialogHeadline>
          <DialogContent>
            <TimeScroll hourCycle={cycle} locale="en-US" value={draft} onValueChange={setDraft} />
          </DialogContent>
          <DialogActions>
            <Button variant="text">Cancel</Button>
            <Button variant="text">OK</Button>
          </DialogActions>
        </TimePickerDialog>
      </>
    )
  }

  test('montada con el diálogo cerrado, al abrir muestra el valor en el medio y el foco va a la hora', async () => {
    await render(<Picker cycle={24} />)
    await userEvent.click(q(document, '.open'))
    const dialog = q<HTMLDialogElement>(document, '.mk-time-picker-dialog')
    await expect.poll(() => dialog.open).toBe(true)
    await expect.poll(() => document.activeElement).toBe(hour(dialog))
    expect(centered(hour(dialog))).toBe('08')
    expect(centered(minute(dialog))).toBe('15')
    expect(rect(dialog).width).toBeCloseTo(216 + 48, 1)
  })

  test('a 320 px de ventana el de 12 horas entra sin desplazamiento lateral (las ruedas se achican)', async () => {
    await page.viewport(320, 640)
    await expect.poll(() => window.innerWidth).toBe(320)
    await render(<Picker cycle={12} />)
    await userEvent.click(q(document, '.open'))
    const dialog = q<HTMLDialogElement>(document, '.mk-time-picker-dialog')
    await expect.poll(() => dialog.open).toBe(true)
    expect(rect(dialog).width).toBeLessThanOrEqual(272.5)
    const content = q(dialog, '.mk-dialog-content')
    expect(content.scrollWidth).toBeLessThanOrEqual(content.clientWidth)
    expect(rect(q(dialog, '.mk-time-input-period')).right).toBeLessThanOrEqual(rect(content).right - 23.5)
    expect(centered(hour(dialog))).toBe('08')
  })
})
