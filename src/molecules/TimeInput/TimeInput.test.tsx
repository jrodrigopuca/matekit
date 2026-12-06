import { useState } from 'react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { TimeInput, TimeInputLabel, TimeInputSupporting, type TimeInputProps } from './TimeInput.tsx'
import { TimePickerDialog } from '../../organisms/TimePickerDialog/TimePickerDialog.tsx'
import { DialogActions, DialogContent } from '../../organisms/Dialog/DialogSlots.tsx'
import { DialogHeadline } from '../../organisms/Dialog/Dialog.tsx'
import { Button } from '../Button/Button.tsx'
import { clientLocale, localeHourCycle } from '../../internal/time.ts'
import { render, roleColor, style } from '../../test/render.tsx'
import { hydrate } from '../../test/hydrate.tsx'

const q = <T extends Element = HTMLElement>(c: ParentNode, sel: string) => c.querySelector(sel) as T
const hour = (c: ParentNode = document) => q<HTMLInputElement>(c, '.mk-time-input-field[data-field="hour"] input')
const minute = (c: ParentNode = document) => q<HTMLInputElement>(c, '.mk-time-input-field[data-field="minute"] input')
const native = (c: ParentNode = document) => q<HTMLInputElement>(c, '.mk-time-input-native')
const radios = (c: ParentNode = document) => [...c.querySelectorAll<HTMLButtonElement>('[role="radio"]')]
const checked = (c: ParentNode = document) => q(c, '[role="radio"][aria-checked="true"]')?.textContent
const frame = () => new Promise((r) => requestAnimationFrame(() => r(null)))
const rect = (el: Element) => el.getBoundingClientRect()

// Con locale fijo: los nombres de AM y PM salen del idioma (el WebKit de Playwright usa otro que el
// Chrome del sistema: "am"/"pm").
function Alarm(props: Partial<TimeInputProps>) {
  return (
    <TimeInput locale="en-US" {...props}>
      <TimeInputLabel>Alarm</TimeInputLabel>
      <TimeInputSupporting>Rings on weekdays</TimeInputSupporting>
    </TimeInput>
  )
}

// El valor que la app recibe, con el tipo de evento.
function spy() {
  return vi.fn<(value: string, event: { type: string }) => void>()
}

describe('estructura y accesibilidad', () => {
  test('grupo nombrado por TimeInputLabel; dos spinbuttons nombrados "Hour" y "Minute" con rango, valor y descripción', async () => {
    const c = await render(<Alarm defaultValue="19:05" hourCycle={24} />)
    const group = q(c, '[role="group"]')
    const label = q(c, '.mk-time-input-label')
    expect(group.getAttribute('aria-labelledby')).toBe(label.id)
    const [h, m] = [hour(c), minute(c)]
    expect(h.getAttribute('role')).toBe('spinbutton')
    expect(h.labels?.[0]?.textContent).toBe('Hour')
    expect(m.labels?.[0]?.textContent).toBe('Minute')
    expect([h.getAttribute('aria-valuemin'), h.getAttribute('aria-valuemax'), h.getAttribute('aria-valuenow')]).toEqual(['0', '23', '19'])
    expect([m.getAttribute('aria-valuemin'), m.getAttribute('aria-valuemax'), m.getAttribute('aria-valuenow')]).toEqual(['0', '59', '5'])
    expect(h.value).toBe('19')
    expect(m.value).toBe('05')
    const supporting = q(c, '.mk-time-input-supporting')
    expect(h.getAttribute('aria-describedby')).toBe(supporting.id)
    expect(m.getAttribute('aria-describedby')).toBe(supporting.id)
    expect(h.inputMode).toBe('numeric')
    expect(c.querySelector('[role="radiogroup"]')).toBeNull()
    // En 24 h el número alcanza: sin aria-valuetext.
    expect(h.hasAttribute('aria-valuetext')).toBe(false)
    // El separador no se anuncia.
    expect(q(c, '.mk-time-input-separator').getAttribute('aria-hidden')).toBe('true')
  })

  test('12 horas: la hora en 1–12 y un radiogroup "AM or PM" con el período del valor; vacío, sin aria-valuenow', async () => {
    const c = await render(<Alarm defaultValue="00:30" hourCycle={12} />)
    expect(hour(c).value).toBe('12')
    expect([hour(c).getAttribute('aria-valuemin'), hour(c).getAttribute('aria-valuemax')]).toEqual(['1', '12'])
    const group = q(c, '[role="radiogroup"]')
    expect(group.getAttribute('aria-label')).toBe('AM or PM')
    expect(radios(c).map((r) => r.textContent)).toEqual(['AM', 'PM'])
    expect(checked(c)).toBe('AM')
    // Foco itinerante: solo la elegida está en el orden de Tab.
    expect(radios(c).map((r) => r.tabIndex)).toEqual([0, -1])
    // La hora de 12 h se anuncia con su período ("12 AM"); el minuto, solo con su número.
    expect(hour(c).getAttribute('aria-valuetext')).toBe('12 AM')
    expect(minute(c).hasAttribute('aria-valuetext')).toBe(false)
    const pmTime = await render(<Alarm defaultValue="19:05" hourCycle={12} />)
    expect(hour(pmTime).getAttribute('aria-valuetext')).toBe('7 PM')
    const empty = await render(<TimeInput aria-label="Empty" hourCycle={12} locale="en-US" />)
    expect(hour(empty).hasAttribute('aria-valuenow')).toBe(false)
    expect(hour(empty).hasAttribute('aria-valuetext')).toBe(false)
    expect(hour(empty).value).toBe('')
    expect(q(empty, '[role="group"]').getAttribute('aria-label')).toBe('Empty')
  })

  test('textos propios por props', async () => {
    const c = await render(
      <TimeInput aria-label="Hora" hourCycle={12} hourLabel="Hora" minuteLabel="Minuto" periodLabel="a. m. o p. m." amLabel="AM!" pmLabel="PM!" />,
    )
    expect(hour(c).labels?.[0]?.textContent).toBe('Hora')
    expect(minute(c).labels?.[0]?.textContent).toBe('Minuto')
    expect(q(c, '[role="radiogroup"]').getAttribute('aria-label')).toBe('a. m. o p. m.')
    expect(radios(c).map((r) => r.textContent)).toEqual(['AM!', 'PM!'])
  })

  test('las props nativas, className y ref van al grupo; hourRef al campo de la hora, inputRef al <input> oculto', async () => {
    let group: HTMLDivElement | null = null
    let first: HTMLInputElement | null = null
    let input: HTMLInputElement | null = null
    const c = await render(
      <TimeInput
        aria-label="T"
        id="t"
        className="mine"
        data-x="1"
        style={{ marginInlineStart: 4 }}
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
    const el = q(c, '#t')
    expect(group).toBe(el)
    expect(el.classList.contains('mk-time-input') && el.classList.contains('mine')).toBe(true)
    expect(el.dataset['x']).toBe('1')
    expect(first).toBe(hour(c))
    expect(input).toBe(native(c))
    expect(native(c).type).toBe('text')
    expect(native(c).tabIndex).toBe(-1)
    expect(native(c).getAttribute('aria-hidden')).toBe('true')
  })

  test('una parte fuera de TimeInput lanza MK_PART_OUTSIDE_PARENT', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      await expect(render(<TimeInputLabel>Suelta</TimeInputLabel>)).rejects.toMatchObject({
        code: 'MK_PART_OUTSIDE_PARENT',
        details: { component: 'TimeInputLabel', parent: 'TimeInput' },
      })
      await expect(render(<TimeInputSupporting>Suelta</TimeInputSupporting>)).rejects.toMatchObject({
        code: 'MK_PART_OUTSIDE_PARENT',
      })
    } finally {
      error.mockRestore()
    }
  })

  test('una parte envuelta en un componente propio también nombra y describe (registro al montar)', async () => {
    const MyLabel = () => <TimeInputLabel id="own">Wrapped</TimeInputLabel>
    const c = await render(
      <TimeInput>
        <MyLabel />
      </TimeInput>,
    )
    await expect.poll(() => q(c, '[role="group"]').getAttribute('aria-labelledby')).toBe('own')
  })
})

describe('escribir', () => {
  test('24 horas: "0730" escribe la hora, pasa sola al minuto y avisa "07:30" con el evento', async () => {
    const onValueChange = spy()
    const c = await render(<Alarm hourCycle={24} onValueChange={onValueChange} />)
    await userEvent.click(hour(c))
    await userEvent.keyboard('07')
    expect(document.activeElement).toBe(minute(c))
    await userEvent.keyboard('30')
    expect(hour(c).value).toBe('07')
    expect(minute(c).value).toBe('30')
    expect(onValueChange).toHaveBeenLastCalledWith('07:30', expect.objectContaining({ type: 'change' }))
    expect(native(c).value).toBe('07:30')
  })

  test('un dígito que no admite otro pasa al minuto y al salir queda con cero ("5" → "05"); fuera de rango empieza de nuevo', async () => {
    const c = await render(<Alarm hourCycle={24} />)
    await userEvent.click(hour(c))
    await userEvent.keyboard('5')
    expect(document.activeElement).toBe(minute(c))
    expect(hour(c).value).toBe('05')
    // "2" admite otro dígito (20–23); "25" no es una hora: queda "5", completo.
    await userEvent.click(hour(c))
    await userEvent.keyboard('2')
    expect(document.activeElement).toBe(hour(c))
    expect(hour(c).value).toBe('2')
    await userEvent.keyboard('5')
    expect(document.activeElement).toBe(minute(c))
    expect(hour(c).value).toBe('05')
    // Minutos: "7" espera (70 no, pero 07 sí se escribe con el cero); "75" empieza de nuevo con "5".
    await userEvent.keyboard('75')
    expect(minute(c).value).toBe('5')
    // Lo que no es un dígito no entra.
    await userEvent.keyboard('x')
    expect(minute(c).value).toBe('5')
  })

  test('12 horas: "1" espera (10–12), "12" pasa al minuto; "0" solo se borra al salir', async () => {
    const c = await render(<Alarm hourCycle={12} />)
    await userEvent.click(hour(c))
    await userEvent.keyboard('1')
    expect(document.activeElement).toBe(hour(c))
    await userEvent.keyboard('2')
    expect(document.activeElement).toBe(minute(c))
    expect(hour(c).value).toBe('12')
    await userEvent.click(hour(c))
    await userEvent.keyboard('0')
    expect(hour(c).value).toBe('0')
    await userEvent.click(minute(c))
    expect(hour(c).value).toBe('')
  })

  test('con un campo vacío el valor es "" (como <input type="time">)', async () => {
    const onValueChange = spy()
    const c = await render(<Alarm hourCycle={24} defaultValue="08:15" onValueChange={onValueChange} />)
    await userEvent.click(minute(c))
    await userEvent.keyboard('{Backspace}')
    expect(minute(c).value).toBe('')
    expect(onValueChange).toHaveBeenLastCalledWith('', expect.anything())
    expect(native(c).value).toBe('')
    await userEvent.keyboard('4')
    expect(onValueChange).toHaveBeenLastCalledWith('08:04', expect.anything())
  })
})

describe('teclado de spinbutton (APG)', () => {
  test('flechas con vuelta, Re Pág y Av Pág (2 horas, 15 minutos), Inicio y Fin; vacío empieza en el extremo', async () => {
    const onValueChange = spy()
    const c = await render(<Alarm hourCycle={24} defaultValue="23:50" onValueChange={onValueChange} />)
    await userEvent.click(hour(c))
    await userEvent.keyboard('{ArrowUp}')
    expect(hour(c).value).toBe('00')
    expect(onValueChange).toHaveBeenLastCalledWith('00:50', expect.objectContaining({ type: 'keydown' }))
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    expect(hour(c).value).toBe('22')
    await userEvent.keyboard('{PageUp}')
    expect(hour(c).value).toBe('00')
    await userEvent.keyboard('{End}')
    expect(hour(c).value).toBe('23')
    await userEvent.keyboard('{Home}')
    expect(hour(c).value).toBe('00')
    await userEvent.click(minute(c))
    await userEvent.keyboard('{PageUp}')
    expect(minute(c).value).toBe('05')
    await userEvent.keyboard('{PageDown}{PageDown}')
    expect(minute(c).value).toBe('35')
    const empty = await render(<TimeInput aria-label="E" hourCycle={12} />)
    await userEvent.click(hour(empty))
    await userEvent.keyboard('{ArrowUp}')
    expect(hour(empty).value).toBe('01')
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    expect(hour(empty).value).toBe('11')
    await userEvent.keyboard('{ArrowUp}{ArrowUp}')
    expect(hour(empty).value).toBe('01')
  })

  test('flecha derecha al final de la hora y flecha izquierda al inicio del minuto cambian de campo; Retroceso en el minuto vacío vuelve', async () => {
    const c = await render(<Alarm hourCycle={24} defaultValue="10:20" />)
    await userEvent.click(hour(c))
    // Con el foco, todo el número queda elegido.
    expect([hour(c).selectionStart, hour(c).selectionEnd]).toEqual([0, 2])
    await userEvent.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(minute(c))
    await userEvent.keyboard('{ArrowLeft}')
    expect(document.activeElement).toBe(hour(c))
    await userEvent.click(minute(c))
    await userEvent.keyboard('{Backspace}{Backspace}')
    expect(document.activeElement).toBe(hour(c))
  })

  test('Tab recorre hora, minuto y el período elegido', async () => {
    const c = await render(
      <>
        <button type="button">Before</button>
        <Alarm hourCycle={12} defaultValue="15:00" />
      </>,
    )
    await userEvent.click(q(c, 'button'))
    await userEvent.tab()
    expect(document.activeElement).toBe(hour(c))
    await userEvent.tab()
    expect(document.activeElement).toBe(minute(c))
    await userEvent.tab()
    expect(document.activeElement).toBe(radios(c)[1])
  })
})

describe('período (12 horas)', () => {
  test('clic en PM pasa de "07:30" a "19:30"; las flechas eligen el otro y le pasan el foco', async () => {
    const onValueChange = spy()
    const c = await render(<Alarm hourCycle={12} defaultValue="07:30" onValueChange={onValueChange} />)
    expect(checked(c)).toBe('AM')
    await userEvent.click(radios(c)[1]!)
    expect(checked(c)).toBe('PM')
    expect(onValueChange).toHaveBeenLastCalledWith('19:30', expect.objectContaining({ type: 'click' }))
    expect(radios(c).map((r) => r.tabIndex)).toEqual([-1, 0])
    radios(c)[1]!.focus()
    await userEvent.keyboard('{ArrowUp}')
    expect(checked(c)).toBe('AM')
    expect(document.activeElement).toBe(radios(c)[0])
    expect(onValueChange).toHaveBeenLastCalledWith('07:30', expect.objectContaining({ type: 'keydown' }))
    await userEvent.keyboard('{ArrowRight}')
    expect(checked(c)).toBe('PM')
  })

  test('en los campos, la inicial de AM o PM elige el período', async () => {
    const onValueChange = spy()
    const c = await render(<Alarm hourCycle={12} defaultValue="09:00" onValueChange={onValueChange} />)
    await userEvent.click(minute(c))
    await userEvent.keyboard('p')
    expect(checked(c)).toBe('PM')
    expect(onValueChange).toHaveBeenLastCalledWith('21:00', expect.anything())
    await userEvent.keyboard('A')
    expect(checked(c)).toBe('AM')
    expect(minute(c).value).toBe('00')
  })

  test('sin valor, AM elegido: escribir 7:45 da "07:45"', async () => {
    const onValueChange = spy()
    const c = await render(<Alarm hourCycle={12} onValueChange={onValueChange} />)
    expect(checked(c)).toBe('AM')
    await userEvent.click(hour(c))
    await userEvent.keyboard('745')
    expect(onValueChange).toHaveBeenLastCalledWith('07:45', expect.anything())
  })
})

describe('controlado, ciclo e idioma', () => {
  test('controlado: los campos siguen al valor de la app; lo que se está escribiendo no se pisa', async () => {
    function Controlled() {
      const [value, setValue] = useState('06:00')
      return (
        <>
          <TimeInput aria-label="C" hourCycle={24} value={value} onValueChange={(v) => setValue(v)} />
          <button type="button" onClick={() => setValue('18:45')}>Set</button>
          <output>{value || 'empty'}</output>
        </>
      )
    }
    const c = await render(<Controlled />)
    await userEvent.click(q(c, 'button'))
    expect([hour(c).value, minute(c).value]).toEqual(['18', '45'])
    await userEvent.click(hour(c))
    await userEvent.keyboard('2')
    // "2" ya es una hora (02:45) y la app la devuelve: el campo sigue mostrando lo escrito ("2", no "02"),
    // esperando el segundo dígito.
    expect(q(c, 'output').textContent).toBe('02:45')
    expect(hour(c).value).toBe('2')
    expect(document.activeElement).toBe(hour(c))
    await userEvent.keyboard('1')
    expect(q(c, 'output').textContent).toBe('21:45')
  })

  test('cambiar hourCycle muestra el mismo valor en el otro reloj', async () => {
    const c = await render(<Alarm hourCycle={24} defaultValue="13:10" />)
    expect(hour(c).value).toBe('13')
    const c2 = await render(<Alarm hourCycle={12} defaultValue="13:10" />)
    expect(hour(c2).value).toBe('01')
    expect(checked(c2)).toBe('PM')
  })

  test('locale elige el reloj y los nombres de AM y PM (Intl); hourCycle y amLabel mandan sobre el idioma', async () => {
    const c = await render(<TimeInput aria-label="US" locale="en-US" />)
    expect(q(c, '.mk-time-input').dataset['hourCycle']).toBe('12')
    expect(radios(c).map((r) => r.textContent)).toEqual(['AM', 'PM'])
    const de = await render(<TimeInput aria-label="DE" locale="de-DE" />)
    expect(q(de, '.mk-time-input').dataset['hourCycle']).toBe('24')
    const es = await render(<TimeInput aria-label="ES" locale="es-ES" hourCycle={12} />)
    const names = radios(es).map((r) => r.textContent)
    // Los nombres salen de Intl (CLDR): no "AM"/"PM" en inglés.
    expect(names).toEqual([
      new Intl.DateTimeFormat('es-ES', { hour: 'numeric', hourCycle: 'h12', timeZone: 'UTC' }).formatToParts(Date.UTC(2000, 0, 1, 9)).find((p) => p.type === 'dayPeriod')?.value,
      new Intl.DateTimeFormat('es-ES', { hour: 'numeric', hourCycle: 'h12', timeZone: 'UTC' }).formatToParts(Date.UTC(2000, 0, 1, 21)).find((p) => p.type === 'dayPeriod')?.value,
    ])
    expect(names[0]).not.toBe('AM')
    const override = await render(<TimeInput aria-label="O" locale="en-US" hourCycle={24} amLabel="x" />)
    expect(q(override, '[role="radiogroup"]')).toBeNull()
  })

  test('sin hourCycle ni locale, en el cliente usa el idioma del navegador', async () => {
    const c = await render(<TimeInput aria-label="Browser" />)
    expect(q(c, '.mk-time-input').dataset['hourCycle']).toBe(String(localeHourCycle(clientLocale())))
  })

  test('un valor que no es "HH:mm" muestra vacío y avisa MK_TIME_VALUE_INVALID', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      const c = await render(<TimeInput aria-label="Bad" hourCycle={24} value="7:05 PM" />)
      expect(hour(c).value).toBe('')
      expect(native(c).value).toBe('')
      const codes = warn.mock.calls.map((call) => (call[1] as { code?: string } | undefined)?.code)
      expect(codes).toContain('MK_TIME_VALUE_INVALID')
      expect(String(warn.mock.calls.find((call) => String(call[0]).includes('MK_TIME_VALUE_INVALID'))?.[0])).toContain('Fix:')
    } finally {
      warn.mockRestore()
    }
  })
})

// ADR-0054: el error del navegador se muestra en el campo (colores, aria-invalid en los dos campos y el
// validationMessage del input oculto en la ayuda) y no en la burbuja; el foco a la hora; reset limpia.
describe('error del navegador en el campo (ADR-0054)', () => {
  const inError = (c: ParentNode = document) => q(c, '.mk-time-input').hasAttribute('data-error')
  const supportingText = (c: ParentNode = document) => c.querySelector('.mk-time-input-supporting')?.textContent ?? null

  test('required vacío al enviar: sin burbuja, en error, el mensaje en TimeInputSupporting y el foco en la hora', async () => {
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
    expect(onInvalid).toHaveBeenCalledTimes(1)
    await expect.poll(() => inError(c)).toBe(true)
    expect(hour(c).getAttribute('aria-invalid')).toBe('true')
    expect(minute(c).getAttribute('aria-invalid')).toBe('true')
    expect(native(c).validationMessage).not.toBe('')
    expect(supportingText(c)).toBe(native(c).validationMessage)
    expect(document.activeElement).toBe(hour(c))
    // Una hora completa quita el error y vuelve la ayuda.
    await userEvent.keyboard('0930')
    await expect.poll(() => inError(c)).toBe(false)
    expect(hour(c).getAttribute('aria-invalid')).toBeNull()
    expect(supportingText(c)).toBe('Rings on weekdays')
  })

  test('sin TimeInputSupporting, una línea de ayuda que describe los campos; reset limpia', async () => {
    const c = await render(
      <form onSubmit={(e) => e.preventDefault()}>
        <TimeInput aria-label="Alarm" hourCycle={24} name="alarm" required />
      </form>,
    )
    const form = q<HTMLFormElement>(c, 'form')
    form.requestSubmit()
    await expect.poll(() => supportingText(c)).toBe(native(c).validationMessage)
    const line = q(c, '.mk-time-input-supporting')
    expect(hour(c).getAttribute('aria-describedby')).toBe(line.id)
    expect(minute(c).getAttribute('aria-describedby')).toBe(line.id)
    form.reset()
    await expect.poll(() => inError(c)).toBe(false)
    expect(supportingText(c)).toBeNull()
  })

  test('el error de la app gana, con su texto de ayuda', async () => {
    const c = await render(
      <form onSubmit={(e) => e.preventDefault()}>
        <TimeInput aria-label="Alarm" hourCycle={24} name="alarm" required error>
          <TimeInputSupporting>Set a time</TimeInputSupporting>
        </TimeInput>
      </form>,
    )
    q<HTMLFormElement>(c, 'form').requestSubmit()
    await expect.poll(() => document.activeElement).toBe(hour(c))
    expect(supportingText(c)).toBe('Set a time')
    expect(inError(c)).toBe(true)
  })
})

describe('formulario', () => {
  test('envía "HH:mm" con name; required valida con el <input> oculto y el envío fallido enfoca la hora', async () => {
    const onSubmit = vi.fn((e: SubmitEvent) => e.preventDefault())
    const onInvalid = vi.fn()
    const c = await render(
      <form>
        <Alarm hourCycle={12} name="alarm" required onInvalid={onInvalid} />
      </form>,
    )
    const form = q<HTMLFormElement>(c, 'form')
    form.addEventListener('submit', onSubmit)
    expect(form.checkValidity()).toBe(false)
    expect(native(c).matches(':invalid')).toBe(true)
    expect(hour(c).getAttribute('aria-required')).toBe('true')
    form.requestSubmit()
    await expect.poll(() => document.activeElement).toBe(hour(c))
    expect(onSubmit).not.toHaveBeenCalled()
    expect(onInvalid).toHaveBeenCalled()
    await userEvent.keyboard('0930')
    await userEvent.click(radios(c)[1]!)
    expect(form.checkValidity()).toBe(true)
    expect(new FormData(form).get('alarm')).toBe('21:30')
    // Los campos visibles no se envían: solo el valor.
    expect([...new FormData(form).keys()]).toEqual(['alarm'])
    form.requestSubmit()
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  test('form.reset() vuelve a defaultValue; deshabilitado no se envía ni se valida', async () => {
    const c = await render(
      <form>
        <Alarm hourCycle={24} name="start" defaultValue="08:00" />
        <TimeInput aria-label="Off" name="off" defaultValue="10:00" disabled required />
      </form>,
    )
    const form = q<HTMLFormElement>(c, 'form')
    const first = c.querySelector('.mk-time-input')!
    await userEvent.click(hour(first))
    await userEvent.keyboard('{ArrowUp}')
    expect(new FormData(form).get('start')).toBe('09:00')
    form.reset()
    await expect.poll(() => hour(first).value).toBe('08')
    expect(new FormData(form).get('start')).toBe('08:00')
    expect(new FormData(form).has('off')).toBe(false)
    expect(form.checkValidity()).toBe(true)
    const off = c.querySelectorAll('.mk-time-input')[1]!
    expect(hour(off).disabled && minute(off).disabled).toBe(true)
  })

  test('form: fuera del <form> se asocia por id', async () => {
    const c = await render(
      <>
        <form id="f" />
        <TimeInput aria-label="T" name="t" form="f" defaultValue="12:00" />
      </>,
    )
    expect(new FormData(q<HTMLFormElement>(c, 'form')).get('t')).toBe('12:00')
  })
})

describe('medidas y colores (kit)', () => {
  test('caja de 96 × 72 con radio 8 en Surface Container Highest; separador de 24; etiqueta 7 debajo; período 52 × 80 a 12', async () => {
    const c = await render(<Alarm hourCycle={12} defaultValue="10:30" />)
    const box = rect(hour(c))
    expect(box.width).toBeCloseTo(96, 1)
    expect(box.height).toBeCloseTo(72, 1)
    expect(style(hour(c)).borderTopLeftRadius).toBe('8px')
    expect(style(hour(c)).backgroundColor).toBe(roleColor('surface-container-highest'))
    expect(style(hour(c)).color).toBe(roleColor('on-surface'))
    expect(style(hour(c)).fontSize).toBe('45px')
    const sep = rect(q(c, '.mk-time-input-separator'))
    expect(sep.width).toBeCloseTo(24, 1)
    expect(rect(minute(c)).left - box.right).toBeCloseTo(24, 1)
    const label = q(c, '.mk-time-input-field-label')
    expect(rect(label).top - box.bottom).toBeCloseTo(7, 1)
    expect(style(label).color).toBe(roleColor('on-surface-variant'))
    expect(style(label).fontSize).toBe('12px')
    const period = rect(q(c, '.mk-time-input-period'))
    expect(period.width).toBeCloseTo(52, 1)
    expect(period.height).toBeCloseTo(80, 1)
    expect(period.left - rect(minute(c)).right).toBeCloseTo(12, 1)
    // 96 + 24 + 96 + 12 + 52 = 280 (el kit: 328 menos 24 de cada lado).
    expect(rect(q(c, '.mk-time-input-row')).width).toBeCloseTo(280, 1)
    const [am, pm] = radios(c)
    expect(style(am!).backgroundColor).toBe(roleColor('tertiary-container'))
    expect(style(am!).color).toBe(roleColor('on-tertiary-container'))
    expect(style(pm!).color).toBe(roleColor('on-surface-variant'))
    expect(style(q(c, '.mk-time-input-period')).borderTopColor).toBe(roleColor('outline'))
    expect(rect(am!).height).toBeCloseTo(39, 0)
  })

  test('con foco: Primary Container, borde de 2 Primary y número On Primary Container', async () => {
    const c = await render(<Alarm hourCycle={24} defaultValue="10:30" />)
    await userEvent.click(minute(c))
    const s = style(minute(c))
    expect(s.backgroundColor).toBe(roleColor('primary-container'))
    expect(s.color).toBe(roleColor('on-primary-container'))
    expect(s.outlineColor).toBe(roleColor('primary'))
    expect(s.outlineWidth).toBe('2px')
    expect(style(hour(c)).outlineWidth).toBe('0px')
    // La selección del número, en Primary al 40 % (Compose), no en el azul del sistema; el texto no cambia.
    const sel = getComputedStyle(minute(c), '::selection')
    const probe = document.createElement('div')
    probe.style.backgroundColor = 'color-mix(in srgb, var(--md-sys-color-primary) 40%, transparent)'
    minute(c).parentElement!.append(probe)
    expect(sel.backgroundColor).toBe(getComputedStyle(probe).backgroundColor)
    probe.remove()
  })

  test('error: aria-invalid en los dos campos, borde y ayuda en Error', async () => {
    const c = await render(<Alarm hourCycle={24} error />)
    expect(hour(c).getAttribute('aria-invalid')).toBe('true')
    expect(minute(c).getAttribute('aria-invalid')).toBe('true')
    expect(style(hour(c)).outlineColor).toBe(roleColor('error'))
    expect(style(hour(c)).outlineWidth).toBe('2px')
    expect(style(q(c, '.mk-time-input-supporting')).color).toBe(roleColor('error'))
  })

  test('deshabilitado: campos y período deshabilitados, contenido atenuado', async () => {
    const c = await render(<Alarm hourCycle={12} disabled defaultValue="10:30" />)
    expect(hour(c).disabled).toBe(true)
    expect(radios(c).every((r) => r.disabled)).toBe(true)
    expect(style(hour(c)).color).not.toBe(roleColor('on-surface'))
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
  test('sin hourCycle ni locale sale en 24 horas y, al hidratar, toma el reloj del navegador sin errores', async () => {
    const errors = vi.spyOn(console, 'error')
    const ui = (
      <form>
        <Alarm name="t" defaultValue="19:05" locale={undefined} />
        <Alarm name="u" defaultValue="19:05" hourCycle={12} locale="en-US" />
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
      const [auto, fixed] = [...host.querySelectorAll<HTMLElement>('.mk-time-input')]
      expect(auto!.dataset['hourCycle']).toBe('24')
      expect(hour(auto!).value).toBe('19')
      expect(hour(auto!).getAttribute('aria-describedby')).toBeTruthy()
      expect(auto!.getAttribute('aria-labelledby')).toBeTruthy()
      // Con hourCycle y locale, el servidor ya tiene el reloj de 12 horas y los nombres.
      expect(hour(fixed!).value).toBe('07')
      expect(checked(fixed!)).toBe('PM')
      expect(new FormData(q<HTMLFormElement>(host, 'form')).get('t')).toBe('19:05')
      const { root, recoverable } = await hydrate(host, ui)
      await frame()
      expect(recoverable).toEqual([])
      expect(errors).not.toHaveBeenCalled()
      const browserCycle = String(localeHourCycle(clientLocale()))
      await expect.poll(() => host.querySelector<HTMLElement>('.mk-time-input')!.dataset['hourCycle']).toBe(browserCycle)
      expect(new FormData(q<HTMLFormElement>(host, 'form')).get('t')).toBe('19:05')
      root.unmount()
    } finally {
      host.remove()
      errors.mockRestore()
    }
  })
})

describe('TimePickerDialog', () => {
  const BASE = { width: 414, height: 896 }
  afterEach(async () => {
    if (window.innerWidth !== BASE.width) {
      await page.viewport(BASE.width, BASE.height)
      await expect.poll(() => window.innerWidth).toBe(BASE.width)
    }
  })

  function Picker({ cycle }: { cycle: 12 | 24 }) {
    const [draft, setDraft] = useState('08:15')
    return (
      <TimePickerDialog open onClose={() => {}}>
        <DialogHeadline>Enter time</DialogHeadline>
        <DialogContent>
          <TimeInput hourCycle={cycle} value={draft} onValueChange={setDraft} />
        </DialogContent>
        <DialogActions>
          <Button variant="text">Cancel</Button>
          <Button variant="text">OK</Button>
        </DialogActions>
      </TimePickerDialog>
    )
  }

  for (const [cycle, width] of [
    [24, 264],
    [12, 328],
  ] as const) {
    test(`${cycle} horas: ${width} × 243, título Label Medium que nombra el diálogo y foco inicial en la hora`, async () => {
      await render(<Picker cycle={cycle} />)
      const dialog = q<HTMLDialogElement>(document, '.mk-time-picker-dialog')
      await expect.poll(() => dialog.open).toBe(true)
      await expect.poll(() => document.activeElement).toBe(hour())
      const r = rect(dialog)
      expect(r.width).toBeCloseTo(width, 1)
      expect(r.height).toBeCloseTo(243, 0)
      const headline = q(dialog, '.mk-dialog-headline')
      expect(dialog.getAttribute('aria-labelledby')).toBe(headline.id)
      expect(style(headline).fontSize).toBe('12px')
      expect(style(headline).color).toBe(roleColor('on-surface-variant'))
      expect(rect(hour()).top - rect(headline).bottom).toBeCloseTo(20, 1)
      expect(rect(hour()).left - r.left).toBeCloseTo(24, 1)
    })
  }

  test('a 320 px de ventana el de 12 horas entra sin desplazamiento lateral (los campos se achican)', async () => {
    await page.viewport(320, 640)
    await expect.poll(() => window.innerWidth).toBe(320)
    await render(<Picker cycle={12} />)
    const dialog = q<HTMLDialogElement>(document, '.mk-time-picker-dialog')
    await expect.poll(() => dialog.open).toBe(true)
    expect(rect(dialog).width).toBeLessThanOrEqual(272.5)
    const content = q(dialog, '.mk-dialog-content')
    expect(content.scrollWidth).toBeLessThanOrEqual(content.clientWidth)
    expect(rect(q(dialog, '.mk-time-input-period')).right).toBeLessThanOrEqual(rect(content).right - 23.5)
  })
})
