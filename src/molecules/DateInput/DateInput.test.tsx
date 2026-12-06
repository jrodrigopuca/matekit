import { useState } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { DateInput, DateInputLabel, DateInputSupporting, type DateInputProps } from './DateInput.tsx'
import { DatePicker } from '../../organisms/DatePicker/DatePicker.tsx'
import { DatePickerDialog, DatePickerHeader } from '../../organisms/DatePickerDialog/DatePickerDialog.tsx'
import { DatePickerHeadline } from '../../organisms/DatePickerDialog/DatePickerHeadline.tsx'
import { DialogActions, DialogContent } from '../../organisms/Dialog/DialogSlots.tsx'
import { DialogHeadline } from '../../organisms/Dialog/Dialog.tsx'
import { Button } from '../Button/Button.tsx'
import { IconButton } from '../IconButton/IconButton.tsx'
import { EditIcon, TodayIcon } from '../../icons/index.ts'
import { render, roleColor, style } from '../../test/render.tsx'
import { hydrate } from '../../test/hydrate.tsx'

const q = <T extends Element = HTMLElement>(c: ParentNode, sel: string) => c.querySelector(sel) as T
const field = (c: ParentNode = document) => q<HTMLInputElement>(c, '.mk-date-input-input')
const native = (c: ParentNode = document) => q<HTMLInputElement>(c, '.mk-date-input-native')
const supporting = (c: ParentNode = document) => c.querySelector('.mk-text-field-supporting')?.textContent ?? null
const rect = (el: Element) => el.getBoundingClientRect()
const frame = () => new Promise((r) => requestAnimationFrame(() => r(null)))

// El idioma y hoy fijos: es-AR escribe día/mes/año.
function Field(props: Partial<DateInputProps>) {
  return <DateInput locale="es-AR" today="2026-12-02" {...props} />
}

function spy() {
  return vi.fn<(value: string, event: { type: string }) => void>()
}

// Escribe en el campo desde vacío.
async function type(text: string, c: ParentNode = document) {
  await userEvent.clear(field(c))
  await userEvent.type(field(c), text)
}

describe('estructura y lector de pantalla', () => {
  test('TextField delineado de 280 × 56, etiqueta "Date" por defecto, el formato como pista y como descripción', async () => {
    const c = await render(<Field />)
    const root = q(c, '.mk-date-input')
    expect(root.classList.contains('mk-text-field')).toBe(true)
    expect(root.dataset['variant']).toBe('outlined')
    expect(rect(root).width).toBeCloseTo(280, 1)
    expect(rect(q(c, '.mk-text-field-container')).height).toBeCloseTo(56, 1)
    const input = field(c)
    expect(input.labels?.[0]?.textContent).toBe('Date')
    expect(input.placeholder).toBe('dd/mm/yyyy')
    const hint = document.getElementById(input.getAttribute('aria-describedby')!.split(' ')[0]!)
    expect(hint?.textContent).toBe('dd/mm/yyyy')
    expect(input.inputMode).toBe('numeric')
    expect(input.autocomplete).toBe('off')
  })

  test('DateInputLabel y DateInputSupporting: la etiqueta y la descripción propias', async () => {
    const c = await render(
      <Field>
        <DateInputLabel>Start date</DateInputLabel>
        <DateInputSupporting>Within the next year</DateInputSupporting>
      </Field>,
    )
    const input = field(c)
    expect(input.labels?.[0]?.textContent).toBe('Start date')
    expect(c.querySelectorAll('.mk-text-field-label')).toHaveLength(1)
    const ids = input.getAttribute('aria-describedby')!.split(' ')
    expect(ids.map((id) => document.getElementById(id)?.textContent)).toEqual(['dd/mm/yyyy', 'Within the next year'])
  })

  test('el formato sigue al idioma: mm/dd/yyyy en en-US, con el valor escrito en ese orden', async () => {
    const c = await render(<DateInput locale="en-US" defaultValue="2026-12-02" />)
    expect(field(c).placeholder).toBe('mm/dd/yyyy')
    expect(field(c).value).toBe('12/02/2026')
    const d = await render(<DateInput locale="de-DE" defaultValue="2026-12-02" />)
    expect(field(d).value).toBe('02.12.2026')
  })
})

describe('escritura flexible', () => {
  test('el valor cambia en cuanto el texto es una fecha completa; separadores - / . y espacios valen igual', async () => {
    for (const text of ['2/12/2026', '2-12-2026', '2.12.2026', '2 12 2026', '02122026']) {
      const onValueChange = spy()
      const c = await render(<Field onValueChange={onValueChange} />)
      await type(text, c)
      expect(onValueChange.mock.calls.at(-1)?.[0], text).toBe('2026-12-02')
      expect(onValueChange.mock.calls.at(-1)?.[1].type).toBe('change')
      // Mientras se escribe, el texto queda como se escribió (sin separadores insertados).
      expect(field(c).value).toBe(text)
      expect(supporting(c)).toBeNull()
    }
  })

  test('al salir, el texto se reescribe completo en el formato del idioma', async () => {
    const c = await render(
      <>
        <Field />
        <button type="button">after</button>
      </>,
    )
    await type('2.12.2026', c)
    await userEvent.click(q(c, 'button'))
    expect(field(c).value).toBe('02/12/2026')
  })

  test('año de dos dígitos: no cambia el valor mientras se escribe; al salir, 26 → 2026 y 85 → 1985', async () => {
    const onValueChange = spy()
    const c = await render(
      <>
        <Field onValueChange={onValueChange} />
        <button type="button">after</button>
      </>,
    )
    await type('2/12/26', c)
    expect(onValueChange).not.toHaveBeenCalled()
    await userEvent.click(q(c, 'button'))
    expect(onValueChange).toHaveBeenLastCalledWith('2026-12-02', expect.objectContaining({ type: 'blur' }))
    expect(field(c).value).toBe('02/12/2026')
    await type('15/8/85', c)
    await userEvent.keyboard('{Enter}')
    expect(onValueChange).toHaveBeenLastCalledWith('1985-08-15', expect.objectContaining({ type: 'keydown' }))
    expect(field(c).value).toBe('15/08/1985')
  })

  test('con max hoy, el año de dos dígitos elige el siglo pasado (fecha de nacimiento)', async () => {
    const onValueChange = spy()
    await render(<Field max="2026-12-02" onValueChange={onValueChange} />)
    await type('1/5/30')
    await userEvent.keyboard('{Enter}')
    expect(onValueChange).toHaveBeenLastCalledWith('1930-05-01', expect.anything())
  })

  // `fill` pone el texto entero de una vez, como pegar o el autocompletado del navegador.
  test('pegar (o autocompletar) una fecha ISO funciona en cualquier idioma', async () => {
    const onValueChange = spy()
    await render(<DateInput locale="en-US" onValueChange={onValueChange} />)
    await userEvent.fill(field(), '2026-12-02')
    expect(onValueChange).toHaveBeenLastCalledWith('2026-12-02', expect.objectContaining({ type: 'change' }))
  })

  test('borrar una fecha vuelve el valor a ""', async () => {
    const onValueChange = spy()
    await render(<Field defaultValue="2026-12-02" onValueChange={onValueChange} />)
    await userEvent.click(field())
    await userEvent.keyboard('{Backspace}')
    expect(onValueChange).toHaveBeenLastCalledWith('', expect.anything())
  })
})

describe('validación', () => {
  test('una fecha que no existe: error con el formato, aria-invalid y validez del formulario', async () => {
    const c = await render(<Field />)
    await type('30/02/2026', c)
    expect(supporting(c)).toBe('Enter a valid date (dd/mm/yyyy)')
    expect(field(c).getAttribute('aria-invalid')).toBe('true')
    expect(native(c).validationMessage).toBe('Enter a valid date (dd/mm/yyyy)')
    expect(style(q(c, '.mk-text-field-supporting')).color).toBe(roleColor('error'))
  })

  test('un texto incompleto no es error mientras se escribe; al salir, sí', async () => {
    const c = await render(
      <>
        <Field />
        <button type="button">after</button>
      </>,
    )
    await type('2/12', c)
    expect(supporting(c)).toBeNull()
    await userEvent.click(q(c, 'button'))
    expect(supporting(c)).toBe('Enter a valid date (dd/mm/yyyy)')
    await userEvent.type(field(c), '/2026')
    expect(supporting(c)).toBeNull()
  })

  test('fuera de min/max y no elegible: el mensaje en DateInputSupporting; el valor igual cambia, como el nativo', async () => {
    const onValueChange = spy()
    const c = await render(
      <Field min="2026-12-01" max="2026-12-31" isDateDisabled={(d) => d === '2026-12-25'} onValueChange={onValueChange}>
        <DateInputSupporting>December only</DateInputSupporting>
      </Field>,
    )
    expect(supporting(c)).toBe('December only')
    await type('5/1/2027', c)
    expect(supporting(c)).toBe('Enter a date from 01/12/2026 to 31/12/2026')
    expect(onValueChange).toHaveBeenLastCalledWith('2027-01-05', expect.anything())
    expect(native(c).validity.customError).toBe(true)
    await type('25/12/2026', c)
    expect(supporting(c)).toBe('25/12/2026 is not available')
    await type('24/12/2026', c)
    expect(supporting(c)).toBe('December only')
    expect(native(c).validity.valid).toBe(true)
  })

  test('el error de la app gana: su texto queda en DateInputSupporting', async () => {
    const c = await render(
      <Field error>
        <DateInputSupporting>Already booked</DateInputSupporting>
      </Field>,
    )
    await type('30/02/2026', c)
    expect(supporting(c)).toBe('Already booked')
    expect(field(c).getAttribute('aria-invalid')).toBe('true')
  })

  test('textos de error propios (strings) por props', async () => {
    const c = await render(<Field yearPlaceholder="aaaa" formatInvalidDate={(f) => `Fecha inválida (${f})`} />)
    await type('99/99/2026', c)
    expect(supporting(c)).toBe('Fecha inválida (dd/mm/aaaa)')
  })
})

describe('formulario', () => {
  test('name envía "YYYY-MM-DD"; required frena el envío y el foco pasa al campo; reset vuelve a defaultValue', async () => {
    const onSubmit = vi.fn((e: { preventDefault: () => void }) => e.preventDefault())
    const c = await render(
      <form onSubmit={onSubmit}>
        <Field name="start" required defaultValue="" />
        <button type="submit">Send</button>
        <button type="reset">Reset</button>
      </form>,
    )
    await userEvent.click(q(c, 'button[type="submit"]'))
    expect(onSubmit).not.toHaveBeenCalled()
    await expect.poll(() => document.activeElement).toBe(field(c))
    await type('2/12/2026', c)
    expect(new FormData(q<HTMLFormElement>(c, 'form')).get('start')).toBe('2026-12-02')
    await userEvent.click(q(c, 'button[type="reset"]'))
    await expect.poll(() => field(c).value).toBe('')
    expect(native(c).value).toBe('')
  })

  test('una fecha inválida frena el envío (validez propia del input oculto)', async () => {
    const onSubmit = vi.fn((e: { preventDefault: () => void }) => e.preventDefault())
    const c = await render(
      <form onSubmit={onSubmit}>
        <Field name="start" max="2026-12-31" />
        <button type="submit">Send</button>
      </form>,
    )
    await type('5/1/2027', c)
    await userEvent.click(q(c, 'button[type="submit"]'))
    expect(onSubmit).not.toHaveBeenCalled()
  })

  test('controlado: un valor de afuera reescribe el texto; uno inválido avisa MK_DATE_VALUE_INVALID', async () => {
    function Controlled() {
      const [value, setValue] = useState('2026-12-02')
      return (
        <>
          <Field value={value} onValueChange={setValue} />
          <button type="button" id="set" onClick={() => setValue('2027-03-10')}>
            set
          </button>
        </>
      )
    }
    const c = await render(<Controlled />)
    expect(field(c).value).toBe('02/12/2026')
    // El click() del DOM y no userEvent: en el Firefox de Linux del CI, el clic de Playwright sobre este botón no
    // llegaba a la página (docs/motores.md, "Clic de Playwright que no llega"); acá se prueba el valor, no el puntero.
    q<HTMLButtonElement>(c, '#set').click()
    await expect.poll(() => field(c).value).toBe('10/03/2027')
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      await render(<Field value="12/02/2026" />)
      const codes = warn.mock.calls.map((call) => (call[1] as { code?: string } | undefined)?.code)
      expect(codes).toContain('MK_DATE_VALUE_INVALID')
    } finally {
      warn.mockRestore()
    }
  })

  test('deshabilitado: no se envía ni se valida', async () => {
    const c = await render(
      <form>
        <Field name="start" defaultValue="2026-12-02" disabled />
      </form>,
    )
    expect(field(c).disabled).toBe(true)
    expect(new FormData(q<HTMLFormElement>(c, 'form')).get('start')).toBeNull()
  })
})

// ADR-0054: el error del navegador se muestra en el campo y no en la burbuja. El mensaje propio del DateInput
// (fecha inválida, fuera de rango o no elegible) sigue mandando; el validationMessage cubre lo demás (required).
describe('error del navegador en el campo (ADR-0054)', () => {
  const inError = (c: ParentNode) => q(c, '.mk-date-input').hasAttribute('data-error')

  test('required vacío al enviar: sin burbuja, en error con aria-invalid, el mensaje debajo y el foco en el campo', async () => {
    const onInvalid = vi.fn()
    const c = await render(
      <form onSubmit={(e) => e.preventDefault()}>
        <Field name="start" required onInvalid={onInvalid} />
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
    expect(field(c).getAttribute('aria-invalid')).toBe('true')
    expect(native(c).validationMessage).not.toBe('')
    expect(supporting(c)).toBe(native(c).validationMessage)
    expect(field(c).getAttribute('aria-describedby')).toContain(q(c, '.mk-text-field-supporting').id)
    expect(document.activeElement).toBe(field(c))
    // Una fecha válida quita el error.
    await type('2/12/2026', c)
    await expect.poll(() => inError(c)).toBe(false)
    expect(supporting(c)).toBeNull()
  })

  test('con DateInputSupporting el mensaje la reemplaza; una fecha inválida muestra el propio; reset limpia', async () => {
    const c = await render(
      <form onSubmit={(e) => e.preventDefault()}>
        <Field name="start" required max="2026-12-31">
          <DateInputLabel>Start</DateInputLabel>
          <DateInputSupporting>This year</DateInputSupporting>
        </Field>
        <button type="button">after</button>
      </form>,
    )
    const form = q<HTMLFormElement>(c, 'form')
    form.requestSubmit()
    await expect.poll(() => supporting(c)).toBe(native(c).validationMessage)
    const missing = native(c).validationMessage
    // Fuera de rango: manda el mensaje propio.
    await type('5/1/2027', c)
    await userEvent.click(q(c, 'button'))
    await expect.poll(() => supporting(c)).toBe('Enter a date from 01/01/1900 to 31/12/2026')
    // Vacío otra vez: vuelve el del navegador (todavía inválido, el mensaje se actualiza).
    await userEvent.clear(field(c))
    await expect.poll(() => supporting(c)).toBe(missing)
    expect(inError(c)).toBe(true)
    form.reset()
    await expect.poll(() => inError(c)).toBe(false)
    expect(supporting(c)).toBe('This year')
  })

  test('el error de la app gana, con su texto de ayuda', async () => {
    const c = await render(
      <form onSubmit={(e) => e.preventDefault()}>
        <Field name="start" required error>
          <DateInputSupporting>Pick a start date</DateInputSupporting>
        </Field>
      </form>,
    )
    q<HTMLFormElement>(c, 'form').requestSubmit()
    await expect.poll(() => document.activeElement).toBe(field(c))
    expect(supporting(c)).toBe('Pick a start date')
    expect(inError(c)).toBe(true)
  })
})

describe('HTML del servidor, idioma y dirección', () => {
  test('con locale, el servidor ya escribe el formato; sin él, año-mes-día y el del navegador al hidratar, sin errores', async () => {
    const errors = vi.spyOn(console, 'error')
    const ui = (
      <form>
        <DateInput name="a" locale="es-AR" defaultValue="2026-12-02" />
        <DateInput name="b" defaultValue="2026-12-02" />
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
      const [a, b] = [...host.querySelectorAll<HTMLInputElement>('.mk-date-input-input')]
      expect(a!.value).toBe('02/12/2026')
      expect(b!.value).toBe('2026-12-02')
      expect(new FormData(q<HTMLFormElement>(host, 'form')).get('b')).toBe('2026-12-02')
      const { root, recoverable } = await hydrate(host, ui)
      await frame()
      expect(recoverable).toEqual([])
      expect(errors).not.toHaveBeenCalled()
      // El del navegador (en-US en Chrome y Firefox de las pruebas, en-GB en WebKit): ya no es ISO.
      await expect.poll(() => host.querySelectorAll<HTMLInputElement>('.mk-date-input-input')[1]!.value).not.toBe('2026-12-02')
      root.unmount()
    } finally {
      host.remove()
      errors.mockRestore()
    }
  })

  test('en RTL la etiqueta va a la derecha y los dígitos se leen igual', async () => {
    const c = await render(
      <div dir="rtl">
        <DateInput locale="ar-EG" defaultValue="2026-12-02" />
      </div>,
    )
    expect(field(c).value).toBe('02/12/2026')
    const label = q(c, '.mk-text-field-label')
    expect(rect(label).right).toBeGreaterThan(rect(q(c, '.mk-date-input')).right - 40)
  })
})

describe('en el DatePickerDialog, con los dos modos', () => {
  function BothModes() {
    const [open, setOpen] = useState(true)
    const [draft, setDraft] = useState('2026-12-15')
    const [mode, setMode] = useState<'calendar' | 'input'>('calendar')
    return (
      <DatePickerDialog open={open} onClose={() => setOpen(false)}>
        <DatePickerHeader>
          <DialogHeadline>Select date</DialogHeadline>
          <DatePickerHeadline value={draft} locale="en-US" placeholder={mode === 'input' ? 'Enter date' : 'Selected date'} />
          <IconButton
            id="mode"
            width={mode === 'input' ? 'wide' : 'default'}
            label={mode === 'calendar' ? 'Switch to text input' : 'Switch to calendar'}
            onClick={() => setMode(mode === 'calendar' ? 'input' : 'calendar')}
          >
            {mode === 'calendar' ? <EditIcon /> : <TodayIcon />}
          </IconButton>
        </DatePickerHeader>
        <DialogContent>
          {mode === 'calendar' ? (
            <DatePicker value={draft} onValueChange={setDraft} locale="en-US" today="2026-12-02" />
          ) : (
            <DateInput value={draft} onValueChange={setDraft} locale="en-US" today="2026-12-02" />
          )}
        </DialogContent>
        <DialogActions>
          <Button variant="text">Cancel</Button>
          <Button variant="text">OK</Button>
        </DialogActions>
      </DatePickerDialog>
    )
  }

  test('el modo de texto: 328 de ancho, encabezado de 120 (el kit dice 128, ver el CSS), campo de 280 con 18 arriba y 24 a los lados; el borrador es el mismo', async () => {
    await render(<BothModes />)
    const dialog = q<HTMLDialogElement>(document, '.mk-date-picker-dialog')
    await expect.poll(() => dialog.open).toBe(true)
    q<HTMLButtonElement>(document, '#mode').click()
    await expect.poll(() => document.querySelector('.mk-date-input')).not.toBeNull()
    expect(rect(dialog).width).toBeCloseTo(328, 1)
    const header = q(dialog, '.mk-date-picker-header-block')
    expect(rect(header).height).toBeCloseTo(120, 1)
    const box = q(dialog, '.mk-date-input')
    expect(rect(box).width).toBeCloseTo(280, 1)
    expect(rect(box).left - rect(dialog).left).toBeCloseTo(24, 1)
    expect(rect(box).top - rect(header).bottom).toBeCloseTo(18, 1)
    expect(field(dialog).value).toBe('12/15/2026')
    expect(rect(q(dialog, '#mode')).width).toBeCloseTo(52, 1)
    // Lo escrito cambia el borrador, que el calendario muestra al volver.
    await userEvent.clear(field(dialog))
    await userEvent.type(field(dialog), '12/24/2026')
    expect(q(dialog, '.mk-date-picker-headline').textContent).toBe('Thu, Dec 24')
    q<HTMLButtonElement>(document, '#mode').click()
    await expect.poll(() => dialog.querySelector('[aria-selected="true"] .mk-date-picker-day')?.getAttribute('data-date')).toBe('2026-12-24')
    expect(rect(dialog).width).toBeCloseTo(360, 1)
    expect(rect(q(dialog, '.mk-date-picker-header-block')).height).toBeCloseTo(120, 1)
  })
})
