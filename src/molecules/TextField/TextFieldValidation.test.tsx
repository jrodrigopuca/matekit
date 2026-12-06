// Errores de validación del navegador en el campo (ADR-0054, M47 punto 2): al recibir el `invalid` (envío,
// requestSubmit, reportValidity) el campo cancela la burbuja y muestra el `validationMessage` como error de
// Material; el foco va al primer inválido (ningún motor lo mueve con el evento cancelado, comprobado el
// 2026-12-05 en los tres: docs/motores.md); después se vuelve a validar al escribir; form.reset() limpia;
// el `error` de la app gana.
import { useState } from 'react'
import { describe, expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { TextField, TextFieldInput, TextFieldLabel, TextFieldSupporting, TextFieldTextarea } from './TextField.tsx'
import { render } from '../../test/render.tsx'

const q = <T extends Element = HTMLElement>(c: ParentNode, sel: string) => c.querySelector(sel) as T
const fieldOf = (c: ParentNode, name: string) => q(c, `.mk-text-field:has([name="${name}"])`)
const inError = (c: ParentNode, name: string) => fieldOf(c, name).hasAttribute('data-error')
const inputOf = (c: ParentNode, name: string) => q<HTMLInputElement>(c, `[name="${name}"]`)
const supportingOf = (c: ParentNode, name: string) => fieldOf(c, name).querySelector('.mk-text-field-supporting')
const descriptionOf = (el: Element) =>
  (el.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .filter(Boolean)
    .map((id) => document.getElementById(id)?.textContent ?? '')
    .join(' ')

// Guarda cada `invalid` del control para mirar `defaultPrevented` después del envío.
function recordInvalid(el: Element) {
  const events: Event[] = []
  el.addEventListener('invalid', (e) => events.push(e))
  return events
}

function Contact({ onSubmit }: { onSubmit?: () => void }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit?.()
      }}
    >
      <TextField>
        <TextFieldLabel>Name</TextFieldLabel>
        <TextFieldInput name="name" required />
        <TextFieldSupporting>As it appears on your ID</TextFieldSupporting>
      </TextField>
      <TextField variant="outlined">
        <TextFieldLabel>Email</TextFieldLabel>
        <TextFieldInput name="email" type="email" required />
      </TextField>
    </form>
  )
}

describe('validación del navegador en el campo (ADR-0054)', () => {
  test('antes del primer envío no hay error, tampoco con checkValidity()', async () => {
    const c = await render(<Contact />)
    const form = q<HTMLFormElement>(c, 'form')
    expect(form.checkValidity()).toBe(false)
    expect(inputOf(c, 'name').checkValidity()).toBe(false)
    await userEvent.type(inputOf(c, 'email'), 'a')
    expect(inError(c, 'name')).toBe(false)
    expect(inError(c, 'email')).toBe(false)
    expect(inputOf(c, 'name').getAttribute('aria-invalid')).toBeNull()
    expect(supportingOf(c, 'name')?.textContent).toBe('As it appears on your ID')
    expect(supportingOf(c, 'email')).toBeNull()
  })

  test('required vacío al enviar: sin burbuja, en error con aria-invalid, el mensaje en la ayuda y el foco en el primero', async () => {
    const onSubmit = vi.fn()
    const c = await render(<Contact onSubmit={onSubmit} />)
    const form = q<HTMLFormElement>(c, 'form')
    const nameEvents = recordInvalid(inputOf(c, 'name'))
    const emailEvents = recordInvalid(inputOf(c, 'email'))
    form.requestSubmit()
    expect(onSubmit).not.toHaveBeenCalled()
    // La burbuja no aparece: el `invalid` de cada campo quedó cancelado.
    expect(nameEvents.map((e) => e.defaultPrevented)).toEqual([true])
    expect(emailEvents.map((e) => e.defaultPrevented)).toEqual([true])
    await expect.poll(() => inError(c, 'name')).toBe(true)
    expect(inError(c, 'email')).toBe(true)
    for (const name of ['name', 'email']) {
      const el = inputOf(c, name)
      expect(el.getAttribute('aria-invalid')).toBe('true')
      expect(el.validationMessage).not.toBe('')
      // En TextFieldSupporting si está; si no, en una línea de ayuda debajo. En los dos casos describe al campo.
      expect(supportingOf(c, name)?.textContent).toBe(el.validationMessage)
      expect(descriptionOf(el)).toBe(el.validationMessage)
    }
    // Ningún motor mueve el foco con el evento cancelado: lo mueve matekit, al primero.
    expect(document.activeElement).toBe(inputOf(c, 'name'))
  })

  test('el foco va al primer campo inválido, aunque no sea el primero del formulario', async () => {
    const c = await render(
      <form onSubmit={(e) => e.preventDefault()}>
        <TextField>
          <TextFieldLabel>Name</TextFieldLabel>
          <TextFieldInput name="name" required defaultValue="Ana" />
        </TextField>
        <fieldset>
          <TextField>
            <TextFieldLabel>Email</TextFieldLabel>
            <TextFieldInput name="email" type="email" required />
          </TextField>
        </fieldset>
        <TextField>
          <TextFieldLabel>City</TextFieldLabel>
          <TextFieldInput name="city" required />
        </TextField>
      </form>,
    )
    q<HTMLFormElement>(c, 'form').requestSubmit()
    await expect.poll(() => document.activeElement).toBe(inputOf(c, 'email'))
    expect(inError(c, 'name')).toBe(false)
    expect(inError(c, 'city')).toBe(true)
  })

  test('reportValidity() del campo también muestra el error y lo enfoca', async () => {
    const c = await render(<Contact />)
    const events = recordInvalid(inputOf(c, 'email'))
    expect(inputOf(c, 'email').reportValidity()).toBe(false)
    expect(events[0]?.defaultPrevented).toBe(true)
    await expect.poll(() => inError(c, 'email')).toBe(true)
    expect(inError(c, 'name')).toBe(false)
    expect(document.activeElement).toBe(inputOf(c, 'email'))
  })

  test('después del envío: todavía inválido actualiza el mensaje, válido lo quita, y form.reset() limpia', async () => {
    const c = await render(<Contact />)
    const form = q<HTMLFormElement>(c, 'form')
    const email = inputOf(c, 'email')
    form.requestSubmit()
    await expect.poll(() => inError(c, 'email')).toBe(true)
    const missing = email.validationMessage
    expect(supportingOf(c, 'email')?.textContent).toBe(missing)
    // Un correo incompleto sigue inválido, con otro motivo (typeMismatch): el mensaje cambia.
    await userEvent.type(email, 'ana')
    expect(email.validity.typeMismatch).toBe(true)
    expect(email.validationMessage).not.toBe(missing)
    await expect.poll(() => supportingOf(c, 'email')?.textContent).toBe(email.validationMessage)
    expect(inError(c, 'email')).toBe(true)
    await userEvent.type(email, '@example.com')
    await expect.poll(() => inError(c, 'email')).toBe(false)
    expect(email.getAttribute('aria-invalid')).toBeNull()
    expect(supportingOf(c, 'email')).toBeNull()
    expect(email.getAttribute('aria-describedby')).toBeNull()
    // El otro sigue en error hasta que se corrige; reset lo limpia.
    expect(inError(c, 'name')).toBe(true)
    form.reset()
    await expect.poll(() => inError(c, 'name')).toBe(false)
    expect(supportingOf(c, 'name')?.textContent).toBe('As it appears on your ID')
    // Escribir después de reset no marca nada hasta el próximo envío.
    await userEvent.type(email, 'x')
    expect(inError(c, 'email')).toBe(false)
  })

  test('controlado: el error se va cuando la app cambia el valor', async () => {
    function Controlled() {
      const [v, setV] = useState('')
      return (
        <form onSubmit={(e) => e.preventDefault()}>
          <TextField>
            <TextFieldLabel>Name</TextFieldLabel>
            <TextFieldInput name="name" required value={v} onChange={(e) => setV(e.target.value)} />
          </TextField>
          <button type="button" onClick={() => setV('Ana')}>
            Fill
          </button>
        </form>
      )
    }
    const c = await render(<Controlled />)
    q<HTMLFormElement>(c, 'form').requestSubmit()
    await expect.poll(() => inError(c, 'name')).toBe(true)
    q<HTMLButtonElement>(c, 'button').click()
    await expect.poll(() => inError(c, 'name')).toBe(false)
  })

  test('setCustomValidity muestra su texto; el onInvalid de la app sigue recibiendo el evento', async () => {
    const onInvalid = vi.fn()
    function Username() {
      return (
        <form onSubmit={(e) => e.preventDefault()}>
          <TextField>
            <TextFieldLabel>Username</TextFieldLabel>
            <TextFieldInput
              name="user"
              defaultValue="admin"
              onInvalid={onInvalid}
              onChange={(e) => e.target.setCustomValidity(e.target.value === 'admin' ? 'Username is taken' : '')}
              ref={(el) => el?.setCustomValidity(el.value === 'admin' ? 'Username is taken' : '')}
            />
          </TextField>
        </form>
      )
    }
    const c = await render(<Username />)
    q<HTMLFormElement>(c, 'form').requestSubmit()
    await expect.poll(() => supportingOf(c, 'user')?.textContent).toBe('Username is taken')
    expect(onInvalid).toHaveBeenCalledTimes(1)
    expect(onInvalid.mock.calls[0]?.[0].type).toBe('invalid')
    // La app limpia la validez desde su onChange: el campo lo ve en el mismo cambio.
    await userEvent.type(inputOf(c, 'user'), '1')
    await expect.poll(() => inError(c, 'user')).toBe(false)
  })

  test('el error de la app gana, con su propio texto de ayuda', async () => {
    function Manual() {
      const [error, setError] = useState(true)
      return (
        <form onSubmit={(e) => e.preventDefault()}>
          <button type="button" onClick={() => setError(false)}>
            Clear
          </button>
          <TextField error={error}>
            <TextFieldLabel>Name</TextFieldLabel>
            <TextFieldInput name="name" required />
            <TextFieldSupporting>{error ? 'Not available' : 'Your name'}</TextFieldSupporting>
          </TextField>
          <TextField error>
            <TextFieldLabel>City</TextFieldLabel>
            <TextFieldInput name="city" required />
          </TextField>
        </form>
      )
    }
    const c = await render(<Manual />)
    q<HTMLFormElement>(c, 'form').requestSubmit()
    await expect.poll(() => document.activeElement).toBe(inputOf(c, 'name'))
    expect(supportingOf(c, 'name')?.textContent).toBe('Not available')
    expect(inError(c, 'name')).toBe(true)
    // Con `error` y sin TextFieldSupporting, no aparece la línea del mensaje del navegador.
    expect(supportingOf(c, 'city')).toBeNull()
    // Sin el error de la app, queda el del navegador (sigue vacío).
    q<HTMLButtonElement>(c, 'button').click()
    await expect.poll(() => supportingOf(c, 'name')?.textContent).toBe(inputOf(c, 'name').validationMessage)
    expect(inError(c, 'name')).toBe(true)
  })

  test('TextFieldTextarea: lo mismo con un required vacío', async () => {
    const c = await render(
      <form onSubmit={(e) => e.preventDefault()}>
        <TextField>
          <TextFieldLabel>Message</TextFieldLabel>
          <TextFieldTextarea name="message" required />
        </TextField>
      </form>,
    )
    const textarea = q<HTMLTextAreaElement>(c, 'textarea')
    const events = recordInvalid(textarea)
    q<HTMLFormElement>(c, 'form').requestSubmit()
    expect(events[0]?.defaultPrevented).toBe(true)
    await expect.poll(() => inError(c, 'message')).toBe(true)
    expect(textarea.getAttribute('aria-invalid')).toBe('true')
    expect(supportingOf(c, 'message')?.textContent).toBe(textarea.validationMessage)
    expect(document.activeElement).toBe(textarea)
    await userEvent.type(textarea, 'Hi')
    await expect.poll(() => inError(c, 'message')).toBe(false)
  })

  test('deshabilitado: no se valida ni se marca', async () => {
    const c = await render(
      <form onSubmit={(e) => e.preventDefault()}>
        <TextField disabled>
          <TextFieldLabel>Name</TextFieldLabel>
          <TextFieldInput name="name" required />
        </TextField>
      </form>,
    )
    const form = q<HTMLFormElement>(c, 'form')
    const onSubmit = vi.fn((e: SubmitEvent) => e.preventDefault())
    form.addEventListener('submit', onSubmit)
    form.requestSubmit()
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(inError(c, 'name')).toBe(false)
  })
})
