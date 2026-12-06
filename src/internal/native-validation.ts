// Errores de validación del navegador en el campo, como error de Material (ADR-0054; material-web,
// `labs/behaviors/on-report-validity.ts` y `textfield/internal/text-field.ts`). Común a TextFieldInput,
// TextFieldTextarea, DateInput, TimeInput, TimeScroll, Select y DatePicker: todos tienen un control nativo
// (visible u oculto) que valida con la API del navegador.
//
// - Al recibir el `invalid` (envío, requestSubmit, reportValidity) se cancela la burbuja (`preventDefault`) y el
//   campo pasa a mostrar el `validationMessage` del control. El `onInvalid` de la app se llama antes, siempre.
// - Con el evento cancelado ningún motor enfoca el control (comprobado el 2026-12-05 en Chrome, Firefox y
//   WebKit; docs/motores.md): lo enfoca este hook si es el primer control inválido de su formulario, o si se
//   llamó a su propio reportValidity(). El mensaje se pinta antes de mover el foco (flushSync), así el lector lo
//   lee como descripción al llegar.
// - El `invalid` de checkValidity() no se distingue (también es confiable y cancelable): checkValidity() del
//   control y del formulario se envuelven para no mostrar nada (una app puede llamarlo en cada render para
//   habilitar su botón; antes del primer envío no se marca nada). Como material-web, el envoltorio se pone una
//   vez por elemento y no se quita.
// - Después de mostrado, se vuelve a validar: en cada render (el valor de un control oculto llega por props), en
//   el cambio del control visible (`revalidate`, después del onChange de la app, que puede llamar a
//   setCustomValidity), ante cualquier `invalid` del formulario (un envío que frenó otro campo) y en `submit`.
//   Válido, el error se va; todavía inválido, el mensaje se actualiza. `form.reset()` lo limpia.

import { useCallback, useEffect, useRef, useState, type FormEvent, type RefObject } from 'react'
import { flushSync } from 'react-dom'

type ValidatableElement = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement

// Profundidad de llamadas a checkValidity() en curso: el `invalid` que despachan no se muestra.
let silentDepth = 0
// El control cuyo reportValidity() propio está en curso: se enfoca aunque no sea el primero.
let selfReporting: Element | null = null
const wrapped = new WeakSet<object>()

function wrapCheckValidity(target: HTMLFormElement | ValidatableElement) {
  if (wrapped.has(target)) return
  wrapped.add(target)
  const original = target.checkValidity
  target.checkValidity = function checkValidity(this: typeof target) {
    silentDepth++
    try {
      return original.call(this)
    } finally {
      silentDepth--
    }
  }
  if (target instanceof HTMLFormElement) return
  const report = target.reportValidity
  target.reportValidity = function reportValidity(this: typeof target) {
    const previous = selfReporting
    selfReporting = this
    try {
      return report.call(this)
    } finally {
      selfReporting = previous
    }
  }
}

// El primer control inválido del formulario (en el orden de `form.elements`, que es el del envío). Sin
// formulario, el propio control. `:invalid` no sirve: un <fieldset> con un inválido adentro también lo cumple.
function isFirstInvalid(control: ValidatableElement): boolean {
  const owner = control.form
  if (!owner) return true
  for (const element of owner.elements) {
    const candidate = element as Partial<ValidatableElement>
    if (candidate.willValidate && candidate.validity && !candidate.validity.valid) return element === control
  }
  return false
}

// El mensaje que corresponde ahora: null si el control es válido o no se valida (deshabilitado).
const currentMessage = (control: ValidatableElement) =>
  !control.willValidate || control.validity.valid ? null : control.validationMessage

export interface NativeValidation<T extends ValidatableElement> {
  // El `validationMessage` mostrado, o null sin error del navegador.
  message: string | null
  // Para el `onInvalid` del control nativo (ya llama al de la app).
  handleInvalid: (event: FormEvent<T>) => void
  // Vuelve a validar un error ya mostrado; para el cambio de un control visible, después del onChange de la app.
  revalidate: () => void
}

/**
 * El error del navegador mostrado en el campo (ADR-0054). `control` es el control nativo que valida; `form`, la
 * prop `form` del componente (cambia el formulario dueño). `state` permite guardar el mensaje fuera del
 * componente que tiene el control (el TextField lo guarda en el contenedor, que pinta el error).
 */
export function useNativeValidation<T extends ValidatableElement>(
  control: RefObject<T | null>,
  options: {
    onInvalid?: ((event: FormEvent<T>) => void) | undefined
    form?: string | undefined
    state?: readonly [string | null, (message: string | null) => void] | undefined
  } = {},
): NativeValidation<T> {
  const ownState = useState<string | null>(null)
  const [message, setMessage] = options.state ?? ownState
  const shown = useRef(message)
  shown.current = message

  const revalidate = useCallback(() => {
    const el = control.current
    if (shown.current === null || !el) return
    const next = currentMessage(el)
    if (next !== shown.current) {
      shown.current = next
      setMessage(next)
    }
  }, [control, setMessage])

  const { onInvalid } = options
  const handleInvalid = (event: FormEvent<T>) => {
    onInvalid?.(event)
    if (silentDepth > 0) return
    event.preventDefault()
    const el = event.currentTarget
    const next = el.validationMessage
    shown.current = next
    if (selfReporting === el || isFirstInvalid(el)) {
      flushSync(() => setMessage(next))
      el.focus()
    } else {
      setMessage(next)
    }
  }

  // En cada render: el valor de un control oculto (o controlado) ya está en el DOM.
  useEffect(() => {
    revalidate()
  })

  const { form } = options
  useEffect(() => {
    const el = control.current
    if (!el) return
    wrapCheckValidity(el)
    const owner = el.form
    if (!owner) return
    wrapCheckValidity(owner)
    const onReset = () => {
      shown.current = null
      setMessage(null)
    }
    owner.addEventListener('reset', onReset)
    // `invalid` no burbujea, pero la captura en el formulario lo ve: un envío que frenó otro campo.
    owner.addEventListener('invalid', revalidate, true)
    owner.addEventListener('submit', revalidate)
    return () => {
      owner.removeEventListener('reset', onReset)
      owner.removeEventListener('invalid', revalidate, true)
      owner.removeEventListener('submit', revalidate)
    }
  }, [control, form, revalidate, setMessage])

  return { message, handleInvalid, revalidate }
}
