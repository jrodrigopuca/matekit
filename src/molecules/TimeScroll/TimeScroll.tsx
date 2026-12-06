'use client'
// Molécula interactiva (ADR-0003, ADR-0043): la rueda del time picker de Material 3 Expressive
// (`TimeScroll` de Compose), con una ScrollField para la hora y otra para el minuto y, en 12 horas, el
// selector de AM/PM de TimeInput. Necesita estado (el valor sin controlar, el período sin hora),
// efectos (reinicio del formulario, avisos) y contexto (los ids de la etiqueta y la ayuda).
//
// - Mismo modelo que TimeInput (ADR-0042, src/internal/time.ts): valor "HH:mm" en 24 horas o '',
//   `hourCycle` y `locale` resueltos después de hidratar, nombres de AM/PM de Intl, el mismo `<input>`
//   de texto oculto para el formulario y las mismas props: una app cambia de modo con el mismo estado,
//   como el TimePickerState compartido de Compose.
// - Sin hora (''), las ruedas descansan en su primer número sin resaltarlo; mover cualquiera de las dos
//   da una hora completa con lo que muestra la otra (en 12 horas, "01" AM y el minuto "00").
// - Las flechas dan la vuelta (de 59 a 00, de 12 a 1) como los campos de TimeInput; la rueda no gira
//   infinita (salta). Re Pág y Av Pág, 2 horas o 15 minutos (los de TimeInput, de React Aria).
// - Error del navegador en el campo (ADR-0054, src/internal/native-validation.ts), como TimeInput: al enviar, el
//   `invalid` del input oculto no muestra la burbuja; las ruedas entran en error (su borde de error) y el
//   `validationMessage` va en TimeScrollSupporting o, sin ella, en una línea de ayuda propia. El `error` de la app gana.
// - Los dígitos van siempre de izquierda a derecha (`dir="ltr"` en la fila de la hora), como Compose; el
//   período sigue la dirección del documento.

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
  parseTime,
  serverLocale,
  subscribeToLocale,
  toHours24,
  type TimeHourCycle,
} from '../../internal/time.ts'
import { ScrollField, type ScrollFieldChangeEvent } from '../ScrollField/ScrollField.tsx'
import { timeScrollStrings } from './strings.ts'

/** The event that changed the value: the end of a scroll, a key or a click on a wheel, or a key or click on the period. */
export type TimeScrollChangeEvent = ScrollFieldChangeEvent | KeyboardEvent<HTMLElement> | MouseEvent<HTMLElement>

interface TimeScrollContextValue {
  labelId: string
  supportingId: string
  // El validationMessage del navegador que TimeScrollSupporting muestra en lugar de su texto (ADR-0054).
  message: string | null
  setLabelId: (id: string | null) => void
  setSupportingId: (id: string | null) => void
}

const TimeScrollContext = createContext<TimeScrollContextValue | null>(null)

function useTimeScroll(part: string): TimeScrollContextValue {
  const ctx = use(TimeScrollContext)
  if (!ctx) throw partOutsideParent(part, 'TimeScroll')
  return ctx
}

const cx = (base: string, extra: string | undefined) => (extra ? `${base} ${extra}` : base)

// Saltos de Re Pág y Av Pág, los de TimeInput (PAGE_STEP de React Aria).
const HOUR_PAGE = 2
const MINUTE_PAGE = 15

// Como en TimeInput: las partes directas (o en fragmentos) se encuentran sin renderizar, así el grupo y
// las ruedas salen nombrados y descritos en el HTML del servidor.
function scanParts(children: ReactNode, ids: { label: string; supporting: string }, found: { label: string | null; supporting: string | null }) {
  Children.forEach(children, (child) => {
    if (!isValidElement<{ children?: ReactNode; id?: string }>(child)) return
    if (child.type === TimeScrollLabel) found.label = child.props.id ?? ids.label
    else if (child.type === TimeScrollSupporting) found.supporting = child.props.id ?? ids.supporting
    else if (typeof child.type === 'symbol') scanParts(child.props.children, ids, found)
  })
}

export interface TimeScrollProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'color' | 'defaultValue' | 'onChange' | 'onInvalid' | 'role'> {
  /**
   * The time, controlled: `"HH:mm"` on the 24-hour clock (`"07:05"`, `"19:30"`), the same text as the
   * value of `<input type="time">`, or `''` for no time (the wheels rest on their first number, not
   * highlighted). Any other text counts as `''` and warns in development (`MK_TIME_VALUE_INVALID`).
   */
  value?: string | undefined
  /** The initial time when uncontrolled, and the one `form.reset()` restores. Defaults to `''`. */
  defaultValue?: string | undefined
  /**
   * The time changed: the new value (`"HH:mm"`) and the event (`TimeScrollChangeEvent`). Called when a
   * wheel stops on a new number (not while it moves), on a key or a click; not called by
   * `form.reset()`. Without a time, moving either wheel gives a full time with what the other shows.
   */
  onValueChange?: ((value: string, event: TimeScrollChangeEvent) => void) | undefined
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
   * Error state set by the app: error colors and `aria-invalid` on both wheels. Put the message in
   * `TimeScrollSupporting`. It wins over the browser's validation message.
   */
  error?: boolean | undefined
  /** Disabled: the wheels do not scroll or take focus; not submitted and not validated. */
  disabled?: boolean | undefined
  /** A time is required to submit the form (native validation, `aria-required` on both wheels). */
  required?: boolean | undefined
  /** The name the value (`"HH:mm"`) is submitted under. */
  name?: string | undefined
  /** The `id` of the `<form>` the value belongs to, when the time scroll is outside it. */
  form?: string | undefined
  /**
   * The hidden native `<input>` failed validation (the form was submitted without a time). Called first; the
   * time scroll then shows the browser's `validationMessage` (in `TimeScrollSupporting`, or in a line of its
   * own below the wheels) instead of the browser's bubble, and moves focus to the hour wheel when it is the
   * first invalid field of the form. The error goes away once there is a valid time, and on `form.reset()`.
   */
  onInvalid?: ((event: FormEvent<HTMLInputElement>) => void) | undefined
  /**
   * Ref to the hidden native `<input>` that takes part in the form (its value is the `"HH:mm"` text), for its validity API
   * (`setCustomValidity`, `validity`, `reportValidity`).
   */
  inputRef?: Ref<HTMLInputElement> | undefined
  /** Ref to the hour wheel (the first `role="spinbutton"`), for example to focus it. */
  hourRef?: Ref<HTMLDivElement> | undefined
  /** Accessible name of the hour wheel. Defaults to `"Hour"`. */
  hourLabel?: string | undefined
  /** Accessible name of the minute wheel. Defaults to `"Minute"`. */
  minuteLabel?: string | undefined
  /** Name of the AM/PM selector. Defaults to `"AM or PM"`. */
  periodLabel?: string | undefined
  /** The morning option. Defaults to the locale's name (`Intl`), or `"AM"` until the locale is known. */
  amLabel?: string | undefined
  /** The afternoon option. Defaults to the locale's name (`Intl`), or `"PM"` until the locale is known. */
  pmLabel?: string | undefined
  /** Ref to the container (`role="group"`). */
  ref?: Ref<HTMLDivElement> | undefined
  /** The optional parts: `TimeScrollLabel` and `TimeScrollSupporting`. */
  children?: ReactNode
}

/**
 * Material 3 Expressive time scroll: the time picker's wheel mode (Compose `TimeScroll`), with an hour
 * wheel and a minute wheel (`ScrollField`) and, on the 12-hour clock, an AM/PM selector. It takes the
 * same value and props as `TimeInput`, so an app can offer both modes with one state, inline or inside a
 * `TimePickerDialog`. It submits with `name` in a `<form>` as `"HH:mm"`, like `<input type="time">`.
 *
 * ```tsx
 * const [time, setTime] = useState('07:30')
 *
 * <TimeScroll value={time} onValueChange={setTime} hourCycle={12} name="alarm" required>
 *   <TimeScrollLabel>Alarm</TimeScrollLabel>
 * </TimeScroll>
 * ```
 *
 * - **Pointer:** scroll a wheel (finger, mouse wheel, trackpad) and the number that stops in the middle
 *   is chosen; clicking a number scrolls to it.
 * - **Keyboard:** each wheel is a spin button. Arrow Up and Arrow Down add or take 1 (wrapping), Page Up
 *   and Page Down 2 hours or 15 minutes, Home and End go to the first or last value, and digits pick a
 *   number. On the 12-hour clock, typing the first letter of AM or PM chooses it; the selector itself is
 *   a radio group (arrows switch).
 * - The clock and the AM/PM names follow `hourCycle` and `locale` (see each prop). Digits always read
 *   left to right, also in right-to-left pages.
 * - Native props, `className`, `style` and `ref` go to the container (`role="group"`, named by
 *   `TimeScrollLabel` or `aria-label`).
 */
export function TimeScroll({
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
  hourLabel = timeScrollStrings.hourLabel,
  minuteLabel = timeScrollStrings.minuteLabel,
  periodLabel = timeScrollStrings.periodLabel,
  amLabel,
  pmLabel,
  className,
  children,
  ref,
  ...props
}: TimeScrollProps) {
  const id = useId()
  const defaultLabelId = `${id}label`
  const defaultSupportingId = `${id}supporting`

  // Idioma y ciclo, como TimeInput: en el servidor y al hidratar, sin idioma del usuario.
  const browserLocale = useSyncExternalStore(subscribeToLocale, clientLocale, serverLocale)
  const resolvedLocale = locale ?? browserLocale
  const cycle: TimeHourCycle = hourCycle ?? (resolvedLocale ? localeHourCycle(resolvedLocale) : 24)
  const periods = resolvedLocale ? localePeriodLabels(resolvedLocale) : null
  const am = amLabel ?? periods?.am ?? timeScrollStrings.amLabel
  const pm = pmLabel ?? periods?.pm ?? timeScrollStrings.pmLabel

  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue)
  const controlled = controlledValue !== undefined
  const value = controlled ? controlledValue : uncontrolledValue
  const parts = parseTime(value)
  const formValue = parts ? value : ''
  // El período sin hora (AM, como TimeInput): con hora, el de la hora.
  const [emptyPm, setEmptyPm] = useState(false)
  const isPm = parts ? parts.hours >= 12 : emptyPm

  const range = hourRange(cycle)
  const hourValue = parts ? displayHour(parts.hours, cycle) : null
  const minuteValue = parts ? parts.minutes : null

  const [registeredLabelId, setLabelId] = useState<string | null>(null)
  const [registeredSupportingId, setSupportingId] = useState<string | null>(null)
  const found = { label: null as string | null, supporting: null as string | null }
  scanParts(children, { label: defaultLabelId, supporting: defaultSupportingId }, found)
  const labelId = registeredLabelId ?? found.label
  const supportingId = registeredSupportingId ?? found.supporting

  const hourWheel = useRef<HTMLDivElement | null>(null)
  const nativeRef = useRef<HTMLInputElement | null>(null)
  const setHourRef = useMemo(() => mergeRefs<HTMLDivElement>(hourWheel, hourRef), [hourRef])
  const setNativeRef = useMemo(() => mergeRefs<HTMLInputElement>(nativeRef, inputRef), [inputRef])

  // El error del navegador (ADR-0054), como TimeInput: el `error` de la app gana; sin TimeScrollSupporting, una
  // línea propia.
  const native = useNativeValidation(nativeRef, { onInvalid, form })
  const nativeMessage = error ? null : native.message
  const inError = error || native.message !== null
  const errorLineId = nativeMessage !== null && supportingId === null ? `${id}error` : null
  const describedBy = supportingId ?? errorLineId ?? undefined

  const emit = (hours: number, minutes: number, event: TimeScrollChangeEvent) => {
    const next = formatTime({ hours, minutes })
    if (next === formValue) return
    if (!controlled) setUncontrolledValue(next)
    onValueChange?.(next, event)
  }

  // Sin hora, la otra rueda aporta lo que muestra: su primer número.
  const handleHour = (shown: number, event: TimeScrollChangeEvent) => emit(toHours24(shown, cycle, isPm), minuteValue ?? 0, event)
  const handleMinute = (minutes: number, event: TimeScrollChangeEvent) =>
    emit(parts ? parts.hours : toHours24(range.min, cycle, isPm), minutes, event)

  const setPeriod = (nextPm: boolean, event: TimeScrollChangeEvent) => {
    if (nextPm === isPm) return
    if (!parts) {
      setEmptyPm(nextPm)
      return
    }
    emit((parts.hours % 12) + (nextPm ? 12 : 0), parts.minutes, event)
  }

  // La inicial de AM o PM elige el período desde las ruedas (12 horas), como en los campos de TimeInput.
  const handleWheelKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (cycle !== 12 || disabled || e.altKey || e.ctrlKey || e.metaKey || e.key.length !== 1 || /\d/.test(e.key)) return
    const key = e.key.toLocaleLowerCase()
    const amKey = am.charAt(0).toLocaleLowerCase()
    const pmKey = pm.charAt(0).toLocaleLowerCase()
    if (amKey === pmKey || (key !== amKey && key !== pmKey)) return
    e.preventDefault()
    setPeriod(key === pmKey, e)
  }

  // form.reset(): como TimeInput, se espera a que el navegador termine.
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

  const warned = useRef({})
  useEffect(() => {
    if (!isDevelopment() || value === '' || parts) return
    mkWarn(
      'MK_TIME_VALUE_INVALID',
      {
        component: 'TimeScroll',
        problem: 'the value is not a time on the 24-hour clock in "HH:mm" format, so the wheels show no time',
        fix: 'pass the time with two-digit hours and minutes (value="07:05", value="19:30"), or "" for no time',
      },
      { value },
      { once: warned.current },
    )
  }, [value, parts])

  const ctx = useMemo<TimeScrollContextValue>(
    () => ({ labelId: defaultLabelId, supportingId: defaultSupportingId, message: nativeMessage, setLabelId, setSupportingId }),
    [defaultLabelId, defaultSupportingId, nativeMessage],
  )

  const ariaLabel = props['aria-label']
  const labelledBy = props['aria-labelledby'] ?? (labelId && !ariaLabel ? labelId : undefined)

  const wheelProps = {
    disabled,
    wrap: true,
    'aria-required': required || undefined,
    'aria-invalid': inError || undefined,
    'aria-describedby': describedBy,
    onKeyDown: handleWheelKeyDown,
  }

  return (
    <TimeScrollContext value={ctx}>
      <div
        {...props}
        ref={ref}
        role="group"
        className={cx('mk-time-scroll', className)}
        data-hour-cycle={cycle}
        data-error={inError || undefined}
        data-disabled={disabled || undefined}
        aria-labelledby={labelledBy}
      >
        <div className="mk-time-scroll-row">
          <div className="mk-time-scroll-clock" dir="ltr">
            <ScrollField
              {...wheelProps}
              ref={setHourRef}
              className="mk-time-scroll-wheel"
              label={hourLabel}
              min={range.min}
              max={range.max}
              value={hourValue}
              pageStep={HOUR_PAGE}
              // En 12 h, la hora sola es ambigua: el lector dice también el período ("7 PM"), como TimeInput.
              formatValueText={cycle === 12 ? (n) => `${n} ${isPm ? pm : am}` : undefined}
              onValueChange={handleHour}
            />
            <span className="mk-time-scroll-separator" aria-hidden="true">
              :
            </span>
            <ScrollField
              {...wheelProps}
              className="mk-time-scroll-wheel"
              label={minuteLabel}
              min={0}
              max={59}
              value={minuteValue}
              pageStep={MINUTE_PAGE}
              onValueChange={handleMinute}
            />
          </div>
          {cycle === 12 && <TimePeriod pm={isPm} amLabel={am} pmLabel={pm} label={periodLabel} disabled={disabled} onChange={setPeriod} />}
        </div>
        {/* El valor en el formulario y la validación nativa, como TimeInput (ADR-0042). */}
        <input
          ref={setNativeRef}
          type="text"
          className="mk-time-scroll-native"
          aria-hidden="true"
          tabIndex={-1}
          name={name}
          form={form}
          required={required}
          disabled={disabled}
          value={formValue}
          onChange={() => {}}
          onInvalid={native.handleInvalid}
          // El foco que llega al control inválido al enviar (lo pone useNativeValidation) pasa a la rueda de la hora.
          onFocus={() => hourWheel.current?.focus()}
        />
        {children}
        {errorLineId !== null && (
          <div id={errorLineId} className="mk-time-scroll-supporting">
            {nativeMessage}
          </div>
        )}
      </div>
    </TimeScrollContext>
  )
}

function useRegisteredId(id: string, register: (id: string | null) => void) {
  useLayoutEffect(() => {
    register(id)
    return () => register(null)
  }, [id, register])
}

export interface TimeScrollLabelProps extends HTMLAttributes<HTMLSpanElement> {}

/**
 * Title above the wheels (Label Medium, `on-surface-variant`), like `TimeInputLabel`. It names the group
 * (`aria-labelledby`). Inside a `TimePickerDialog`, the `DialogHeadline` plays this role instead.
 */
export function TimeScrollLabel({ id, className, ...props }: TimeScrollLabelProps) {
  const ctx = useTimeScroll('TimeScrollLabel')
  const ownId = id ?? ctx.labelId
  useRegisteredId(ownId, ctx.setLabelId)
  return <span {...props} id={ownId} className={cx('mk-time-scroll-label', className)} />
}

export interface TimeScrollSupportingProps extends HTMLAttributes<HTMLDivElement> {}

/**
 * Supporting text below the wheels (Body Small). It becomes the description of both wheels
 * (`aria-describedby`). In error it takes the error color: to show your error message (with `error` on
 * the `TimeScroll`), change its content. After a failed form submission it shows the browser's
 * `validationMessage` instead, until the time is valid again (unless the `TimeScroll` has `error`).
 */
export function TimeScrollSupporting({ id, className, children, ...props }: TimeScrollSupportingProps) {
  const ctx = useTimeScroll('TimeScrollSupporting')
  const ownId = id ?? ctx.supportingId
  useRegisteredId(ownId, ctx.setSupportingId)
  return (
    <div {...props} id={ownId} className={cx('mk-time-scroll-supporting', className)}>
      {ctx.message ?? children}
    </div>
  )
}
