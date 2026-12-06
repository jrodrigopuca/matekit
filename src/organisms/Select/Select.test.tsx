import { useState, type ReactNode } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, test, vi } from 'vitest'
import { commands, page, userEvent } from 'vitest/browser'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectLabel,
  SelectOption,
  SelectSupporting,
  type SelectProps,
} from './Select.tsx'
import { SelectLeading } from './SelectSlots.tsx'
import { TextField, TextFieldInput, TextFieldLabel } from '../../molecules/TextField/TextField.tsx'
import { InfoIcon } from '../../icons/icons.tsx'
import { render, roleColor, style, withMotion } from '../../test/render.tsx'
import { hydrate } from '../../test/hydrate.tsx'

const q = <T extends Element = HTMLElement>(c: ParentNode, sel: string) => c.querySelector(sel) as T
const combobox = (c: ParentNode = document) => q(c, '[role="combobox"]')
const listbox = (c: ParentNode = document) => q(c, '[role="listbox"]')
const field = (c: ParentNode = document) => q(c, '.mk-select')
const box = (c: ParentNode = document) => q(c, '.mk-select .mk-text-field-container')
const native = (c: ParentNode = document) => q<HTMLSelectElement>(c, '.mk-select-native')
const option = (value: string, c: ParentNode = document) => q(c, `[role="option"][data-value="${value}"]`)
const activeValue = () => {
  const id = combobox().getAttribute('aria-activedescendant')
  return id ? document.getElementById(id)?.dataset['value'] : undefined
}
const isOpen = () => listbox().matches(':popover-open')
const frame = () => new Promise((r) => requestAnimationFrame(() => r(null)))

const FRUITS = [
  { value: 'apple', label: 'Apple' },
  { value: 'apricot', label: 'Apricot' },
  { value: 'banana', label: 'Banana' },
  { value: 'blueberry', label: 'Blueberry', disabled: true },
  { value: 'cherry', label: 'Cherry' },
]

function Fruits({
  label = 'Fruit',
  supporting = 'Pick one',
  leading,
  ...props
}: Partial<SelectProps> & { label?: string | null; supporting?: string | null; leading?: ReactNode }) {
  return (
    <Select {...props}>
      {label != null && <SelectLabel>{label}</SelectLabel>}
      {leading != null && <SelectLeading>{leading}</SelectLeading>}
      <SelectContent>
        {FRUITS.map((f) => (
          <SelectOption key={f.value} value={f.value} disabled={f.disabled}>
            {f.label}
          </SelectOption>
        ))}
      </SelectContent>
      {supporting != null && <SelectSupporting>{supporting}</SelectSupporting>}
    </Select>
  )
}

describe('estructura y accesibilidad', () => {
  test('combobox de solo lectura de APG: rol, popup, controls, nombre por la etiqueta y descripción', async () => {
    await render(<Fruits required error />)
    const cb = page.getByRole('combobox', { name: 'Fruit' })
    await expect.element(cb).toBeInTheDocument()
    const el = combobox()
    expect(el.tabIndex).toBe(0)
    expect(el.getAttribute('aria-haspopup')).toBe('listbox')
    expect(el.getAttribute('aria-expanded')).toBe('false')
    expect(el.getAttribute('aria-controls')).toBe(listbox().id)
    expect(el.hasAttribute('aria-activedescendant')).toBe(false)
    expect(el.getAttribute('aria-required')).toBe('true')
    expect(el.getAttribute('aria-invalid')).toBe('true')
    await expect.element(cb).toHaveAccessibleDescription('Pick one')
    // La lista se llama como el campo; las opciones son role="option", la deshabilitada lo anuncia.
    expect(listbox().getAttribute('aria-labelledby')).toBe(el.getAttribute('aria-labelledby'))
    expect([...listbox().querySelectorAll('[role="option"]')].map((o) => o.textContent)).toEqual(
      FRUITS.map((f) => f.label),
    )
    expect(option('blueberry').getAttribute('aria-disabled')).toBe('true')
    // El <select> del formulario está fuera del árbol de accesibilidad y del orden de Tab.
    expect(native().getAttribute('aria-hidden')).toBe('true')
    expect(native().tabIndex).toBe(-1)
  })

  test('aria-label propio sin etiqueta nombra el campo y la lista; el valor es el texto del campo', async () => {
    await render(
      <Select aria-label="Fruit" defaultValue="banana"><SelectContent>
        <SelectOption value="banana">Banana</SelectOption>
      </SelectContent></Select>,
    )
    await expect.element(page.getByRole('combobox', { name: 'Fruit' })).toHaveTextContent('Banana')
    expect(listbox().getAttribute('aria-label')).toBe('Fruit')
  })

  test('props nativas y ref al combobox; className y style a la caja; inputRef al <select>', async () => {
    let cbRef: HTMLDivElement | null = null
    let selRef: HTMLSelectElement | null = null
    await render(
      <Fruits
        id="mine"
        data-testid="x"
        className="extra"
        style={{ width: 320 }}
        ref={(el) => {
          cbRef = el
        }}
        inputRef={(el) => {
          selRef = el
        }}
      />,
    )
    expect(combobox().id).toBe('mine')
    expect(combobox().dataset['testid']).toBe('x')
    expect(cbRef).toBe(combobox())
    expect(selRef).toBe(native())
    expect(field().classList.contains('extra')).toBe(true)
    expect(field().getBoundingClientRect().width).toBeCloseTo(320, 1)
  })

  test('placeholder: sin etiqueta se ve vacío; con etiqueta, solo al flotar', async () => {
    const c = await render(
      <>
        <Select aria-label="Sin etiqueta" placeholder="Choose"><SelectContent>
          <SelectOption value="a">A</SelectOption>
        </SelectContent></Select>
        <Fruits placeholder="Choose" />
      </>,
    )
    const [bare, labelled] = [...c.querySelectorAll<HTMLElement>('.mk-select-placeholder')]
    expect(style(bare!).color).toBe(roleColor('on-surface-variant'))
    expect(style(labelled!).color).toBe('rgba(0, 0, 0, 0)')
    combobox(c.querySelectorAll('.mk-select')[1]!).focus()
    await expect.poll(() => style(labelled!).color).toBe(roleColor('on-surface-variant'))
  })
})

describe('teclado', () => {
  test('Flecha abajo abre en la elegida; las flechas recorren sin dar la vuelta y saltan las deshabilitadas', async () => {
    const onOpenChange = vi.fn()
    await render(<Fruits defaultValue="banana" onOpenChange={onOpenChange} />)
    await userEvent.tab()
    expect(document.activeElement).toBe(combobox())
    await userEvent.keyboard('{ArrowDown}')
    expect(isOpen()).toBe(true)
    expect(combobox().getAttribute('aria-expanded')).toBe('true')
    expect(onOpenChange).toHaveBeenLastCalledWith(true, 'trigger')
    expect(activeValue()).toBe('banana')
    expect(option('banana').getAttribute('aria-selected')).toBe('true')
    await userEvent.keyboard('{ArrowDown}')
    expect(activeValue()).toBe('cherry') // blueberry deshabilitada
    await userEvent.keyboard('{ArrowDown}')
    expect(activeValue()).toBe('cherry') // sin vuelta (APG)
    await userEvent.keyboard('{Home}')
    expect(activeValue()).toBe('apple')
    await userEvent.keyboard('{ArrowUp}')
    expect(activeValue()).toBe('apple')
    await userEvent.keyboard('{End}')
    expect(activeValue()).toBe('cherry')
    await userEvent.keyboard('{PageUp}')
    expect(activeValue()).toBe('apple')
    await userEvent.keyboard('{PageDown}')
    expect(activeValue()).toBe('cherry')
    // El foco nunca sale del combobox.
    expect(document.activeElement).toBe(combobox())
  })

  test('cerrada: Flecha arriba, Enter, Espacio y Alt+Flecha abajo abren; Inicio y Fin abren en los extremos', async () => {
    await render(<Fruits defaultValue="apricot" />)
    await userEvent.tab()
    for (const key of ['{ArrowUp}', '{Enter}', ' ', '{Alt>}{ArrowDown}{/Alt}']) {
      await userEvent.keyboard(key)
      expect(isOpen(), key).toBe(true)
      expect(activeValue()).toBe('apricot')
      await userEvent.keyboard('{Escape}')
      expect(isOpen()).toBe(false)
    }
    await userEvent.keyboard('{Home}')
    expect(activeValue()).toBe('apple')
    await userEvent.keyboard('{Escape}')
    await userEvent.keyboard('{End}')
    expect(activeValue()).toBe('cherry')
  })

  test('Enter elige y cierra con onValueChange(value, event) y onOpenChange(false, "select")', async () => {
    const onValueChange = vi.fn()
    const onOpenChange = vi.fn()
    await render(<Fruits onValueChange={onValueChange} onOpenChange={onOpenChange} />)
    await userEvent.tab()
    await userEvent.keyboard('{ArrowDown}')
    expect(activeValue()).toBe('apple') // sin valor, la primera
    await userEvent.keyboard('{ArrowDown}{Enter}')
    expect(onValueChange).toHaveBeenCalledTimes(1)
    const [value, event] = onValueChange.mock.calls[0]!
    expect(value).toBe('apricot')
    expect(event.type).toBe('keydown')
    expect(onOpenChange).toHaveBeenLastCalledWith(false, 'select')
    expect(isOpen()).toBe(false)
    expect(combobox().textContent).toBe('Apricot')
    expect(combobox().hasAttribute('aria-activedescendant')).toBe(false)
    expect(document.activeElement).toBe(combobox())
  })

  test('Espacio y Alt+Flecha arriba eligen; elegir el mismo valor no avisa', async () => {
    const onValueChange = vi.fn()
    await render(<Fruits defaultValue="apple" onValueChange={onValueChange} />)
    await userEvent.tab()
    await userEvent.keyboard('{ArrowDown}{ArrowDown} ')
    expect(onValueChange).toHaveBeenLastCalledWith('apricot', expect.anything())
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Alt>}{ArrowUp}{/Alt}')
    expect(onValueChange).toHaveBeenLastCalledWith('banana', expect.anything())
    expect(isOpen()).toBe(false)
    await userEvent.keyboard('{ArrowDown}{Enter}')
    expect(onValueChange).toHaveBeenCalledTimes(2)
  })

  test('Escape cierra sin cambiar el valor y no llega a un Dialog de afuera', async () => {
    const onValueChange = vi.fn()
    const onOpenChange = vi.fn()
    const outer = vi.fn()
    const c = await render(
      <div onKeyDown={(e) => outer(e.key)}>
        <Fruits defaultValue="apple" onValueChange={onValueChange} onOpenChange={onOpenChange} />
      </div>,
    )
    await userEvent.tab()
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Escape}')
    expect(onOpenChange).toHaveBeenLastCalledWith(false, 'escape')
    expect(onValueChange).not.toHaveBeenCalled()
    expect(combobox(c).textContent).toBe('Apple')
    expect(outer).not.toHaveBeenCalledWith('Escape')
    // Cerrada, Escape sigue su camino.
    await userEvent.keyboard('{Escape}')
    expect(outer).toHaveBeenCalledWith('Escape')
  })

  // WebKit en macOS no lleva el foco con Tab a un <input> después de un elemento con tabindex (ver
  // CLAUDE.md, "Motores"); en el CI (Linux) corre.
  test('Tab elige la activa, cierra con "tab" y sigue al próximo enfocable (APG)', async () => {
    const onValueChange = vi.fn()
    const onOpenChange = vi.fn()
    await render(
      <>
        <Fruits onValueChange={onValueChange} onOpenChange={onOpenChange} />
        <input aria-label="Next" />
      </>,
    )
    await userEvent.tab()
    await userEvent.keyboard('{ArrowDown}{End}')
    await userEvent.tab()
    expect(onValueChange).toHaveBeenLastCalledWith('cherry', expect.anything())
    expect(onOpenChange).toHaveBeenLastCalledWith(false, 'tab')
    expect(isOpen()).toBe(false)
    expect(document.activeElement).toBe(page.getByRole('textbox', { name: 'Next' }).element())
  })

  test('búsqueda por letra: cerrada abre en la que coincide; abierta, una letra repetida recorre y un texto busca', async () => {
    await render(<Fruits />)
    await userEvent.tab()
    await userEvent.keyboard('b')
    expect(isOpen()).toBe(true)
    expect(activeValue()).toBe('banana') // blueberry deshabilitada no cuenta
    await new Promise((r) => setTimeout(r, 600))
    await userEvent.keyboard('a')
    expect(activeValue()).toBe('apple')
    await userEvent.keyboard('a')
    expect(activeValue()).toBe('apricot')
    await new Promise((r) => setTimeout(r, 600))
    await userEvent.keyboard('che')
    expect(activeValue()).toBe('cherry')
    expect(isOpen()).toBe(true)
  })

  test('Espacio dentro de una búsqueda es parte del texto', async () => {
    await render(
      <Select><SelectLabel>City</SelectLabel><SelectContent>
        <SelectOption value="ny">New Jersey</SelectOption>
        <SelectOption value="nyc">New York</SelectOption>
      </SelectContent></Select>,
    )
    await userEvent.tab()
    await userEvent.keyboard('{ArrowDown}')
    await new Promise((r) => setTimeout(r, 600))
    await userEvent.keyboard('new y')
    expect(isOpen()).toBe(true)
    expect(activeValue()).toBe('nyc')
  })
})

describe('puntero', () => {
  test('clic en el campo abre, en una opción elige y cierra con el foco en el campo, en el campo abierto cierra', async () => {
    const onValueChange = vi.fn()
    const onOpenChange = vi.fn()
    await render(<Fruits onValueChange={onValueChange} onOpenChange={onOpenChange} />)
    await userEvent.click(combobox())
    expect(isOpen()).toBe(true)
    expect(document.activeElement).toBe(combobox())
    expect(onOpenChange).toHaveBeenLastCalledWith(true, 'trigger')
    await userEvent.click(option('banana'))
    expect(onValueChange).toHaveBeenLastCalledWith('banana', expect.objectContaining({ type: 'click' }))
    expect(onOpenChange).toHaveBeenLastCalledWith(false, 'select')
    expect(document.activeElement).toBe(combobox())
    await expect.poll(isOpen).toBe(false)
    // La flecha también abre; un clic en el campo abierto cierra.
    await userEvent.click(q(document, '.mk-select-arrow'))
    expect(isOpen()).toBe(true)
    await userEvent.click(combobox())
    expect(onOpenChange).toHaveBeenLastCalledWith(false, 'trigger')
  })

  test('una opción deshabilitada no se elige; un clic afuera cierra con "outside"', async () => {
    const onValueChange = vi.fn()
    const onOpenChange = vi.fn()
    await render(
      <>
        <button type="button">Outside</button>
        <Fruits onValueChange={onValueChange} onOpenChange={onOpenChange} />
      </>,
    )
    await userEvent.click(combobox())
    // aria-disabled hace que el clic de Playwright espere (CLAUDE.md, "Motores").
    await userEvent.click(option('blueberry'), { force: true })
    expect(onValueChange).not.toHaveBeenCalled()
    expect(isOpen()).toBe(true)
    await userEvent.click(page.getByRole('button', { name: 'Outside' }))
    expect(onOpenChange).toHaveBeenLastCalledWith(false, 'outside')
  })

  test('el puntero sobre una opción la vuelve la activa', async () => {
    await render(<Fruits defaultValue="apple" />)
    await userEvent.click(combobox())
    await userEvent.hover(option('cherry'))
    expect(activeValue()).toBe('cherry')
  })
})

describe('estado', () => {
  test('controlado: muestra value y no cambia hasta que el padre lo cambia', async () => {
    const onValueChange = vi.fn()
    const c = await render(<Fruits value="apple" onValueChange={onValueChange} />)
    await userEvent.click(combobox())
    await userEvent.click(option('cherry'))
    expect(onValueChange).toHaveBeenCalledWith('cherry', expect.anything())
    expect(combobox(c).textContent).toBe('Apple')
    expect(option('apple').hasAttribute('data-selected')).toBe(true)
  })

  test('controlado con estado del padre; open controlado se puede vetar', async () => {
    function Controlled() {
      const [value, setValue] = useState('')
      return (
        <>
          <Fruits value={value} onValueChange={setValue} />
          <output>{value}</output>
        </>
      )
    }
    const c = await render(<Controlled />)
    await userEvent.click(combobox())
    await userEvent.click(option('apricot'))
    expect(q(c, 'output').textContent).toBe('apricot')
    expect(combobox().textContent).toBe('Apricot')

    const onOpenChange = vi.fn()
    await render(<Fruits open={false} onOpenChange={onOpenChange} />)
    await userEvent.click(combobox())
    expect(onOpenChange).toHaveBeenCalledWith(true, 'trigger')
    expect(isOpen()).toBe(false)
    await render(<Fruits defaultOpen />)
    expect(isOpen()).toBe(true)
  })

  test('deshabilitado: no se enfoca ni se abre', async () => {
    const onOpenChange = vi.fn()
    await render(
      <>
        <Fruits disabled defaultValue="apple" onOpenChange={onOpenChange} />
      </>,
    )
    expect(combobox().hasAttribute('tabindex')).toBe(false)
    expect(combobox().getAttribute('aria-disabled')).toBe('true')
    await userEvent.click(field(), { force: true })
    expect(onOpenChange).not.toHaveBeenCalled()
    expect(isOpen()).toBe(false)
  })

  test('el texto del campo sigue al de la opción si cambia', async () => {
    function Renaming() {
      const [label, setLabel] = useState('Old')
      return (
        <>
          <Select defaultValue="a"><SelectLabel>X</SelectLabel><SelectContent>
            <SelectOption value="a">{label}</SelectOption>
          </SelectContent></Select>
          <button type="button" onClick={() => setLabel('New')}>
            Rename
          </button>
        </>
      )
    }
    await render(<Renaming />)
    expect(combobox().textContent).toBe('Old')
    await userEvent.click(page.getByRole('button', { name: 'Rename' }))
    await expect.poll(() => combobox().textContent).toBe('New')
  })

  test('textValue se muestra en el campo cuando el contenido no es solo texto', async () => {
    await render(
      <Select defaultValue="a"><SelectLabel>X</SelectLabel><SelectContent>
        <SelectOption value="a" textValue="Alpha">
          <b>Alpha</b> (first)
        </SelectOption>
      </SelectContent></Select>,
    )
    expect(combobox().textContent).toBe('Alpha')
  })

  test('grupos: role="group" nombrado por su SelectGroupLabel; el teclado y la búsqueda por letra saltean la etiqueta', async () => {
    const c = await render(
      <Select><SelectLabel>Food</SelectLabel><SelectContent>
        <SelectGroup>
          <SelectGroupLabel>Fruit</SelectGroupLabel>
          <SelectOption value="apple">Apple</SelectOption>
        </SelectGroup>
        <SelectGroup>
          <SelectGroupLabel>Vegetables</SelectGroupLabel>
          <SelectOption value="leek">Leek</SelectOption>
          <SelectOption value="vine">Vine</SelectOption>
        </SelectGroup>
        <SelectGroup className="sin-etiqueta">
          <SelectOption value="other">Other</SelectOption>
        </SelectGroup>
      </SelectContent></Select>,
    )
    await expect.element(page.getByRole('group', { name: 'Fruit', includeHidden: true })).toBeInTheDocument()
    await expect.element(page.getByRole('group', { name: 'Vegetables', includeHidden: true })).toBeInTheDocument()
    const label = q(c, '.mk-select-group-label')
    expect(label.className).toBe('mk-group-label mk-select-group-label')
    expect(label.closest('[role="group"]')?.getAttribute('aria-labelledby')).toBe(label.id)
    expect(label.hasAttribute('tabindex')).toBe(false)
    expect(label.hasAttribute('role')).toBe(false)
    // Sin etiqueta, sin nombre.
    expect(q(c, '.sin-etiqueta').hasAttribute('aria-labelledby')).toBe(false)
    // La etiqueta usa la base común: la misma caja que la del menú (32 de alto, Label Large).
    await userEvent.tab()
    await userEvent.keyboard('{ArrowDown}')
    expect(label.getBoundingClientRect().height).toBe(32)
    expect(activeValue()).toBe('apple')
    await userEvent.keyboard('{ArrowDown}')
    expect(activeValue()).toBe('leek')
    // "v": la etiqueta "Vegetables" no es una opción; va a "Vine".
    await userEvent.keyboard('v')
    expect(activeValue()).toBe('vine')
  })

  test('SelectGroupLabel fuera de un SelectGroup lanza MK_PART_OUTSIDE_PARENT; un aria-labelledby propio del grupo gana', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      await expect(
        render(<Select><SelectContent><SelectGroupLabel>Suelta</SelectGroupLabel></SelectContent></Select>),
      ).rejects.toMatchObject({ code: 'MK_PART_OUTSIDE_PARENT', details: { component: 'SelectGroupLabel', parent: 'SelectGroup' } })
    } finally {
      error.mockRestore()
    }
    const c = await render(
      <Select aria-label="X"><SelectContent>
        <SelectGroup aria-labelledby="mine"><SelectGroupLabel id="own">G</SelectGroupLabel><SelectOption value="a">A</SelectOption></SelectGroup>
      </SelectContent></Select>,
    )
    expect(q(c, '[role="group"]').getAttribute('aria-labelledby')).toBe('mine')
    expect(q(c, '.mk-select-group-label').id).toBe('own')
  })
})

describe('formulario', () => {
  test('envía el valor con name; required valida con el <select> nativo y el envío fallido enfoca el campo', async () => {
    const onSubmit = vi.fn((e: SubmitEvent) => e.preventDefault())
    const onInvalid = vi.fn()
    const c = await render(
      <form>
        <Fruits name="fruit" required onInvalid={onInvalid} />
        <input name="other" defaultValue="x" />
      </form>,
    )
    const form = q<HTMLFormElement>(c, 'form')
    form.addEventListener('submit', onSubmit)
    expect(form.checkValidity()).toBe(false)
    expect(native().matches(':invalid')).toBe(true)
    expect(field().matches(':has(:invalid)')).toBe(true)
    form.requestSubmit()
    await expect.poll(() => document.activeElement).toBe(combobox())
    expect(onSubmit).not.toHaveBeenCalled()
    expect(onInvalid).toHaveBeenCalled()

    await userEvent.keyboard('{ArrowDown}{End}{Enter}')
    expect(form.checkValidity()).toBe(true)
    expect(new FormData(form).get('fruit')).toBe('cherry')
    form.requestSubmit()
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  test('form.reset() vuelve a defaultValue; deshabilitado no se envía ni se valida', async () => {
    const c = await render(
      <form>
        <Fruits name="fruit" defaultValue="apple" />
        <Fruits name="off" defaultValue="banana" disabled required aria-label="Off" label={null} />
      </form>,
    )
    const form = q<HTMLFormElement>(c, 'form')
    const first = c.querySelector('.mk-select')!
    await userEvent.click(combobox(first))
    await userEvent.click(option('cherry', listbox(document)))
    expect(new FormData(form).get('fruit')).toBe('cherry')
    form.reset()
    await expect.poll(() => combobox(first).textContent).toBe('Apple')
    expect(new FormData(form).get('fruit')).toBe('apple')
    expect(new FormData(form).has('off')).toBe(false)
    expect(form.checkValidity()).toBe(true)
  })

  test('controlado: form.reset() deja el valor de la app en el campo y en el formulario', async () => {
    const c = await render(
      <form>
        <Fruits name="fruit" value="banana" />
      </form>,
    )
    const form = q<HTMLFormElement>(c, 'form')
    form.reset()
    await new Promise((r) => setTimeout(r, 20))
    expect(new FormData(form).get('fruit')).toBe('banana')
    expect(combobox().textContent).toBe('Banana')
  })

  test('form: fuera del <form> se asocia por id', async () => {
    const c = await render(
      <>
        <form id="f" />
        <Fruits name="fruit" form="f" defaultValue="apple" />
      </>,
    )
    expect(new FormData(q<HTMLFormElement>(c, 'form')).get('fruit')).toBe('apple')
  })
})

// ADR-0054: el error del navegador se muestra en el campo (colores, aria-invalid y el validationMessage del
// <select> oculto en la ayuda) y no en la burbuja; el foco al combobox; elegir un valor lo quita; reset limpia.
describe('error del navegador en el campo (ADR-0054)', () => {
  // `c` puede ser el contenedor de la prueba o el propio campo.
  const root = (c: ParentNode) => (c instanceof Element && c.matches('.mk-select') ? c : field(c))
  const inError = (c: ParentNode = document) => root(c).hasAttribute('data-error')
  const supportingText = (c: ParentNode = document) => root(c).querySelector('.mk-text-field-supporting')?.textContent ?? null

  test('required vacío al enviar: sin burbuja, en error, el mensaje en la ayuda y el foco en el combobox', async () => {
    const onInvalid = vi.fn()
    const c = await render(
      <form onSubmit={(e) => e.preventDefault()}>
        <Fruits name="fruit" required onInvalid={onInvalid} />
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
    expect(combobox(c).getAttribute('aria-invalid')).toBe('true')
    expect(native(c).validationMessage).not.toBe('')
    expect(supportingText(c)).toBe(native(c).validationMessage)
    expect(document.activeElement).toBe(combobox(c))
    // Elegir un valor quita el error y vuelve la ayuda.
    await userEvent.keyboard('{ArrowDown}{End}{Enter}')
    await expect.poll(() => inError(c)).toBe(false)
    expect(combobox(c).getAttribute('aria-invalid')).toBeNull()
    expect(supportingText(c)).toBe('Pick one')
  })

  test('sin SelectSupporting, una línea de ayuda que describe al campo; reset limpia', async () => {
    const c = await render(
      <form onSubmit={(e) => e.preventDefault()}>
        <Fruits name="fruit" required supporting={null} />
      </form>,
    )
    const form = q<HTMLFormElement>(c, 'form')
    expect(supportingText(c)).toBeNull()
    form.requestSubmit()
    await expect.poll(() => supportingText(c)).toBe(native(c).validationMessage)
    const line = field(c).querySelector('.mk-text-field-supporting')!
    expect(combobox(c).getAttribute('aria-describedby')).toBe(line.id)
    form.reset()
    await expect.poll(() => inError(c)).toBe(false)
    expect(supportingText(c)).toBeNull()
  })

  test('setCustomValidity muestra su texto; el error de la app gana con su ayuda', async () => {
    const c = await render(
      <form onSubmit={(e) => e.preventDefault()}>
        <Fruits name="a" defaultValue="apple" inputRef={(el) => el?.setCustomValidity('Apples are sold out')} />
        <Fruits name="b" required error supporting="Choose a fruit" label="Other" />
      </form>,
    )
    q<HTMLFormElement>(c, 'form').requestSubmit()
    const [first, second] = [...c.querySelectorAll('.mk-select')]
    await expect.poll(() => supportingText(first!)).toBe('Apples are sold out')
    expect(document.activeElement).toBe(combobox(first!))
    expect(supportingText(second!)).toBe('Choose a fruit')
    expect(inError(second!)).toBe(true)
  })
})

describe('medidas', () => {
  test('la caja mide como el TextField (filled y outlined, vacía y con valor) y la etiqueta flota igual', async () => {
    for (const variant of ['filled', 'outlined'] as const) {
      const c = await render(
        <div style={{ display: 'grid', gap: 8, justifyItems: 'start' }}>
          <TextField variant={variant}>
            <TextFieldLabel>Fruit</TextFieldLabel>
            <TextFieldInput defaultValue="Apple" />
          </TextField>
          <Fruits variant={variant} defaultValue="apple" supporting={null} />
        </div>,
      )
      const tf = q(c, '.mk-text-field:not(.mk-select)')
      const sel = field(c)
      expect(sel.getBoundingClientRect().height).toBeCloseTo(tf.getBoundingClientRect().height, 2)
      expect(sel.getBoundingClientRect().height).toBeCloseTo(56, 2)
      expect(sel.getBoundingClientRect().width).toBeCloseTo(280, 2)
      const rel = (root: Element, sel2: string) => {
        const r = root.getBoundingClientRect()
        const e = root.querySelector(sel2)!.getBoundingClientRect()
        return { x: e.left - r.left, y: e.top - r.top }
      }
      const tfLabel = rel(tf, '.mk-text-field-label')
      const selLabel = rel(sel, '.mk-text-field-label')
      expect(selLabel.x).toBeCloseTo(tfLabel.x, 2)
      expect(selLabel.y).toBeCloseTo(tfLabel.y, 2)
      // El texto del valor, donde el TextField pone el del input.
      expect(style(combobox(c)).paddingTop).toBe(style(q(c, '.mk-text-field-input')).paddingTop)
      expect(style(combobox(c)).fontSize).toBe(style(q(c, '.mk-text-field-input')).fontSize)
    }
  })

  test('flecha de 24 en el área final de 48; gira 180° abierta con el resorte espacial', async () => {
    await render(<Fruits />)
    const arrow = q(document, '.mk-select-arrow')
    const r = arrow.getBoundingClientRect()
    const f = field().getBoundingClientRect()
    // Como el icono final del TextField: área de 48 contra el borde, icono de 24 a 12 de él.
    expect(r.width).toBeCloseTo(48, 2)
    expect(f.right - r.right).toBeCloseTo(0, 2)
    const icon = q(arrow, '.mk-icon')
    expect(icon.getBoundingClientRect().width).toBeCloseTo(24, 2)
    expect(f.right - icon.getBoundingClientRect().right).toBeCloseTo(12, 2)
    expect(style(icon).rotate).toBe('none')
    await userEvent.click(combobox())
    expect(style(icon).rotate).toBe('180deg')
    const t = withMotion(() => ({ property: style(icon).transitionProperty, duration: style(icon).transitionDuration }))
    expect(t.property).toBe('rotate')
    expect(t.duration).not.toBe('0s')
  })

  test('movimiento reducido: el giro dura 0', async () => {
    await commands.reduceMotion(true)
    try {
      await render(<Fruits />)
      const icon = q(document, '.mk-select-arrow .mk-icon')
      expect(withMotion(() => style(icon).transitionDuration)).toBe('0s')
    } finally {
      await commands.reduceMotion(false)
    }
  })

  test('la lista va debajo de la caja, de su mismo ancho y alineada con sus bordes; filas de 48', async () => {
    await render(<Fruits defaultValue="apple" style={{ width: 300 }} />)
    await userEvent.click(combobox())
    await frame()
    const b = box().getBoundingClientRect()
    const l = listbox().getBoundingClientRect()
    expect(l.width).toBeCloseTo(b.width, 1)
    expect(l.left).toBeCloseTo(b.left, 1)
    expect(l.top).toBeCloseTo(b.bottom, 1)
    expect(option('apple').getBoundingClientRect().height).toBeCloseTo(44, 2)
    expect(option('apple').getBoundingClientRect().left - l.left).toBeCloseTo(4, 2)
  })

  test('RTL: la lista coincide con los dos bordes de la caja y la flecha va a la izquierda', async () => {
    await render(
      <div dir="rtl">
        <Fruits defaultValue="apple" leading={<InfoIcon />} />
      </div>,
    )
    await userEvent.click(combobox())
    await frame()
    const b = box().getBoundingClientRect()
    const l = listbox().getBoundingClientRect()
    expect(l.left).toBeCloseTo(b.left, 1)
    expect(l.right).toBeCloseTo(b.right, 1)
    const arrow = q(document, '.mk-select-arrow').getBoundingClientRect()
    expect(arrow.left - field().getBoundingClientRect().left).toBeCloseTo(0, 2)
    const lead = q(document, '.mk-text-field-leading').getBoundingClientRect()
    expect(field().getBoundingClientRect().right - lead.right).toBeCloseTo(0, 2)
  })

  test('sin lugar abajo se da vuelta arriba; larga, se desplaza dentro de la ventana con 48 de margen', async () => {
    const many = Array.from({ length: 40 }, (_, i) => `Item ${String(i).padStart(2, '0')}`)
    await render(
      <div style={{ position: 'fixed', left: 8, bottom: 80 }}>
        <Select defaultValue="Item 39"><SelectLabel>Many</SelectLabel><SelectContent>
          {many.map((m) => (
            <SelectOption key={m} value={m}>
              {m}
            </SelectOption>
          ))}
        </SelectContent></Select>
      </div>,
    )
    await userEvent.click(combobox())
    await frame()
    const b = box().getBoundingClientRect()
    const l = listbox().getBoundingClientRect()
    expect(l.bottom).toBeCloseTo(b.top, 1)
    expect(l.top).toBeCloseTo(48, 0)
    expect(listbox().dataset['side']).toBe('top')
    // La elegida (la última) a la vista dentro de la lista.
    const o = option('Item 39').getBoundingClientRect()
    expect(o.bottom).toBeLessThanOrEqual(l.bottom + 1)
    expect(o.top).toBeGreaterThanOrEqual(l.top - 1)
  })
})

describe('colores', () => {
  test('filled: contenedor surface-container-highest; con foco, indicador primary y etiqueta primary', async () => {
    await render(<Fruits defaultValue="apple" />)
    expect(style(box()).backgroundColor).toBe(roleColor('surface-container-highest'))
    expect(style(combobox()).color).toBe(roleColor('on-surface'))
    await userEvent.tab()
    expect(getComputedStyle(box(), '::after').backgroundColor).toBe(roleColor('primary'))
    expect(style(q(document, '.mk-text-field-label')).color).toBe(roleColor('primary'))
  })

  test('error: etiqueta, flecha y ayuda en error', async () => {
    await render(<Fruits error defaultValue="apple" />)
    expect(style(q(document, '.mk-text-field-label')).color).toBe(roleColor('error'))
    expect(style(q(document, '.mk-select-arrow')).color).toBe(roleColor('error'))
    expect(style(q(document, '.mk-text-field-supporting')).color).toBe(roleColor('error'))
  })

  test('deshabilitado: contenido on-surface al 38 %', async () => {
    await render(<Fruits disabled defaultValue="apple" />)
    const probe = document.createElement('span')
    probe.style.color = 'color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent)'
    document.body.append(probe)
    const expected = getComputedStyle(probe).color
    probe.remove()
    expect(style(combobox()).color).toBe(expected)
    expect(style(q(document, '.mk-select-arrow')).color).toBe(expected)
  })

  test('lista: la elegida en tertiary-container; la activa con la capa de foco y el anillo', async () => {
    await render(<Fruits defaultValue="banana" />)
    await userEvent.click(combobox())
    expect(style(option('banana')).backgroundColor).toBe(roleColor('tertiary-container'))
    expect(style(option('banana')).color).toBe(roleColor('on-tertiary-container'))
    expect(style(listbox()).backgroundColor).toBe(roleColor('surface-container-low'))
    expect(style(q(option('banana'), '.mk-focus-ring')).opacity).toBe('1')
    expect(style(q(option('apple'), '.mk-focus-ring')).opacity).toBe('0')
  })
})


describe('partes', () => {
  test('las partes fuera de un Select lanzan MK_PART_OUTSIDE_PARENT con su nombre', async () => {
    const prev = console.error
    console.error = () => {}
    try {
      for (const [part, ui] of [
        ['SelectLabel', <SelectLabel>X</SelectLabel>],
        ['SelectSupporting', <SelectSupporting>X</SelectSupporting>],
        ['SelectContent', <SelectContent />],
        ['SelectOption', <SelectOption value="a">A</SelectOption>],
        ['SelectGroup', <SelectGroup />],
      ] as const) {
        await expect(render(ui)).rejects.toMatchObject({
          code: 'MK_PART_OUTSIDE_PARENT',
          details: { component: part, parent: 'Select' },
        })
      }
    } finally {
      console.error = prev
    }
  })

  test('el orden de las partes no importa; ids propios de la etiqueta y la ayuda se respetan', async () => {
    await render(
      <Select defaultValue="a">
        <SelectSupporting id="my-help">Help</SelectSupporting>
        <SelectContent>
          <SelectOption value="a">A</SelectOption>
        </SelectContent>
        <SelectLabel id="my-label">Letter</SelectLabel>
      </Select>,
    )
    expect(combobox().getAttribute('aria-labelledby')).toBe('my-label')
    expect(combobox().getAttribute('aria-describedby')).toBe('my-help')
    await expect.element(page.getByRole('combobox', { name: 'Letter' })).toHaveAccessibleDescription('Help')
    const f = field().getBoundingClientRect()
    expect(q(document, '.mk-text-field-label').getBoundingClientRect().top - f.top).toBeLessThan(56)
    expect(q(document, '.mk-text-field-supporting').getBoundingClientRect().top - f.top).toBeCloseTo(56, 0)
  })

  test('una etiqueta y una ayuda envueltas en un componente propio se registran al montar', async () => {
    const MyLabel = () => <SelectLabel>Wrapped</SelectLabel>
    const MyHelp = () => <SelectSupporting>Wrapped help</SelectSupporting>
    await render(
      <Select>
        <MyLabel />
        <MyHelp />
        <SelectContent>
          <SelectOption value="a">A</SelectOption>
        </SelectContent>
      </Select>,
    )
    await expect.element(page.getByRole('combobox', { name: 'Wrapped' })).toHaveAccessibleDescription('Wrapped help')
  })

  // La lista vive dentro de la caja en el DOM. Firefox pasa el :hover de un popover de la capa superior a
  // sus ancestros del DOM (Chrome y WebKit no; comprobado el 2026-11-29): sin la exclusión de `[popover]`
  // en text-field.css esta prueba falla solo en Firefox.
  test('el hover sobre la lista no marca el hover de la caja', async () => {
    await render(<Fruits />)
    await userEvent.click(combobox())
    await userEvent.hover(option('cherry'))
    expect(style(q(document, '.mk-text-field-container .mk-state-layer')).opacity).toBe('0')
  })
})

describe('texto del valor en el render (servidor)', () => {
  test('el HTML del servidor ya muestra el texto elegido y el <select> nativo con la opción elegida; hidratar no cambia nada', async () => {
    const errors = vi.spyOn(console, 'error')
    const ui = (
      <form>
        <Fruits name="fruit" defaultValue="cherry" />
        <Select name="food" value="leek">
          <SelectLabel>Food</SelectLabel>
          <SelectContent>
            <>
              <SelectGroup>
                <SelectGroupLabel>Vegetables</SelectGroupLabel>
                <SelectOption value="leek" textValue="Leek">
                  <b>Leek</b> (green)
                </SelectOption>
              </SelectGroup>
            </>
          </SelectContent>
        </Select>
      </form>
    )
    const host = document.createElement('div')
    // hydrate() monta `<>{ui}<Hydrated /></>`: el servidor tiene que ver la misma forma de árbol, o los
    // ids de useId (combobox, etiqueta, lista) no coinciden.
    const Sibling = () => null
    host.innerHTML = renderToString(
      <>
        {ui}
        <Sibling />
      </>,
    )
    document.body.append(host)
    try {
      const [fruit, food] = [...host.querySelectorAll<HTMLElement>('[role="combobox"]')]
      expect(fruit!.textContent).toBe('Cherry')
      expect(food!.textContent).toBe('Leek')
      expect(fruit!.getAttribute('aria-labelledby')).toBeTruthy()
      expect(fruit!.getAttribute('aria-describedby')).toBeTruthy()
      expect(host.querySelectorAll('.mk-select[data-populated]')).toHaveLength(2)
      const form = q<HTMLFormElement>(host, 'form')
      expect(new FormData(form).get('fruit')).toBe('cherry')
      expect(new FormData(form).get('food')).toBe('leek')
      const { root, recoverable } = await hydrate(host, ui)
      await frame()
      expect(recoverable).toEqual([])
      expect(host.querySelectorAll('[role="combobox"]')[0]).toBe(fruit)
      expect(fruit!.textContent).toBe('Cherry')
      expect(food!.textContent).toBe('Leek')
      expect(new FormData(form).get('fruit')).toBe('cherry')
      expect(errors).not.toHaveBeenCalled()
      root.unmount()
    } finally {
      host.remove()
      errors.mockRestore()
    }
  })

  test('sin texto en las props (opción envuelta o con elementos sin textValue) lo lee del DOM y avisa MK_OPTION_TEXT_UNRESOLVED', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      const MyOption = () => <SelectOption value="w">Wrapped</SelectOption>
      await render(
        <>
          <Select aria-label="A" defaultValue="w">
            <SelectContent>
              <MyOption />
            </SelectContent>
          </Select>
          <Select aria-label="B" defaultValue="b">
            <SelectContent>
              <SelectOption value="b">
                <b>Bold</b>
              </SelectOption>
            </SelectContent>
          </Select>
          <Select aria-label="C" defaultValue="c">
            <SelectContent>
              <SelectOption value="c">Plain {3}</SelectOption>
            </SelectContent>
          </Select>
        </>,
      )
      const [a, b, c] = [...document.querySelectorAll<HTMLElement>('[role="combobox"]')]
      await expect.poll(() => a!.textContent).toBe('Wrapped')
      expect(b!.textContent).toBe('Bold')
      expect(c!.textContent).toBe('Plain 3')
      const codes = warn.mock.calls.map((call) => (call[1] as { code?: string } | undefined)?.code)
      expect(codes.filter((code) => code === 'MK_OPTION_TEXT_UNRESOLVED')).toHaveLength(2)
      expect(String(warn.mock.calls.find((call) => String(call[0]).includes('MK_OPTION_TEXT_UNRESOLVED'))?.[0])).toContain('Fix:')
    } finally {
      warn.mockRestore()
    }
  })
})
