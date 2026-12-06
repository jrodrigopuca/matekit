'use client'
// Molécula interactiva (ADR-0003, ADR-0042): la entrada de hora por teclado del time picker de
// Material 3 (el "Keyboard picker" del kit, `TimeInput` de Compose). Necesita estado (lo que se está
// escribiendo en cada campo, el valor sin controlar), efectos (reinicio del formulario, avisos) y
// contexto (los ids de la etiqueta y la ayuda), así que todo el módulo es cliente.
//
// - Campos: dos `<input type="text" inputmode="numeric">` con `role="spinbutton"` (ARIA in HTML lo
//   permite en un input de texto): se escribe como en un campo (cursor, teclado numérico en el
//   teléfono) y las flechas, Re Pág, Av Pág, Inicio y Fin cambian el número como en el spinbutton de
//   APG. La lógica de lo que se escribe sale del segmento de React Aria (`useDateSegment`): un número
//   fuera de rango vuelve a empezar con la tecla nueva, y la hora pasa sola al minuto cuando ya no
//   admite otro dígito; los saltos de página son los suyos (2 horas, 15 minutos).
// - Período (12 horas): el radiogroup de src/internal/time-period.tsx, común con TimeScroll (como el
//   `selectableGroup` de Compose). En los campos, la inicial de AM o PM también lo elige.
// - Valor: "HH:mm" en 24 horas o '' (el de `<input type="time">`), compartido con la rueda (TimeScroll,
//   src/internal/time.ts). Lo escrito vive en `draft` y se vuelve a leer del valor cuando el valor
//   cambia desde afuera, como `hourInput` y `hour` del TimePickerState de Compose.
// - Ciclo e idioma: `hourCycle` y `locale` mandan; sin ellos, el idioma del navegador se lee con
//   useSyncExternalStore, que al hidratar usa el del servidor (sin idioma: 24 horas, "AM"/"PM" de
//   strings.ts) y después el del cliente, sin error de hidratación.
// - Formulario: un `<input type="text">` oculto (aria-hidden, fuera del orden de Tab) con el valor
//   "HH:mm" lleva `name`, `required`, `disabled` y `form`: FormData, validación nativa y reinicio, como
//   el `<select>` del Select (un `<input type="hidden">` no valida; CLAUDE.md, "Motores"). No es
//   `type="time"`: en WebKit de macOS, el envío fallido lo enfocaba y el foco no pasaba a la hora
//   (comprobado dos veces el 2026-11-30; con `type="text"`, como el del Select, pasa en los tres).
// - Error del navegador en el campo (ADR-0054, src/internal/native-validation.ts): al enviar, el `invalid` del
//   input oculto no muestra la burbuja; el grupo entra en error y el `validationMessage` va en
//   TimeInputSupporting o, sin ella, en una línea de ayuda propia. El `error` de la app gana.
// - Los dígitos van siempre de izquierda a derecha (`dir="ltr"` en la fila de la hora), como Compose
//   (`LocalLayoutDirection provides Ltr`) y el `<input type="time">`; el período sigue la dirección
//   del documento (en RTL queda a la izquierda).

import {
  Children,
  createContext,
  isValidElement,
  use,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ChangeEvent,
  type FocusEvent,
  type FormEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react'
import { isDevelopment } from '../../internal/dev.ts'
import { mkWarn, partOutsideParent } from '../../internal/diagnostics.ts'
import { mergeRefs } from '../../internal/merge-refs.ts'
import { useNativeValidation } from '../../internal/native-validation.ts'
import { TimePeriod } from '../../internal/time-period.tsx'
import {
  clientLocale,
  displayHour,
  formatTime,
  hourRange,
  localeHourCycle,
  localePeriodLabels,
  pad2,
  parseTime,
  serverLocale,
  subscribeToLocale,
  toHours24,
  type TimeHourCycle,
  type TimeParts,
} from '../../internal/time.ts'
import { timeInputStrings } from './strings.ts'

export type { TimeHourCycle } from '../../internal/time.ts'

/** The event that changed the value: typing in a field, a key on a field or the period, or a click on the period. */
export type TimeInputChangeEvent = ChangeEvent<HTMLInputElement> | KeyboardEvent<HTMLElement> | MouseEvent<HTMLElement>

interface TimeInputContextValue {
  labelId: string
  supportingId: string
  // El mensaje del navegador que muestra la ayuda (null sin error nativo o con el `error` de la app).
  message: string | null
  setLabelId: (id: string | null) => void
  setSupportingId: (id: string | null) => void
}

const TimeInputContext = createContext<TimeInputContextValue | null>(null)

function useTimeInput(part: string): TimeInputContextValue {
  const ctx = use(TimeInputContext)
  if (!ctx) throw partOutsideParent(part, 'TimeInput')
  return ctx
}

const cx = (base: string, extra: string | undefined) => (extra ? `${base} ${extra}` : base)

type Field = 'hour' | 'minute'

// Lo que muestra cada campo (texto tal como se escribe: "7" antes de salir, "07" después) y el período.
interface Draft {
  hour: string
  minute: string
  pm: boolean
}

const MINUTE_RANGE = { min: 0, max: 59 }
// Saltos de Re Pág y Av Pág, los de React Aria (PAGE_STEP de useDateFieldState).
const PAGE_STEP: Record<Field, number> = { hour: 2, minute: 15 }

const rangeOf = (field: Field, cycle: TimeHourCycle) => (field === 'hour' ? hourRange(cycle) : MINUTE_RANGE)

function draftFrom(parts: TimeParts | null, cycle: TimeHourCycle, pm: boolean): Draft {
  if (!parts) return { hour: '', minute: '', pm }
  return { hour: pad2(displayHour(parts.hours, cycle)), minute: pad2(parts.minutes), pm: parts.hours >= 12 }
}

// El número de un campo si está dentro de su rango; `null` si está vacío o fuera.
function fieldNumber(text: string, range: { min: number; max: number }): number | null {
  if (text === '') return null
  const n = Number(text)
  return n >= range.min && n <= range.max ? n : null
}

// Lo escrito → el valor ("HH:mm" o '' si falta un campo).
function valueOf(draft: Draft, cycle: TimeHourCycle): string {
  const hour = fieldNumber(draft.hour, hourRange(cycle))
  const minutes = fieldNumber(draft.minute, MINUTE_RANGE)
  if (hour === null || minutes === null) return ''
  return formatTime({ hours: toHours24(hour, cycle, draft.pm), minutes })
}

// Recorre los hijos directos (y los de fragmentos) sin renderizar: así el grupo y los campos ya salen
// nombrados y descritos en el HTML del servidor. Una parte envuelta en un componente propio se
// registra al montar.
function scanParts(children: ReactNode, ids: { label: string; supporting: string }, found: { label: string | null; supporting: string | null }) {
  Children.forEach(children, (child) => {
    if (!isValidElement<{ children?: ReactNode; id?: string }>(child)) return
    if (child.type === TimeInputLabel) found.label = child.props.id ?? ids.label
    else if (child.type === TimeInputSupporting) found.supporting = child.props.id ?? ids.supporting
    else if (typeof child.type === 'symbol') scanParts(child.props.children, ids, found)
  })
}

export interface TimeInputProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'color' | 'defaultValue' | 'onChange' | 'onInvalid' | 'role'> {
  /**
   * The time, controlled: `"HH:mm"` on the 24-hour clock (`"07:05"`, `"19:30"`), the same text as the
   * value of `<input type="time">`, or `''` for no time. Any other text counts as `''` and warns in
   * development (`MK_TIME_VALUE_INVALID`).
   */
  value?: string | undefined
  /** The initial time when uncontrolled, and the one `form.reset()` restores. Defaults to `''`. */
  defaultValue?: string | undefined
  /**
   * The time changed: the new value (`"HH:mm"`, or `''` while a field is empty or out of range) and the
   * event (`TimeInputChangeEvent`). Called on every change, as with a native `<input type="time">`;
   * not called by `form.reset()`.
   */
  onValueChange?: ((value: string, event: TimeInputChangeEvent) => void) | undefined
  /**
   * The clock: `12` (hours 1–12 and an AM/PM selector) or `24` (hours 0–23). Without it, the clock of
   * `locale`, or of the browser's language once the page has hydrated (server HTML uses `24`): pass it
   * on server-rendered pages so the first paint already has the right clock.
   */
  hourCycle?: TimeHourCycle | undefined
  /**
   * BCP 47 language tag (`"en-US"`, `"es-AR"`) for the default clock and the AM/PM names (`Intl`).
   * Without it, the browser's language once the page has hydrated. Digits are always `0`–`9`.
   */
  locale?: string | undefined
  /**
   * Error state set by the app: error colors and `aria-invalid` on both fields. Put the message in
   * `TimeInputSupporting`. It wins over the browser's validation message.
   */
  error?: boolean | undefined
  /** Disabled: not focusable, not submitted and not validated, like a disabled `<input type="time">`. */
  disabled?: boolean | undefined
  /** A time is required to submit the form (native validation, `aria-required` on both fields). */
  required?: boolean | undefined
  /** The name the value (`"HH:mm"`) is submitted under. */
  name?: string | undefined
  /** The `id` of the `<form>` the value belongs to, when the time input is outside it. */
  form?: string | undefined
  /**
   * The hidden native `<input>` failed validation (the form was submitted without a time). The time input shows the
   * error itself, so the browser's bubble does not appear; this still receives the `invalid` event.
   */
  onInvalid?: ((event: FormEvent<HTMLInputElement>) => void) | undefined
  /**
   * Ref to the hidden native `<input>` that takes part in the form (its value is the `"HH:mm"` text), for its validity API
   * (`setCustomValidity`, `validity`, `reportValidity`).
   */
  inputRef?: Ref<HTMLInputElement> | undefined
  /** Ref to the hour field (the first `role="spinbutton"`), for example to focus it. */
  hourRef?: Ref<HTMLInputElement> | undefined
  /** Label below the hour field, which names it. Defaults to `"Hour"`. */
  hourLabel?: string | undefined
  /** Label below the minute field, which names it. Defaults to `"Minute"`. */
  minuteLabel?: string | undefined
  /** Name of the AM/PM selector. Defaults to `"AM or PM"`. */
  periodLabel?: string | undefined
  /** The morning option. Defaults to the locale's name (`Intl`), or `"AM"` until the locale is known. */
  amLabel?: string | undefined
  /** The afternoon option. Defaults to the locale's name (`Intl`), or `"PM"` until the locale is known. */
  pmLabel?: string | undefined
  /** Ref to the container (`role="group"`). */
  ref?: Ref<HTMLDivElement> | undefined
  /** The optional parts: `TimeInputLabel` and `TimeInputSupporting`. */
  children?: ReactNode
}

/**
 * Material 3 time input: the time picker's keyboard mode (Compose `TimeInput`), with an hour field
 * and a minute field and, on the 12-hour clock, an AM/PM selector. Inline in a form, or inside a
 * `TimePickerDialog` with Cancel and OK. It submits with `name` in a `<form>` as `"HH:mm"`, like
 * `<input type="time">`.
 *
 * ```tsx
 * const [time, setTime] = useState('07:30')
 *
 * <TimeInput value={time} onValueChange={setTime} hourCycle={12} name="alarm" required>
 *   <TimeInputLabel>Alarm</TimeInputLabel>
 *   <TimeInputSupporting>Rings every weekday</TimeInputSupporting>
 * </TimeInput>
 * ```
 *
 * - **Keyboard:** each field is a spin button. Digits replace the number; the hour moves on to the
 *   minute once it cannot take another digit. Arrow Up and Arrow Down add or take 1 (wrapping), Page
 *   Up and Page Down 2 hours or 15 minutes, Home and End go to the first or last value. Arrow Right at
 *   the end of the hour and Arrow Left at the start of the minute move between fields, and Backspace on
 *   an empty minute goes back to the hour. On the 12-hour clock, typing the first letter of AM or PM
 *   chooses it; the selector itself is a radio group (arrows switch).
 * - The clock and the AM/PM names follow `hourCycle` and `locale` (see each prop). Digits always read
 *   left to right, also in right-to-left pages.
 * - **Validation:** when a form submission fails because the time is missing (`required`) or the hidden input is
 *   invalid (`setCustomValidity` through `inputRef`), the time input takes the error colors and `aria-invalid`,
 *   shows the browser's `validationMessage` in `TimeInputSupporting` (or in a supporting line of its own) instead
 *   of the browser's bubble, and the hour field gets focus if it is the form's first invalid field. The error goes
 *   away once the time is complete, and `form.reset()` clears it. Your own `error` wins.
 * - Native props, `className`, `style` and `ref` go to the container (`role="group"`, named by
 *   `TimeInputLabel` or `aria-label`).
 */
export function TimeInput({
  value: controlledValue,
  defaultValue = '',
  onValueChange,
  hourCycle,
  locale,
  error = false,
  disabled = false,
  required = false,
  name,
  form,
  onInvalid,
  inputRef,
  hourRef,
  hourLabel = timeInputStrings.hourLabel,
  minuteLabel = timeInputStrings.minuteLabel,
  periodLabel = timeInputStrings.periodLabel,
  amLabel,
  pmLabel,
  className,
  children,
  ref,
  ...props
}: TimeInputProps) {
  const id = useId()
  const defaultLabelId = `${id}label`
  const defaultSupportingId = `${id}supporting`
  const hourId = `${id}hour`
  const minuteId = `${id}minute`

  // Idioma y ciclo (ver arriba): en el servidor y al hidratar, sin idioma del usuario.
  const browserLocale = useSyncExternalStore(subscribeToLocale, clientLocale, serverLocale)
  const resolvedLocale = locale ?? browserLocale
  const cycle: TimeHourCycle = hourCycle ?? (resolvedLocale ? localeHourCycle(resolvedLocale) : 24)
  const periods = resolvedLocale ? localePeriodLabels(resolvedLocale) : null
  const am = amLabel ?? periods?.am ?? timeInputStrings.amLabel
  const pm = pmLabel ?? periods?.pm ?? timeInputStrings.pmLabel

  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue)
  const controlled = controlledValue !== undefined
  const value = controlled ? controlledValue : uncontrolledValue
  const parts = parseTime(value)
  // El valor que valida y envía el formulario: '' si el de la app no es una hora.
  const formValue = parts ? value : ''

  // Lo escrito sigue al valor cuando el valor cambia desde afuera (o cambia el reloj): se ajusta en el
  // render, sin efecto, como recomienda React para un estado que depende de una prop.
  const [draft, setDraft] = useState<Draft>(() => draftFrom(parts, cycle, false))
  const [synced, setSynced] = useState({ value, cycle })
  let shown = draft
  if (synced.value !== value || synced.cycle !== cycle) {
    setSynced({ value, cycle })
    if (synced.cycle !== cycle || valueOf(draft, cycle) !== formValue) {
      shown = draftFrom(parts, cycle, draft.pm)
      setDraft(shown)
    }
  }

  const [registeredLabelId, setLabelId] = useState<string | null>(null)
  const [registeredSupportingId, setSupportingId] = useState<string | null>(null)
  const found = { label: null as string | null, supporting: null as string | null }
  scanParts(children, { label: defaultLabelId, supporting: defaultSupportingId }, found)
  const labelId = registeredLabelId ?? found.label
  const supportingId = registeredSupportingId ?? found.supporting

  const hourInput = useRef<HTMLInputElement | null>(null)
  const minuteInput = useRef<HTMLInputElement | null>(null)
  const nativeRef = useRef<HTMLInputElement | null>(null)
  const setHourRef = useMemo(() => mergeRefs<HTMLInputElement>(hourInput, hourRef), [hourRef])
  const setNativeRef = useMemo(() => mergeRefs<HTMLInputElement>(nativeRef, inputRef), [inputRef])

  // El error del navegador (ADR-0054): el `error` de la app gana; sin TimeInputSupporting, una línea propia.
  const native = useNativeValidation(nativeRef, { onInvalid, form })
  const nativeMessage = error ? null : native.message
  const inError = error || native.message !== null
  const errorLineId = nativeMessage !== null && supportingId === null ? `${id}error` : null
  const describedBy = supportingId ?? errorLineId ?? undefined
  const inputOf = (field: Field) => (field === 'hour' ? hourInput : minuteInput).current

  const update = (next: Draft, event: TimeInputChangeEvent) => {
    setDraft(next)
    const nextValue = valueOf(next, cycle)
    if (nextValue === formValue) return
    if (!controlled) setUncontrolledValue(nextValue)
    onValueChange?.(nextValue, event)
  }

  const handleChange = (field: Field) => (e: ChangeEvent<HTMLInputElement>) => {
    const range = rangeOf(field, cycle)
    const raw = e.target.value
    let digits = raw.replace(/\D/g, '')
    // Un tercer dígito o un número fuera de rango empieza de nuevo con la tecla nueva (React Aria): la
    // que quedó justo antes del cursor, esté donde esté.
    const caret = e.target.selectionStart ?? raw.length
    const typed = raw.slice(Math.max(0, caret - 1), caret).replace(/\D/g, '')
    if (digits.length > 2) digits = typed || digits.slice(-1)
    if (digits.length === 2 && (Number(digits) > range.max || Number(digits) < range.min)) digits = typed || digits.slice(-1)
    update({ ...shown, [field]: digits }, e)
    // La hora completa (dos dígitos, o uno que no admite otro: 3–9 en 24 horas, 2–9 en 12) pasa al minuto.
    const inserted = (e.nativeEvent as InputEvent).inputType?.startsWith('insert') ?? true
    if (field === 'hour' && inserted && digits !== '' && (digits.length === 2 || Number(digits) * 10 > range.max)) {
      minuteInput.current?.focus()
    }
  }

  // Al salir, "7" pasa a "07"; lo que no es una hora del reloj (un 0 en 12 horas) se borra.
  // Con actualización funcional: el paso automático al minuto saca el foco de la hora dentro del mismo
  // evento de escritura, antes de que el render vea el dígito nuevo.
  const handleBlur = (field: Field) => () => {
    setDraft((current) => {
      const text = current[field]
      if (text === '' || text.length === 2) return current
      const n = fieldNumber(text, rangeOf(field, cycle))
      return { ...current, [field]: n === null ? '' : pad2(n) }
    })
  }

  const setPeriod = (isPm: boolean, event: TimeInputChangeEvent) => {
    if (shown.pm !== isPm) update({ ...shown, pm: isPm }, event)
  }

  const handleKeyDown = (field: Field) => (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.defaultPrevented || disabled || e.altKey || e.ctrlKey || e.metaKey) return
    const range = rangeOf(field, cycle)
    const input = e.currentTarget
    const current = fieldNumber(shown[field], range)
    const set = (n: number) => {
      e.preventDefault()
      update({ ...shown, [field]: pad2(n) }, e)
    }
    const span = range.max - range.min + 1
    // Suma con vuelta (de 59 a 00, de 12 a 1); un campo vacío empieza en el primero o el último.
    const step = (delta: number) => {
      if (current === null) return set(delta > 0 ? range.min : range.max)
      set(range.min + ((((current - range.min + delta) % span) + span) % span))
    }
    switch (e.key) {
      case 'ArrowUp':
        return step(1)
      case 'ArrowDown':
        return step(-1)
      case 'PageUp':
        return step(PAGE_STEP[field])
      case 'PageDown':
        return step(-PAGE_STEP[field])
      case 'Home':
        return set(range.min)
      case 'End':
        return set(range.max)
      case 'ArrowRight':
        if (field === 'hour' && input.selectionEnd === input.value.length) {
          e.preventDefault()
          minuteInput.current?.focus()
        }
        return
      case 'ArrowLeft':
        if (field === 'minute' && input.selectionStart === 0) {
          e.preventDefault()
          hourInput.current?.focus()
        }
        return
      case 'Backspace':
        if (field === 'minute' && input.value === '') {
          e.preventDefault()
          hourInput.current?.focus()
        }
        return
    }
    // La inicial de AM o PM elige el período (12 horas), como en el segmento de React Aria.
    if (cycle === 12 && e.key.length === 1 && !/\d/.test(e.key)) {
      const key = e.key.toLocaleLowerCase()
      const amKey = am.charAt(0).toLocaleLowerCase()
      const pmKey = pm.charAt(0).toLocaleLowerCase()
      if (amKey === pmKey) return
      if (key === amKey || key === pmKey) {
        e.preventDefault()
        setPeriod(key === pmKey, e)
      }
    }
  }

  // Con el foco, todo el número queda elegido: lo que se escribe lo reemplaza. WebKit pone el cursor
  // donde se soltó el clic (y deshace la selección): el primer mouseup después del foco se cancela.
  const justFocused = useRef(false)
  const handleFocus = (e: FocusEvent<HTMLInputElement>) => {
    e.currentTarget.select()
    justFocused.current = true
  }
  const handleMouseUp = (e: MouseEvent<HTMLInputElement>) => {
    if (justFocused.current) e.preventDefault()
    justFocused.current = false
  }

  // form.reset(): el evento llega antes del reinicio; se espera a que el navegador termine (Select).
  const latest = useRef({ controlled, defaultValue, formValue })
  latest.current = { controlled, defaultValue, formValue }
  useEffect(() => {
    const owner = nativeRef.current?.form
    if (!owner) return
    const onReset = () => {
      setTimeout(() => {
        const { controlled: isControlled, defaultValue: initial, formValue: current } = latest.current
        if (!isControlled) setUncontrolledValue(initial)
        const native = nativeRef.current
        if (native) native.value = isControlled ? current : parseTime(initial) ? initial : ''
      })
    }
    owner.addEventListener('reset', onReset)
    return () => owner.removeEventListener('reset', onReset)
  }, [form])

  // Un valor que no es una hora (MK_TIME_VALUE_INVALID): funciona como '' pero es un error de la app.
  const warned = useRef({})
  useEffect(() => {
    if (!isDevelopment() || value === '' || parts) return
    mkWarn(
      'MK_TIME_VALUE_INVALID',
      {
        component: 'TimeInput',
        problem: 'the value is not a time on the 24-hour clock in "HH:mm" format, so the fields show no time',
        fix: 'pass the time with two-digit hours and minutes (value="07:05", value="19:30"), or "" for no time',
      },
      { value },
      { once: warned.current },
    )
  }, [value, parts])

  const ctx = useMemo<TimeInputContextValue>(
    () => ({ labelId: defaultLabelId, supportingId: defaultSupportingId, message: nativeMessage, setLabelId, setSupportingId }),
    [defaultLabelId, defaultSupportingId, nativeMessage],
  )

  const ariaLabel = props['aria-label']
  const labelledBy = props['aria-labelledby'] ?? (labelId && !ariaLabel ? labelId : undefined)

  const field = (which: Field, label: string) => {
    const range = rangeOf(which, cycle)
    const text = shown[which]
    const n = fieldNumber(text, range)
    const fieldId = which === 'hour' ? hourId : minuteId
    return (
      <div className="mk-time-input-field" data-field={which}>
        <input
          ref={which === 'hour' ? setHourRef : minuteInput}
          id={fieldId}
          className="mk-time-input-input"
          type="text"
          size={2}
          inputMode="numeric"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint={which === 'hour' ? 'next' : 'done'}
          role="spinbutton"
          aria-valuemin={range.min}
          aria-valuemax={range.max}
          aria-valuenow={n ?? undefined}
          // En 12 h, la hora sola ("7") es ambigua: el lector dice también el período ("7 PM"),
          // que el radiogroup anuncia aparte (decidido con el autor el 2026-11-30, ADR-0042).
          aria-valuetext={which === 'hour' && cycle === 12 && n != null ? `${n} ${shown.pm ? pm : am}` : undefined}
          aria-required={required || undefined}
          aria-invalid={inError || undefined}
          aria-describedby={describedBy}
          disabled={disabled}
          value={text}
          onChange={handleChange(which)}
          onKeyDown={handleKeyDown(which)}
          onFocus={handleFocus}
          onMouseUp={handleMouseUp}
          onBlur={() => {
            justFocused.current = false
            handleBlur(which)()
          }}
        />
        <label className="mk-time-input-field-label" htmlFor={fieldId}>
          {label}
        </label>
      </div>
    )
  }

  return (
    <TimeInputContext value={ctx}>
      <div
        {...props}
        ref={ref}
        role="group"
        className={cx('mk-time-input', className)}
        data-hour-cycle={cycle}
        data-error={inError || undefined}
        data-disabled={disabled || undefined}
        aria-labelledby={labelledBy}
      >
        <div className="mk-time-input-row">
          <div className="mk-time-input-clock" dir="ltr">
            {field('hour', hourLabel)}
            <span className="mk-time-input-separator" aria-hidden="true">
              :
            </span>
            {field('minute', minuteLabel)}
          </div>
          {cycle === 12 && (
            <TimePeriod pm={shown.pm} amLabel={am} pmLabel={pm} label={periodLabel} disabled={disabled} onChange={setPeriod} />
          )}
        </div>
        {/* El valor en el formulario y la validación nativa (ver arriba). */}
        <input
          ref={setNativeRef}
          type="text"
          className="mk-time-input-native"
          aria-hidden="true"
          tabIndex={-1}
          name={name}
          form={form}
          required={required}
          disabled={disabled}
          value={formValue}
          onChange={() => {}}
          onInvalid={native.handleInvalid}
          // El foco que llega al control inválido al enviar (lo pone useNativeValidation) pasa a la hora.
          onFocus={() => hourInput.current?.focus()}
        />
        {children}
        {errorLineId !== null && (
          <div id={errorLineId} className="mk-time-input-supporting">
            {nativeMessage}
          </div>
        )}
      </div>
    </TimeInputContext>
  )
}

// Registra en el TimeInput el id de una parte (para las que vienen envueltas en otro componente).
function useRegisteredId(id: string, register: (id: string | null) => void) {
  useLayoutEffect(() => {
    register(id)
    return () => register(null)
  }, [id, register])
}

export interface TimeInputLabelProps extends HTMLAttributes<HTMLSpanElement> {}

/**
 * Title above the fields (Label Medium, `on-surface-variant`), like the kit's "Enter time" header. It
 * names the group (`aria-labelledby`). Inside a `TimePickerDialog`, the `DialogHeadline` plays this
 * role instead.
 */
export function TimeInputLabel({ id, className, ...props }: TimeInputLabelProps) {
  const ctx = useTimeInput('TimeInputLabel')
  const ownId = id ?? ctx.labelId
  useRegisteredId(ownId, ctx.setLabelId)
  return <span {...props} id={ownId} className={cx('mk-time-input-label', className)} />
}

export interface TimeInputSupportingProps extends HTMLAttributes<HTMLDivElement> {}

/**
 * Supporting text below the fields (Body Small). It becomes the description of both fields
 * (`aria-describedby`). In error it takes the error color: to show your error message (with `error` on
 * the `TimeInput`), change its content. After a failed form submission it shows the browser's
 * `validationMessage` instead, until the time is valid again (unless the `TimeInput` has `error`).
 */
export function TimeInputSupporting({ id, className, children, ...props }: TimeInputSupportingProps) {
  const ctx = useTimeInput('TimeInputSupporting')
  const ownId = id ?? ctx.supportingId
  useRegisteredId(ownId, ctx.setSupportingId)
  return (
    <div {...props} id={ownId} className={cx('mk-time-input-supporting', className)}>
      {ctx.message ?? children}
    </div>
  )
}
