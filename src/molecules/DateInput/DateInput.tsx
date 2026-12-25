'use client'
// Molécula interactiva (ADR-0003, ADR-0052, entrega B): la entrada de fecha por teclado del date picker de
// Material 3 (el `Input date picker` del kit, `DateInput` de Compose): un solo `TextField` delineado con la
// etiqueta "Date" y el formato del idioma como pista. Estado (lo escrito, el valor sin controlar), efectos
// (validez del formulario, reinicio) y contexto (las partes): todo el módulo es cliente.
//
// - Se compone del TextField de matekit (contenedor, etiqueta con el corte del borde, input y ayuda): las partes
//   DateInputLabel y DateInputSupporting son TextFieldLabel y TextFieldSupporting con lo propio de la fecha, y
//   DateInputTrailing (universal, DateInputSlots.tsx, ADR-0056) lleva la clase de TextFieldTrailing y va justo después
//   del input en el DOM (splitTrailing), escrita en el orden que sea. DateInputCalendar (ADR-0058, entrega B) es un
//   organismo que esta molécula no puede importar (ADR-0002): se registra al cargar su módulo como parte final
//   (registerDateInputTrailingPart) y lee de DateInputCalendarContext lo que necesita del campo (valor, límites,
//   idioma, nombre, ancla).
// - Lectura flexible (decisión del autor del 2026-12-02, src/internal/date-input.ts): separadores `-`, `/`,
//   `.` o espacios, 8 dígitos seguidos, ISO pegado y el año de dos dígitos con una ventana deslizante. El
//   componente **no inserta separadores** mientras se escribe: lo escrito queda como se escribió (sin mover el
//   cursor, sin pelear con un IME, el autocompletado ni los teclados de Android, que mandan palabras enteras) y,
//   al salir del campo o con Enter, se reescribe completo en el formato del idioma ("2.12.26" → "02/12/2026" en
//   es-AR), así la persona ve cómo se interpretó.
// - El valor cambia mientras se escribe en cuanto el texto es una fecha completa con el año de cuatro dígitos;
//   el de dos se resuelve al salir o con Enter (si no, "2026" pasaría por 2020 al escribirse).
// - Validación propia: una fecha que no existe, fuera de min/max o no elegible pone el error (con el texto de
//   strings.ts en DateInputSupporting, o debajo del campo sin él) y `setCustomValidity` en el input oculto. Una
//   fecha fuera de rango o no elegible igual es el valor, como en `<input type="date">`: el formulario la frena
//   por su validez. El `error` de la app gana: con él, la ayuda es la de la app.
// - Error del navegador en el campo (ADR-0054, src/internal/native-validation.ts): al enviar, el `invalid` del
//   input oculto no muestra la burbuja; el campo entra en error con el `validationMessage`, que cubre lo que la
//   validación propia no cubre (`required` vacío). El mensaje propio, cuando hay, manda (también es la validez
//   del input oculto, así que los dos coinciden).
// - Formato del idioma: con `locale`, también en el HTML del servidor (orden y separador iguales en Node y en
//   los tres motores, decisión 6); sin él, el del navegador después de hidratar (antes, año-mes-día).
// - No usa Temporal: la lectura es pura y el año de referencia de la ventana sale de `Date`.

import {
  Children,
  cloneElement,
  createContext,
  Fragment,
  isValidElement,
  use,
  useEffect,
  useId,
  useCallback,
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
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react'
import { DEFAULT_MAX, DEFAULT_MIN, isDateValue } from '../../internal/date-limits.ts'
import {
  formatDateText,
  formatPlaceholder,
  ISO_FORMAT,
  localeDateFormat,
  parseDateText,
  type DateFormat,
  type ParseResult,
} from '../../internal/date-input.ts'
import { isDevelopment } from '../../internal/dev.ts'
import { mkWarn, partOutsideParent } from '../../internal/diagnostics.ts'
import { cx } from '../../internal/interactive.tsx'
import { mergeRefs } from '../../internal/merge-refs.ts'
import { useNativeValidation } from '../../internal/native-validation.ts'
import { clientLocale, subscribeToLocale } from '../../internal/time.ts'
import {
  TextField,
  TextFieldInput,
  TextFieldLabel,
  TextFieldSupporting,
  type TextFieldLabelProps,
  type TextFieldSupportingProps,
} from '../TextField/TextField.tsx'
import { DateInputTrailing } from './DateInputSlots.tsx'
import { dateInputStrings } from './strings.ts'

/**
 * The event that changed the value: typing (`change`), leaving the field (`blur`), Enter (`keydown`), or the OK
 * button of a `DateInputCalendar` (`click`).
 */
export type DateInputChangeEvent =
  | ChangeEvent<HTMLInputElement>
  | FocusEvent<HTMLInputElement>
  | KeyboardEvent<HTMLInputElement>
  | MouseEvent<HTMLButtonElement>

interface DateInputContextValue {
  // El mensaje de la validación propia (null sin error, o con el `error` de la app).
  message: string | null
  // El id por defecto del <label> (lo usa DateInputCalendar para nombrar su capa).
  labelId: string
  setHasLabel: (has: boolean) => void
  setHasSupporting: (has: boolean) => void
}

const DateInputContext = createContext<DateInputContextValue | null>(null)

// Lo que DateInputCalendar (organismo, ADR-0058) lee del campo: no es API pública (no está en el índice).
export interface DateInputCalendarContextValue {
  // El valor del formulario ("YYYY-MM-DD" o '').
  value: string
  // Pasa una fecha elegida al campo (onValueChange con el evento, y el texto reescrito en el formato del idioma).
  setValue: (value: string, event: MouseEvent<HTMLButtonElement>) => void
  min: string | undefined
  max: string | undefined
  isDateDisabled: ((date: string) => boolean) | undefined
  locale: string | undefined
  today: string | undefined
  disabled: boolean
  // El id del <label> del campo, que nombra la capa del calendario.
  labelId: string
  // El contenedor del campo (el TextField), ancla de la capa, y su anchor-name.
  rootRef: RefObject<HTMLDivElement | null>
  anchorName: string
}

export const DateInputCalendarContext = createContext<DateInputCalendarContextValue | null>(null)

// Partes de otros módulos que van al final del campo como DateInputTrailing (DateInputCalendar).
const trailingParts = new Set<unknown>()

// Registra una parte que el DateInput pone justo después del input en el DOM, como DateInputTrailing. La llama el
// módulo de la parte al cargarse (no está en el índice público).
export function registerDateInputTrailingPart(type: unknown): void {
  trailingParts.add(type)
}

function useDateInput(part: string): DateInputContextValue {
  const ctx = use(DateInputContext)
  if (!ctx) throw partOutsideParent(part, 'DateInput')
  return ctx
}

// ¿Ya hidrató? false en el servidor y al hidratar.
const hydratedSnapshot = () => true
const serverSnapshot = () => false

// Busca las partes entre los hijos directos (y los de fragmentos) sin renderizar, para el HTML del servidor; una
// parte envuelta en un componente propio se registra al montar.
function scanParts(children: ReactNode, found: { label: boolean; supporting: boolean; anchored: boolean }) {
  Children.forEach(children, (child) => {
    if (!isValidElement<{ children?: ReactNode }>(child)) return
    if (child.type === DateInputLabel) found.label = true
    else if (child.type === DateInputSupporting) found.supporting = true
    else if (trailingParts.has(child.type)) found.anchored = true
    else if (typeof child.type === 'symbol') scanParts(child.props.children, found)
  })
}

// Reparte los hijos (ADR-0056, como splitBarParts del SearchBar, M1): DateInputTrailing va justo después del input y
// lo demás (etiqueta, ayuda) después, para que el orden del DOM, el de Tab y el del lector sea el que se ve: el botón
// al final de la fila del campo y la ayuda debajo. Entra en los fragmentos (`{cond && <>…</>}`); una parte envuelta en
// un componente propio no se reconoce y queda con el resto, igual después del input (la grilla la ubica).
function splitTrailing(children: ReactNode, trailing: ReactNode[] = [], rest: ReactNode[] = [], prefix = '') {
  for (const child of Children.toArray(children)) {
    if (!isValidElement(child)) {
      rest.push(child)
      continue
    }
    const keyed = prefix ? cloneElement(child, { key: `${prefix}${String(child.key)}` }) : child
    if (child.type === Fragment) {
      splitTrailing((child as ReactElement<{ children?: ReactNode }>).props.children, trailing, rest, `${prefix}${String(child.key)}/`)
    } else if (child.type === DateInputTrailing || trailingParts.has(child.type)) {
      trailing.push(keyed)
    } else {
      rest.push(keyed)
    }
  }
  return { trailing, rest }
}

export interface DateInputProps extends Omit<HTMLAttributes<HTMLDivElement>, 'color' | 'defaultValue' | 'onChange' | 'onInvalid'> {
  /**
   * The date, controlled: `"YYYY-MM-DD"` (the value of `<input type="date">`), or `''` while the text is not a
   * complete date. Any other text counts as `''` and warns in development (`MK_DATE_VALUE_INVALID`).
   */
  value?: string | undefined
  /** The initial date when uncontrolled, and the one `form.reset()` restores. Defaults to `''`. */
  defaultValue?: string | undefined
  /**
   * The date changed: the new value (`"YYYY-MM-DD"`, or `''`) and the event (`DateInputChangeEvent`). Called while
   * typing once the text is a complete date with a four-digit year, and on leaving the field or pressing Enter
   * (when a two-digit year is resolved). Not called by `form.reset()`.
   */
  onValueChange?: ((value: string, event: DateInputChangeEvent) => void) | undefined
  /** The first valid date (`"YYYY-MM-DD"`); an earlier one shows an error. Defaults to `"1900-01-01"`. */
  min?: string | undefined
  /** The last valid date (`"YYYY-MM-DD"`); a later one shows an error. Defaults to `"2100-12-31"`. */
  max?: string | undefined
  /** Dates that cannot be chosen (return `true`): typing one shows an error. The same function as in `DatePicker`. */
  isDateDisabled?: ((date: string) => boolean) | undefined
  /**
   * BCP 47 language tag (`"en-US"`, `"es-AR"`) for the order of day, month and year and their separator. With it,
   * server HTML already has the format; without it, the browser's language once the page has hydrated (until then,
   * year-month-day).
   */
  locale?: string | undefined
  /**
   * Today's date (`"YYYY-MM-DD"`): its year centers the window that reads a two-digit year (from 80 years before to
   * 19 after). Defaults to today where the browser is.
   */
  today?: string | undefined
  /**
   * Error state set by the app: error colors and `aria-invalid`; the `DateInputSupporting` text is the app's message.
   * It wins over both the field's own validation messages and the browser's.
   */
  error?: boolean | undefined
  /** Disabled: not focusable, not submitted and not validated. */
  disabled?: boolean | undefined
  /** A date is required to submit the form (native validation of the hidden input, `aria-required` on the field). */
  required?: boolean | undefined
  /** The name the value (`"YYYY-MM-DD"`) is submitted under. */
  name?: string | undefined
  /** The `id` of the `<form>` the value belongs to, when the field is outside it. */
  form?: string | undefined
  /**
   * The hidden native `<input>` failed validation (no date, or an invalid one). The field shows the error itself, so
   * the browser's bubble does not appear; this still receives the `invalid` event.
   */
  onInvalid?: ((event: FormEvent<HTMLInputElement>) => void) | undefined
  /**
   * Ref to the hidden native `<input>` that takes part in the form (its value is the `"YYYY-MM-DD"` text), for its
   * validity API (`validity`, `reportValidity`). The field sets its custom validity itself (a date that does not
   * exist, outside `min`–`max` or rejected by `isDateDisabled`), so a message set with `setCustomValidity` is replaced
   * when that changes: for a date rule of your own, use `isDateDisabled` or `error`.
   */
  inputRef?: Ref<HTMLInputElement> | undefined
  /** Ref to the text field the person types in. */
  fieldRef?: Ref<HTMLInputElement> | undefined
  /** `autocomplete` of the text field (`"bday"` for a birth date). Defaults to `"off"`. */
  autoComplete?: string | undefined
  /** The label when there is no `DateInputLabel`. Defaults to `"Date"`. */
  label?: string | undefined
  /** The letters for the day in the format hint. Defaults to `"dd"`. */
  dayPlaceholder?: string | undefined
  /** The letters for the month in the format hint. Defaults to `"mm"`. */
  monthPlaceholder?: string | undefined
  /** The letters for the year in the format hint. Defaults to `"yyyy"`. */
  yearPlaceholder?: string | undefined
  /** The error for text that is not a date. Defaults to `"Enter a valid date (mm/dd/yyyy)"`, with the format. */
  formatInvalidDate?: ((format: string) => string) | undefined
  /** The error for a date outside `min`–`max`. Defaults to `"Enter a date from 01/01/1900 to 12/31/2100"`. */
  formatOutOfRange?: ((min: string, max: string) => string) | undefined
  /** The error for a date `isDateDisabled` rejects. Defaults to `"12/25/2026 is not available"`. */
  formatDisabledDate?: ((date: string) => string) | undefined
  /** Ref to the container (the `TextField`). */
  ref?: Ref<HTMLDivElement> | undefined
  /** The optional parts: `DateInputLabel`, `DateInputSupporting`, and `DateInputTrailing` or `DateInputCalendar`. */
  children?: ReactNode
}

/**
 * Material 3 date input: the date picker's text mode (the kit's "Input date picker", Compose `DateInput`), an
 * outlined text field with the locale's format as a hint. Inline in a form, or inside a `DatePickerDialog` with a
 * button that switches to the `DatePicker`. It submits with `name` in a `<form>` as `"YYYY-MM-DD"`, like
 * `<input type="date">`.
 *
 * ```tsx
 * const [date, setDate] = useState('')
 *
 * <DateInput value={date} onValueChange={setDate} name="start" max="2027-12-31" required>
 *   <DateInputLabel>Start date</DateInputLabel>
 *   <DateInputSupporting>Within the next year</DateInputSupporting>
 * </DateInput>
 * ```
 *
 * For a calendar button inside the field, add a `DateInputCalendar`: it opens the docked calendar below the field
 * (a modal date picker in a compact window). For another button, use `DateInputTrailing`.
 *
 * - **Typing is flexible:** day, month and year go in the locale's order, separated by `/`, `-`, `.` or spaces
 *   (any of them), or as 8 digits in a row; a pasted ISO date (`2026-12-02`) works in any locale. A two-digit year
 *   is read in a window around today (80 years back, 19 ahead: `26` is 2026, `85` is 1985), choosing the other
 *   century when only that one is within `min`–`max`. On leaving the field, the text is rewritten as the full date
 *   in the locale's format, so people see how it was read.
 * - **Validation:** a date that does not exist, is outside `min`–`max` or is rejected by `isDateDisabled` shows an
 *   error message (in `DateInputSupporting`, or below the field) and blocks the form. A failed form submission also
 *   shows the browser's `validationMessage` for what the field does not check itself (`required` with no date), in
 *   the field instead of the browser's bubble, and focuses the first invalid field; it goes away once the date is
 *   valid, and `form.reset()` clears it. Your own `error` wins.
 * - Native props, `className`, `style` and `ref` go to the container (the `TextField`, 280 wide).
 */
export function DateInput({
  value: controlledValue,
  defaultValue = '',
  onValueChange,
  min,
  max,
  isDateDisabled,
  locale,
  today,
  error = false,
  disabled = false,
  required = false,
  name,
  form,
  onInvalid,
  inputRef,
  fieldRef,
  autoComplete = 'off',
  label = dateInputStrings.label,
  dayPlaceholder = dateInputStrings.dayPlaceholder,
  monthPlaceholder = dateInputStrings.monthPlaceholder,
  yearPlaceholder = dateInputStrings.yearPlaceholder,
  formatInvalidDate = dateInputStrings.formatInvalidDate,
  formatOutOfRange = dateInputStrings.formatOutOfRange,
  formatDisabledDate = dateInputStrings.formatDisabledDate,
  className,
  children,
  ref,
  ...props
}: DateInputProps) {
  const baseId = useId()
  const hintId = `${baseId}hint`
  const labelId = `${baseId}label`
  // anchor-name tiene que ser un <dashed-ident>: sin los caracteres que pone useId.
  const anchorName = `--mk-date-input-${baseId.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const hydrated = useSyncExternalStore(subscribeToLocale, hydratedSnapshot, serverSnapshot)
  const browserLocale = useSyncExternalStore(subscribeToLocale, clientLocale, () => undefined)
  const resolvedLocale = locale ?? (hydrated ? browserLocale : undefined)
  const format: DateFormat = resolvedLocale ? localeDateFormat(resolvedLocale) : ISO_FORMAT
  const formatKey = `${format.order.join()}${format.separator}`
  const hint = formatPlaceholder(format, { day: dayPlaceholder, month: monthPlaceholder, year: yearPlaceholder })

  const lo = min !== undefined && isDateValue(min) ? min : DEFAULT_MIN
  const hiRaw = max !== undefined && isDateValue(max) ? max : DEFAULT_MAX
  const hi = hiRaw < lo ? lo : hiRaw

  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue)
  const controlled = controlledValue !== undefined
  const value = controlled ? controlledValue : uncontrolledValue
  const formValue = isDateValue(value) ? value : ''

  // El año de referencia de la ventana: el de `today` o el de hoy en el navegador (solo en manejadores: el
  // servidor no lee la hora).
  const referenceYear = () => (today !== undefined && isDateValue(today) ? Number(today.slice(0, 4)) : new Date().getFullYear())
  const parse = (text: string, resolveShortYear: boolean): ParseResult =>
    parseDateText(text, format, { resolveShortYear, referenceYear: resolveShortYear ? referenceYear() : 2000, min: lo, max: hi })
  const typedValue = (text: string) => {
    const result = parse(text, false)
    return result.status === 'date' ? result.value : ''
  }

  // Lo escrito vive aparte del valor y se vuelve a escribir desde él cuando el valor cambia desde afuera a algo que
  // no es lo escrito, o cuando cambia el formato (al hidratar) sin que se haya escrito nada (como TimeInput).
  const [text, setText] = useState(() => formatDateText(formValue, format))
  const [synced, setSynced] = useState({ value: formValue, formatKey })
  // Si ya salió del campo (o apretó Enter) con lo escrito: un texto incompleto pasa a ser un error.
  const [committed, setCommitted] = useState(false)
  let shown = text
  if (synced.value !== formValue || synced.formatKey !== formatKey) {
    const untouched = text === '' || text === formatDateText(synced.value, previousFormat(synced.formatKey))
    setSynced({ value: formValue, formatKey })
    if ((synced.formatKey !== formatKey && untouched) || (synced.value !== formValue && typedValue(text) !== formValue)) {
      shown = formatDateText(formValue, format)
      setText(shown)
      setCommitted(false)
    }
  }

  // La validación propia, derivada de lo escrito (también para un valor que llega de afuera).
  let message: string | null = null
  const result = parse(shown, committed)
  if (result.status === 'invalid' || (result.status === 'incomplete' && committed)) message = formatInvalidDate(hint)
  else if (result.status === 'date') {
    if (result.value < lo || result.value > hi) message = formatOutOfRange(formatDateText(lo, format), formatDateText(hi, format))
    else if (isDateDisabled?.(result.value)) message = formatDisabledDate(formatDateText(result.value, format))
  }
  if (disabled) message = null

  const nativeRef = useRef<HTMLInputElement | null>(null)
  const fieldInput = useRef<HTMLInputElement | null>(null)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const setRootRef = useMemo(() => mergeRefs<HTMLDivElement>(rootRef, ref), [ref])
  const setNativeRef = useMemo(() => mergeRefs<HTMLInputElement>(nativeRef, inputRef), [inputRef])
  const setFieldRef = useMemo(() => mergeRefs<HTMLInputElement>(fieldInput, fieldRef), [fieldRef])

  const update = (next: string, event: DateInputChangeEvent) => {
    if (next === formValue) return
    if (!controlled) setUncontrolledValue(next)
    onValueChange?.(next, event)
  }

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value
    setText(next)
    setCommitted(false)
    update(typedValue(next), e)
  }

  // Al salir o con Enter: el año de dos dígitos se resuelve y una fecha se reescribe completa.
  const commit = (event: FocusEvent<HTMLInputElement> | KeyboardEvent<HTMLInputElement>) => {
    if (shown.trim() === '') {
      setCommitted(false)
      return
    }
    setCommitted(true)
    const committedResult = parse(shown, true)
    if (committedResult.status !== 'date') {
      update('', event)
      return
    }
    setText(formatDateText(committedResult.value, format))
    update(committedResult.value, event)
  }

  // La validez del input oculto sigue a la validación propia (el formulario no se envía con una fecha inválida).
  useEffect(() => {
    nativeRef.current?.setCustomValidity(message ?? '')
  }, [message])

  // El error del navegador (ADR-0054). Después del efecto de arriba: se vuelve a validar con la validez ya puesta.
  const native = useNativeValidation(nativeRef, { onInvalid, form })

  // form.reset(): el evento llega antes del reinicio; se espera a que el navegador termine (TimeInput).
  const latest = useRef({ controlled, defaultValue, formValue, format })
  latest.current = { controlled, defaultValue, formValue, format }
  useEffect(() => {
    const owner = nativeRef.current?.form
    if (!owner) return
    const onReset = () => {
      setTimeout(() => {
        const { controlled: isControlled, defaultValue: initial, formValue: current, format: fmt } = latest.current
        const restored = isControlled ? current : isDateValue(initial) ? initial : ''
        if (!isControlled) setUncontrolledValue(restored)
        setText(formatDateText(restored, fmt))
        setCommitted(false)
        const native = nativeRef.current
        if (native) native.value = restored
      })
    }
    owner.addEventListener('reset', onReset)
    return () => owner.removeEventListener('reset', onReset)
  }, [form])

  // Props de fecha que no son fechas (MK_DATE_VALUE_INVALID, el mismo aviso que DatePicker).
  const warned = useRef({})
  useEffect(() => {
    if (!isDevelopment()) return
    const bad = (
      [
        ['value', value],
        ['min', min],
        ['max', max],
        ['today', today],
      ] as const
    ).find(([, v]) => v !== undefined && v !== '' && !isDateValue(v))
    if (!bad) return
    mkWarn(
      'MK_DATE_VALUE_INVALID',
      {
        component: 'DateInput',
        problem: 'a date prop is not a date in "YYYY-MM-DD" format (or, for month, a "YYYY-MM" month), so it is ignored',
        fix: 'pass dates as "YYYY-MM-DD" with a four-digit year and two-digit month and day (value="2026-12-02"), or "" for no date; for a Temporal.PlainDate, pass plainDate.toString()',
      },
      { prop: bad[0], value: bad[1] },
      { once: warned.current },
    )
  }, [value, min, max, today])

  const [registeredLabel, setHasLabel] = useState(false)
  const [registeredSupporting, setHasSupporting] = useState(false)
  const found = { label: false, supporting: false, anchored: false }
  scanParts(children, found)
  const hasLabel = found.label || registeredLabel
  const hasSupporting = found.supporting || registeredSupporting
  const shownMessage = error ? null : (message ?? native.message)
  const parts = splitTrailing(children)

  const ctx = useMemo<DateInputContextValue>(() => ({ message: shownMessage, labelId, setHasLabel, setHasSupporting }), [shownMessage, labelId])

  // Lo que lee DateInputCalendar. `update` cambia en cada render: se lee de una ref para que el contexto no cambie.
  const latestUpdate = useRef(update)
  latestUpdate.current = update
  const setValue = useCallback((next: string, event: MouseEvent<HTMLButtonElement>) => latestUpdate.current(next, event), [])
  const calendarCtx = useMemo<DateInputCalendarContextValue>(
    () => ({ value: formValue, setValue, min, max, isDateDisabled, locale, today, disabled, labelId, rootRef, anchorName }),
    [formValue, setValue, min, max, isDateDisabled, locale, today, disabled, labelId, anchorName],
  )

  return (
    <DateInputContext value={ctx}>
     <DateInputCalendarContext value={calendarCtx}>
      <TextField
        {...props}
        ref={setRootRef}
        // El ancla de la capa de DateInputCalendar (ADR-0058), solo con la parte: el HTML de siempre no cambia.
        style={found.anchored ? { ...props.style, anchorName } : props.style}
        variant="outlined"
        error={error || message !== null || native.message !== null}
        disabled={disabled}
        className={cx('mk-date-input', className)}
      >
        {!hasLabel && <TextFieldLabel id={labelId}>{label}</TextFieldLabel>}
        <TextFieldInput
          ref={setFieldRef}
          className="mk-date-input-input"
          type="text"
          inputMode="numeric"
          autoComplete={autoComplete}
          spellCheck={false}
          enterKeyHint="done"
          placeholder={hint}
          aria-describedby={hintId}
          aria-required={required || undefined}
          value={shown}
          onChange={handleChange}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) commit(e)
          }}
        />
        {/* El formato, como descripción del campo: el placeholder no se lee siempre. */}
        <span id={hintId} hidden>
          {hint}
        </span>
        {parts.trailing}
        {parts.rest}
        {shownMessage !== null && !hasSupporting && <TextFieldSupporting>{shownMessage}</TextFieldSupporting>}
        {/* El valor en el formulario y la validación nativa (TimeInput, ADR-0042). */}
        <input
          ref={setNativeRef}
          type="text"
          className="mk-date-input-native"
          aria-hidden="true"
          tabIndex={-1}
          name={name}
          form={form}
          required={required}
          disabled={disabled}
          value={formValue}
          onChange={() => {}}
          onInvalid={native.handleInvalid}
          // El foco que llega al control inválido al enviar (lo pone useNativeValidation) pasa al campo.
          onFocus={() => fieldInput.current?.focus()}
        />
      </TextField>
     </DateInputCalendarContext>
    </DateInputContext>
  )
}

// El formato guardado como clave ("month,day,year/") de vuelta a un DateFormat (para saber si el texto era el del
// formato anterior).
function previousFormat(key: string): DateFormat {
  const separator = key.slice(-1) as DateFormat['separator']
  const order = key.slice(0, -1).split(',') as DateFormat['order'][number][]
  return { order, separator }
}

export interface DateInputLabelProps extends TextFieldLabelProps {}

/**
 * The field's label (it floats above the text, as in every text field). Without it, the label is `"Date"`
 * (`label` changes it).
 */
export function DateInputLabel(props: DateInputLabelProps) {
  const ctx = useDateInput('DateInputLabel')
  const { setHasLabel } = ctx
  useLayoutEffect(() => {
    setHasLabel(true)
    return () => setHasLabel(false)
  }, [setHasLabel])
  return <TextFieldLabel id={ctx.labelId} {...props} />
}

export interface DateInputSupportingProps extends TextFieldSupportingProps {}

/**
 * Supporting text below the field (Body Small), the field's description. While the typed date is invalid, or after
 * a failed form submission with the field still invalid, it shows the error message instead (unless the app sets
 * `error`, which keeps this text as its own message).
 */
export function DateInputSupporting({ children, ...props }: DateInputSupportingProps) {
  const ctx = useDateInput('DateInputSupporting')
  const { setHasSupporting } = ctx
  useLayoutEffect(() => {
    setHasSupporting(true)
    return () => setHasSupporting(false)
  }, [setHasSupporting])
  return <TextFieldSupporting {...props}>{ctx.message ?? children}</TextFieldSupporting>
}
