'use client'
// Organismo interactivo (ADR-0003, ADR-0052): el calendario del date picker de Material 3 (el modo `Picker`
// del `DatePicker` de Compose, sin su encabezado), en línea o dentro de un DatePickerDialog. Estado (el valor
// sin controlar, el mes visible, la fecha con la parada de Tab, la vista de años), efectos (foco, reinicio del
// formulario, avisos): todo el módulo es cliente.
//
// - Grilla de APG ("Date Picker Dialog"): `<table role="grid">` nombrada por el mes y año, siempre 6 semanas
//   (el kit, `MaxCalendarRows` de Compose), los días de otros meses vacíos; cada día es un `gridcell` con
//   `aria-selected` y un botón con el nombre completo de la fecha (React Aria), `aria-current="date"` en hoy y
//   `aria-disabled` en las no elegibles, que se enfocan igual (decisión 5). Una sola parada de Tab (foco
//   itinerante por fecha, no por posición en el DOM: cruza meses).
// - Teclado de APG: flechas (día y semana; los costados invertidos en RTL), Inicio y Fin (la semana, con el
//   primer día del idioma), Re Pág y Av Pág (mes; con Mayús, año), Enter y Espacio (el clic del botón). El foco
//   no sale de min/max.
// - Vista de años: el menu button la abre (`aria-expanded`), otra grilla de 3 por fila con el mismo foco
//   itinerante; elegir un año vuelve a los días en el mismo mes; Escape la cierra sin cerrar el diálogo.
// - El mes que cambia por los botones o la vista de años se anuncia en una región viva oculta (React Aria):
//   con el foco en la grilla, el nombre de la celda ya lo dice (decisión 4).
// - Fechas con Temporal (decisión del autor del 2026-12-02, src/internal/date.ts), textos con Intl.
//   HTML del servidor (decisión 6): el marco de alto fijo, sin textos del idioma ni días, con
//   useSyncExternalStore (instantánea del servidor `false`); se llena al hidratar, sin error de hidratación.
// - Formulario: un `<input type="text">` oculto con el valor, como TimeInput (ADR-0042).
// - `variant="docked"` (ADR-0058, entrega A): la tarjeta del docked del kit (360, radio 16, Surface Container High,
//   sin elevación) sin encabezado. La fila de selección de 64 tiene dos selectores (mes al inicio, año al final),
//   cada uno con anterior, un menu button (`aria-expanded`) y siguiente. Los menu buttons abren las listas de meses o
//   de años (`role="listbox"` de APG con foco itinerante en las opciones, como la grilla: flechas, Inicio, Fin, Enter,
//   Espacio, búsqueda por letra; Escape vuelve a los días con el foco en el menu button). En una lista, el otro
//   menu button queda deshabilitado al 38 % y las flechas ocultas. La superficie la pone el calendario porque se usa
//   suelto; una capa que la ponga ella (la de `DateInputCalendar`, entrega B) la anula desde su CSS y pone Cancel y OK
//   debajo, como el `DatePickerDialog` con el modal.
// - Error del navegador (ADR-0054, src/internal/native-validation.ts): al enviar, el `invalid` del input oculto no
//   muestra la burbuja; el `validationMessage` va en una línea de ayuda propia debajo de la grilla (Body Small en
//   Error, la de TimeInput sin TimeInputSupporting), que describe la parada de Tab (el día o el año que recibe el
//   foco). Ni el kit ni Compose dibujan un error del calendario (Compose lo pone en el `supportingText` del modo de
//   texto): no hay borde ni color de error en los días, y tampoco prop `error` ni parte de ayuda. La app que quiere
//   su propio texto usa `setCustomValidity` (inputRef).

import {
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
  type Ref,
} from 'react'
import { FocusRing } from '../../atoms/FocusRing/FocusRing.tsx'
import { Ripple } from '../../atoms/Ripple/Ripple.tsx'
import { StateLayer } from '../../atoms/StateLayer/StateLayer.tsx'
import { ArrowDropDownIcon, CheckIcon, ChevronLeftIcon, ChevronRightIcon } from '../../icons/index.ts'
import {
  addDays,
  addMonths,
  addMonthsToMonth,
  clampDate,
  DEFAULT_MAX,
  DEFAULT_MIN,
  endOfWeek,
  formatFullDate,
  formatMonth,
  formatMonthYear,
  isDateValue,
  isMonthValue,
  isoOf,
  localeFirstDay,
  localToday,
  monthGrid,
  monthNames,
  monthNumberOf,
  monthOf,
  sameDayIn,
  startOfWeek,
  weekdayNames,
  yearOf,
  type DayOfWeek,
} from '../../internal/date.ts'
import { isDevelopment } from '../../internal/dev.ts'
import { mkWarn } from '../../internal/diagnostics.ts'
import { cx } from '../../internal/interactive.tsx'
import { mergeRefs } from '../../internal/merge-refs.ts'
import { useNativeValidation } from '../../internal/native-validation.ts'
import { requireTemporal } from '../../internal/temporal.ts'
import { clientLocale, subscribeToLocale } from '../../internal/time.ts'
import { createTypeahead, typeaheadActive, typeaheadMatch } from '../../internal/typeahead.ts'
import { IconButton } from '../../molecules/IconButton/IconButton.tsx'
import { datePickerStrings } from './strings.ts'

export type { DayOfWeek } from '../../internal/date.ts'

/** The event that changed the value: the click on a day (also from Enter or Space). */
export type DatePickerChangeEvent = MouseEvent<HTMLButtonElement>

/**
 * Why the visible month changed: the previous or next month button, the previous or next year button
 * (`variant="docked"`), a month chosen in the month list (`variant="docked"`), a year chosen in the year view,
 * the keyboard in the grid (an arrow or Page Up/Down past the month), or a new `value` in another month.
 */
export type DatePickerMonthChangeReason =
  | 'previous'
  | 'next'
  | 'previous-year'
  | 'next-year'
  | 'month'
  | 'year'
  | 'keyboard'
  | 'value'

type View = 'day' | 'month' | 'year'
type Pending = 'day' | 'year' | 'list' | 'menu' | 'menu-month' | 'menu-year'

// ¿Ya hidrató? false en el servidor y al hidratar, true después (y en un render solo de cliente).
const hydratedSnapshot = () => true
const serverSnapshot = () => false

const YEARS_PER_ROW = 3
const YEAR_PAGE = 12

export interface DatePickerProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'color' | 'defaultValue' | 'onChange' | 'onInvalid' | 'role'> {
  /**
   * The chosen date, controlled: `"YYYY-MM-DD"` (the value of `<input type="date">`), or `''` for none. Any
   * other text counts as `''` and warns in development (`MK_DATE_VALUE_INVALID`).
   */
  value?: string | undefined
  /** The initial date when uncontrolled, and the one `form.reset()` restores. Defaults to `''`. */
  defaultValue?: string | undefined
  /** A day was chosen: the new value (`"YYYY-MM-DD"`) and the click event. Not called by `form.reset()`. */
  onValueChange?: ((value: string, event: DatePickerChangeEvent) => void) | undefined
  /**
   * The visible month, controlled: `"YYYY-MM"`. Without it, the calendar keeps its own: the month of `value`,
   * else `defaultMonth`, else the month of `today`.
   */
  month?: string | undefined
  /** The initial visible month when `month` is not controlled (`"YYYY-MM"`). */
  defaultMonth?: string | undefined
  /** The visible month changed (`"YYYY-MM"`) and why. Useful to load the busy days of that month. */
  onMonthChange?: ((month: string, reason: DatePickerMonthChangeReason) => void) | undefined
  /** The first date that can be chosen (`"YYYY-MM-DD"`, like `<input type="date" min>`). Defaults to `"1900-01-01"`. */
  min?: string | undefined
  /** The last date that can be chosen (`"YYYY-MM-DD"`). Defaults to `"2100-12-31"`. */
  max?: string | undefined
  /**
   * Days that cannot be chosen inside `min`–`max` (weekends, holidays, busy days): return `true` for them.
   * They stay reachable with the arrow keys, marked `aria-disabled`. Called for every visible day: keep it cheap.
   */
  isDateDisabled?: ((date: string) => boolean) | undefined
  /**
   * The first day of the week. Without it, the one of `locale` (`Intl.Locale.prototype.getWeekInfo`), or
   * Monday when the browser does not tell.
   */
  firstDayOfWeek?: DayOfWeek | undefined
  /**
   * BCP 47 language tag (`"en-US"`, `"es-AR"`) for the month and day names (`Intl`, Gregorian calendar,
   * digits `0`–`9`). Without it, the browser's language. The names are written once the page has
   * hydrated: server HTML has the frame of the calendar only.
   */
  locale?: string | undefined
  /**
   * Today's date (`"YYYY-MM-DD"`), outlined in the grid. Defaults to today in the time zone of the browser,
   * known once the page has hydrated. Pass it when the app keeps its own time zone for the user.
   */
  today?: string | undefined
  /** Disabled: no day, button or year can be focused or chosen, and the value is not submitted. */
  disabled?: boolean | undefined
  /**
   * A date is required to submit the form (native validation of the hidden input). Submitting without one
   * shows the browser's message below the grid, not the browser's bubble (see `onInvalid`).
   */
  required?: boolean | undefined
  /** The name the value (`"YYYY-MM-DD"`) is submitted under. */
  name?: string | undefined
  /** The `id` of the `<form>` the value belongs to, when the calendar is outside it. */
  form?: string | undefined
  /**
   * The hidden native `<input>` failed validation (the form was submitted without a date). Called first; the
   * calendar then shows the browser's `validationMessage` in a line below the grid (error color, the
   * description of the focusable day) instead of the browser's bubble, and moves focus to the grid when it is
   * the first invalid field of the form. The message goes away once a date is chosen, and on `form.reset()`.
   * For your own text, call `setCustomValidity` on `inputRef`.
   */
  onInvalid?: ((event: FormEvent<HTMLInputElement>) => void) | undefined
  /**
   * Ref to the hidden native `<input>` that takes part in the form (its value is the `"YYYY-MM-DD"` text), for
   * its validity API (`setCustomValidity`, `validity`, `reportValidity`).
   */
  inputRef?: Ref<HTMLInputElement> | undefined
  /** Name of the previous month button. Defaults to `"Previous month"`. */
  previousMonthLabel?: string | undefined
  /** Name of the next month button. Defaults to `"Next month"`. */
  nextMonthLabel?: string | undefined
  /** Name of the year grid, or of the year list with `variant="docked"`. Defaults to `"Years"`. */
  yearsLabel?: string | undefined
  /**
   * Where the calendar goes, as Material names it:
   * - `"modal"`: the calendar of the modal date picker, with no surface of its own: inline, or inside a
   *   `DatePickerDialog`. A month and year button opens a year grid.
   * - `"docked"`: the calendar of the docked date picker (desktop), on its own card (360 px, 16 px corners,
   *   Surface Container High, no shadow). A month selector and a year selector, each with its previous and
   *   next buttons and a button that opens a scrolling list of months or years (`role="listbox"`).
   *
   * Value, limits, keyboard in the grid and locale work the same in both. Defaults to `"modal"`.
   */
  variant?: 'modal' | 'docked' | undefined
  /** Name of the previous year button (`variant="docked"`). Defaults to `"Previous year"`. */
  previousYearLabel?: string | undefined
  /** Name of the next year button (`variant="docked"`). Defaults to `"Next year"`. */
  nextYearLabel?: string | undefined
  /** Name of the month list (`variant="docked"`). Defaults to `"Months"`. */
  monthsLabel?: string | undefined
  /**
   * Name of the button that opens the month list (`variant="docked"`), from the short month name it shows.
   * Keep that text at the start of the name, so speech input finds it. Defaults to `` (month) => `${month}, choose month` ``.
   */
  formatMonthMenuLabel?: ((month: string) => string) | undefined
  /**
   * Name of the button that opens the year list (`variant="docked"`), from the year it shows. Defaults to
   * `` (year) => `${year}, choose year` ``.
   */
  formatYearMenuLabel?: ((year: string) => string) | undefined
  /** Ref to the container (`role="group"`). */
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * Material 3 date picker calendar (Compose `DatePicker` in picker mode, without its header): a month grid
 * with the previous and next month buttons and a month and year button that opens a year grid. Inline in a
 * page or a form, or inside a `DatePickerDialog` with Cancel and OK. It submits with `name` in a `<form>` as
 * `"YYYY-MM-DD"`, like `<input type="date">`.
 *
 * ```tsx
 * const [date, setDate] = useState('')
 *
 * <DatePicker aria-label="Delivery date" value={date} onValueChange={setDate} min="2026-01-01" />
 * ```
 *
 * - **Keyboard** (the date grid of WAI-ARIA APG): one Tab stop in the grid. Arrow keys move by day and week,
 *   Home and End go to the start and end of the week, Page Up and Page Down to the previous and next month
 *   (with Shift, year), Enter and Space choose. Focus stays within `min`–`max`.
 * - **Screen readers:** each day is named by its full date; today has `aria-current="date"`; the chosen day
 *   is `aria-selected`; a month changed with the buttons or the year view is announced.
 * - Dates use `Temporal` (Chrome 144, Firefox 139, Safari 27.3 or later): without it the calendar throws a
 *   `MatekitError` with code `MK_TEMPORAL_UNAVAILABLE` once it hydrates. Server HTML does not need it.
 * - Native props, `className`, `style` and `ref` go to the container (`role="group"`): name it with
 *   `aria-label` or `aria-labelledby` when it is inline (inside `DatePickerDialog`, the dialog names it).
 * - `variant="docked"` is the calendar of the docked date picker on its own card, with month and year selectors
 *   and lists of months and years: in those lists, arrow keys, Home and End move, Enter and Space choose, typing
 *   jumps to a name, and Escape goes back to the days.
 */
export function DatePicker({
  value: controlledValue,
  defaultValue = '',
  onValueChange,
  month: controlledMonth,
  defaultMonth,
  onMonthChange,
  min,
  max,
  isDateDisabled,
  firstDayOfWeek,
  locale,
  today: todayProp,
  disabled = false,
  required = false,
  name,
  form,
  onInvalid,
  inputRef,
  previousMonthLabel = datePickerStrings.previousMonthLabel,
  nextMonthLabel = datePickerStrings.nextMonthLabel,
  yearsLabel = datePickerStrings.yearsLabel,
  variant = 'modal',
  previousYearLabel = datePickerStrings.previousYearLabel,
  nextYearLabel = datePickerStrings.nextYearLabel,
  monthsLabel = datePickerStrings.monthsLabel,
  formatMonthMenuLabel = datePickerStrings.formatMonthMenuLabel,
  formatYearMenuLabel = datePickerStrings.formatYearMenuLabel,
  className,
  ref,
  ...props
}: DatePickerProps) {
  const id = useId()
  const monthLabelId = `${id}month`
  const yearsId = `${id}years`
  const monthsId = `${id}months`
  const docked = variant === 'docked'

  // Después de hidratar (o en un render solo de cliente): recién ahí hay idioma, hoy y Temporal.
  const hydrated = useSyncExternalStore(subscribeToLocale, hydratedSnapshot, serverSnapshot)
  if (hydrated) requireTemporal('DatePicker')
  const browserLocale = useSyncExternalStore(subscribeToLocale, clientLocale, () => undefined)
  const resolvedLocale = hydrated ? (locale ?? browserLocale ?? 'en-US') : undefined

  // Límites y hoy (las props inválidas se ignoran y avisan, abajo).
  const lo = min !== undefined && isDateValue(min) ? min : DEFAULT_MIN
  const hiRaw = max !== undefined && isDateValue(max) ? max : DEFAULT_MAX
  const hi = hiRaw < lo ? lo : hiRaw
  const today = todayProp !== undefined && isDateValue(todayProp) ? todayProp : hydrated ? localToday() : undefined
  const firstDay = firstDayOfWeek ? isoOf(firstDayOfWeek) : resolvedLocale ? localeFirstDay(resolvedLocale) : 1

  // Valor controlado o no; el del formulario es '' si el de la app no es una fecha.
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue)
  const controlled = controlledValue !== undefined
  const value = controlled ? controlledValue : uncontrolledValue
  const formValue = isDateValue(value) ? value : ''

  // Mes visible: el controlado; si no, el propio, que sigue al valor cuando el valor cambia a otro mes (se
  // ajusta en el render, como TimeInput); si no hay ninguno, el de hoy (solo en el cliente).
  const monthIsControlled = controlledMonth !== undefined && isMonthValue(controlledMonth)
  const [ownMonth, setOwnMonth] = useState<string | null>(() =>
    defaultMonth !== undefined && isMonthValue(defaultMonth) ? defaultMonth : formValue ? monthOf(formValue) : null,
  )
  const [syncedValue, setSyncedValue] = useState(formValue)
  let shownOwnMonth = ownMonth
  if (syncedValue !== formValue) {
    setSyncedValue(formValue)
    if (formValue && monthOf(formValue) !== ownMonth) {
      shownOwnMonth = monthOf(formValue)
      setOwnMonth(shownOwnMonth)
    }
  }
  const loMonth = monthOf(lo)
  const hiMonth = monthOf(hi)
  const rawMonth = monthIsControlled ? controlledMonth : (shownOwnMonth ?? (today ? monthOf(today) : null))
  const visibleMonth = rawMonth === null ? null : rawMonth < loMonth ? loMonth : rawMonth > hiMonth ? hiMonth : rawMonth

  const [view, setView] = useState<View>('day')
  // La fecha con la parada de Tab (la que se movió con el teclado o se eligió); null hasta entonces.
  const [focused, setFocused] = useState<string | null>(null)
  const [focusedYear, setFocusedYear] = useState<number | null>(null)
  // El mes (1–12) con la parada de Tab en la lista de meses del docked.
  const [focusedMonthNumber, setFocusedMonthNumber] = useState<number | null>(null)
  const [announcement, setAnnouncement] = useState('')
  // Lo que hay que enfocar después del render: la parada de la grilla, la del año (grilla del modal), la de la
  // lista del docked, o un menu button.
  const pendingFocus = useRef<Pending | null>(null)
  const typeahead = useRef(createTypeahead())

  const rootRef = useRef<HTMLDivElement | null>(null)
  const nativeRef = useRef<HTMLInputElement | null>(null)
  const setRootRef = useMemo(() => mergeRefs<HTMLDivElement>(rootRef, ref), [ref])
  const setNativeRef = useMemo(() => mergeRefs<HTMLInputElement>(nativeRef, inputRef), [inputRef])

  // El error del navegador (ADR-0054): una línea propia que describe la parada de Tab.
  const native = useNativeValidation(nativeRef, { onInvalid, form })
  const errorLineId = native.message !== null ? `${id}error` : undefined

  const selectable = (date: string) => date >= lo && date <= hi && !isDateDisabled?.(date)

  // La parada de Tab de la grilla: la enfocada, la elegida, hoy o el 1 del mes visible, dentro de min/max.
  let stop: string | null = null
  if (visibleMonth && hydrated) {
    const inMonth = (date: string | null | undefined) => (date && monthOf(date) === visibleMonth ? date : null)
    stop = clampDate(inMonth(focused) ?? inMonth(formValue) ?? inMonth(today) ?? `${visibleMonth}-01`, lo, hi)
  }
  const visibleYear = visibleMonth ? yearOf(visibleMonth) : null
  const yearStop = focusedYear ?? visibleYear

  const changeMonth = (next: string, reason: DatePickerMonthChangeReason) => {
    const clamped = next < loMonth ? loMonth : next > hiMonth ? hiMonth : next
    if (clamped === visibleMonth) return
    if (!monthIsControlled) setOwnMonth(clamped)
    // Se anuncia lo que cambia sin el foco en la grilla (botones y listas); el teclado de la grilla ya lo dice.
    if (reason !== 'keyboard' && reason !== 'value' && resolvedLocale) {
      setAnnouncement(formatMonthYear(resolvedLocale, clamped))
    }
    onMonthChange?.(clamped, reason)
  }

  const stepMonth = (delta: 1 | -1) => {
    if (!visibleMonth || disabled) return
    const next = addMonthsToMonth(visibleMonth, delta)
    if (next < loMonth || next > hiMonth) return
    if (stop) setFocused(clampDate(sameDayIn(stop, next), lo, hi))
    changeMonth(next, delta < 0 ? 'previous' : 'next')
  }

  // El mismo mes de otro año (docked), recortado a min/max como al elegir un año.
  const moveToMonth = (target: string, reason: DatePickerMonthChangeReason) => {
    const clamped = target < loMonth ? loMonth : target > hiMonth ? hiMonth : target
    if (stop) setFocused(clampDate(sameDayIn(stop, clamped), lo, hi))
    changeMonth(clamped, reason)
  }
  const stepYear = (delta: 1 | -1) => {
    if (!visibleMonth || disabled) return
    const year = yearOf(visibleMonth) + delta
    if (year < yearOf(lo) || year > yearOf(hi)) return
    moveToMonth(formatMonth(year, monthNumberOf(visibleMonth)), delta < 0 ? 'previous-year' : 'next-year')
  }

  const choose = (date: string, event: DatePickerChangeEvent) => {
    if (disabled || !selectable(date)) return
    setFocused(date)
    if (date === formValue) return
    if (!controlled) setUncontrolledValue(date)
    onValueChange?.(date, event)
  }

  const isRtl = (el: Element) => getComputedStyle(el).direction === 'rtl'

  const handleGridKeyDown = (e: KeyboardEvent<HTMLTableElement>) => {
    if (!stop || disabled || e.altKey || e.ctrlKey || e.metaKey) return
    const rtl = isRtl(e.currentTarget)
    let next: string | null = null
    switch (e.key) {
      case 'ArrowLeft':
        next = addDays(stop, rtl ? 1 : -1)
        break
      case 'ArrowRight':
        next = addDays(stop, rtl ? -1 : 1)
        break
      case 'ArrowUp':
        next = addDays(stop, -7)
        break
      case 'ArrowDown':
        next = addDays(stop, 7)
        break
      case 'Home':
        next = startOfWeek(stop, firstDay)
        break
      case 'End':
        next = endOfWeek(stop, firstDay)
        break
      case 'PageUp':
        next = addMonths(stop, e.shiftKey ? -12 : -1)
        break
      case 'PageDown':
        next = addMonths(stop, e.shiftKey ? 12 : 1)
        break
      default:
        return
    }
    e.preventDefault()
    next = clampDate(next, lo, hi)
    setFocused(next)
    pendingFocus.current = 'day'
    if (monthOf(next) !== visibleMonth) changeMonth(monthOf(next), 'keyboard')
  }

  // Vista de años.
  const minYear = yearOf(lo)
  const maxYear = yearOf(hi)
  const openYears = () => {
    if (disabled || !visibleYear) return
    if (view === 'year') {
      setView('day')
      return
    }
    setFocusedYear(visibleYear)
    setView('year')
    pendingFocus.current = 'year'
  }
  const chooseYear = (year: number) => {
    if (disabled || !visibleMonth) return
    setView('day')
    pendingFocus.current = 'day'
    moveToMonth(formatMonth(year, monthNumberOf(visibleMonth)), 'year')
  }
  const handleYearsKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (yearStop === null || disabled || e.altKey || e.ctrlKey || e.metaKey) return
    if (e.key === 'Escape') {
      // Cierra la vista de años y no el diálogo que la contenga.
      e.preventDefault()
      e.stopPropagation()
      setView('day')
      pendingFocus.current = 'menu'
      return
    }
    const rtl = isRtl(e.currentTarget)
    const column = (yearStop - minYear) % YEARS_PER_ROW
    let next: number
    switch (e.key) {
      case 'ArrowLeft':
        next = yearStop + (rtl ? 1 : -1)
        break
      case 'ArrowRight':
        next = yearStop + (rtl ? -1 : 1)
        break
      case 'ArrowUp':
        next = yearStop - YEARS_PER_ROW
        break
      case 'ArrowDown':
        next = yearStop + YEARS_PER_ROW
        break
      case 'Home':
        next = yearStop - column
        break
      case 'End':
        next = yearStop - column + YEARS_PER_ROW - 1
        break
      case 'PageUp':
        next = yearStop - YEAR_PAGE
        break
      case 'PageDown':
        next = yearStop + YEAR_PAGE
        break
      default:
        return
    }
    e.preventDefault()
    setFocusedYear(Math.min(maxYear, Math.max(minYear, next)))
    pendingFocus.current = 'year'
  }

  // --- Listas del docked (meses y años) ---
  const visibleMonthNumber = visibleMonth ? monthNumberOf(visibleMonth) : null
  // Un mes de la lista no se elige si queda fuera de min/max o si todos sus días del rango son no elegibles
  // (isDateDisabled, llamado solo con la lista de meses abierta: hasta 366 llamadas).
  const monthDisabled = (month: number) => {
    if (visibleYear === null) return true
    const target = formatMonth(visibleYear, month)
    if (target < loMonth || target > hiMonth) return true
    if (!isDateDisabled) return false
    for (let date = clampDate(`${target}-01`, lo, hi); monthOf(date) === target && date <= hi; date = addDays(date, 1)) {
      if (!isDateDisabled(date)) return false
    }
    return true
  }
  const openList = (kind: 'month' | 'year') => {
    if (disabled || !visibleMonth) return
    if (view === kind) {
      setView('day')
      return
    }
    if (kind === 'month') setFocusedMonthNumber(monthNumberOf(visibleMonth))
    else setFocusedYear(yearOf(visibleMonth))
    typeahead.current = createTypeahead()
    setView(kind)
    pendingFocus.current = 'list'
  }
  const chooseMonth = (month: number) => {
    if (disabled || visibleYear === null || monthDisabled(month)) return
    setView('day')
    pendingFocus.current = 'day'
    moveToMonth(formatMonth(visibleYear, month), 'month')
  }
  const handleListKeyDown = (e: KeyboardEvent<HTMLUListElement>, values: number[], current: number, texts: string[]) => {
    if (disabled || e.altKey || e.ctrlKey || e.metaKey || (view !== 'month' && view !== 'year')) return
    const kind = view
    const choose = (value: number) => (kind === 'month' ? chooseMonth(value) : chooseYear(value))
    const index = Math.max(0, values.indexOf(current))
    let next: number | null = null
    switch (e.key) {
      case 'Escape':
        // Vuelve a los días y no cierra la capa que contenga al calendario.
        e.preventDefault()
        e.stopPropagation()
        setView('day')
        pendingFocus.current = kind === 'month' ? 'menu-month' : 'menu-year'
        return
      case 'ArrowDown':
        next = Math.min(values.length - 1, index + 1)
        break
      case 'ArrowUp':
        next = Math.max(0, index - 1)
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = values.length - 1
        break
      case 'Enter':
        e.preventDefault()
        choose(current)
        return
      default: {
        // Espacio elige, salvo en medio de una búsqueda por letra (APG listbox).
        if (e.key === ' ' && !typeaheadActive(typeahead.current)) {
          e.preventDefault()
          choose(current)
          return
        }
        if (e.key.length !== 1) return
        e.preventDefault()
        const found = typeaheadMatch(typeahead.current, e.key, texts, index)
        if (found < 0) return
        next = found
      }
    }
    if (e.key.length !== 1) {
      e.preventDefault()
      typeahead.current = createTypeahead()
    }
    const value = values[next]
    if (value === undefined) return
    if (kind === 'month') setFocusedMonthNumber(value)
    else setFocusedYear(value)
    pendingFocus.current = 'list'
  }

  // El foco pedido por el teclado o por un cambio de vista, después del render. La vista de años se desplaza
  // para dejar el año enfocado en el medio (sin desplazar la página: `preventScroll`).
  useLayoutEffect(() => {
    const target = pendingFocus.current
    if (!target) return
    pendingFocus.current = null
    const root = rootRef.current
    if (!root) return
    if (target === 'day') root.querySelector<HTMLElement>('.mk-date-picker-day[tabindex="0"]')?.focus()
    else if (target === 'menu') root.querySelector<HTMLElement>('.mk-date-picker-menu-button')?.focus()
    else if (target === 'menu-month' || target === 'menu-year') {
      root.querySelector<HTMLElement>(`.mk-date-picker-menu-button[data-part="${target === 'menu-month' ? 'month' : 'year'}"]`)?.focus()
    } else {
      // La parada de la grilla de años (modal) o de la lista (docked), en el medio de su contenedor si no se veía.
      const list = target === 'list'
      const year = root.querySelector<HTMLElement>(list ? '.mk-date-picker-list-item[tabindex="0"]' : '.mk-date-picker-year[tabindex="0"]')
      const scroller = root.querySelector<HTMLElement>(list ? '.mk-date-picker-list' : '.mk-date-picker-years')
      if (year && scroller) {
        const top = year.offsetTop - scroller.offsetTop - (scroller.clientHeight - year.offsetHeight) / 2
        const wanted = Math.max(0, top)
        if (year.offsetTop - scroller.offsetTop < scroller.scrollTop || year.offsetTop - scroller.offsetTop + year.offsetHeight > scroller.scrollTop + scroller.clientHeight) {
          scroller.scrollTop = wanted
        }
        year.focus({ preventScroll: true })
      }
    }
  })

  // form.reset(): el evento llega antes del reinicio; se espera a que el navegador termine (TimeInput).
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
        if (native) native.value = isControlled ? current : isDateValue(initial) ? initial : ''
      })
    }
    owner.addEventListener('reset', onReset)
    return () => owner.removeEventListener('reset', onReset)
  }, [form])

  // Props de fecha que no son fechas (MK_DATE_VALUE_INVALID): se ignoran, pero son un error de la app.
  const warned = useRef({})
  useEffect(() => {
    if (!isDevelopment()) return
    const bad = (
      [
        ['value', value],
        ['min', min],
        ['max', max],
        ['today', todayProp],
      ] as const
    ).find(([, v]) => v !== undefined && v !== '' && !isDateValue(v))
    const badMonth = ([['month', controlledMonth], ['defaultMonth', defaultMonth]] as const).find(
      ([, v]) => v !== undefined && !isMonthValue(v),
    )
    const found = bad ?? badMonth
    if (!found) return
    mkWarn(
      'MK_DATE_VALUE_INVALID',
      {
        component: 'DatePicker',
        problem: 'a date prop is not a date in "YYYY-MM-DD" format (or, for month, a "YYYY-MM" month), so it is ignored',
        fix: 'pass dates as "YYYY-MM-DD" with a four-digit year and two-digit month and day (value="2026-12-02"), or "" for no date; for a Temporal.PlainDate, pass plainDate.toString()',
      },
      { prop: found[0], value: found[1] },
      { once: warned.current },
    )
  }, [value, min, max, todayProp, controlledMonth, defaultMonth])

  // Textos del idioma (solo después de hidratar).
  const weekdays = useMemo(() => {
    if (!resolvedLocale) return null
    const narrow = weekdayNames(resolvedLocale, 'narrow')
    const long = weekdayNames(resolvedLocale, 'long')
    return Array.from({ length: 7 }, (_, i) => {
      const iso = ((firstDay - 1 + i) % 7) + 1
      return { narrow: narrow[iso - 1] ?? '', long: long[iso - 1] ?? '' }
    })
  }, [resolvedLocale, firstDay])
  const monthLabel = resolvedLocale && visibleMonth ? formatMonthYear(resolvedLocale, visibleMonth) : ''
  const weeks = hydrated && visibleMonth ? monthGrid(visibleMonth, firstDay) : null
  const shortMonths = useMemo(() => (docked && resolvedLocale ? monthNames(resolvedLocale, 'short') : null), [docked, resolvedLocale])
  const longMonths = useMemo(() => (docked && resolvedLocale ? monthNames(resolvedLocale, 'long') : null), [docked, resolvedLocale])

  const previousDisabled = disabled || !visibleMonth || visibleMonth <= loMonth
  const nextDisabled = disabled || !visibleMonth || visibleMonth >= hiMonth

  const dayGrid = (
    <table
      className="mk-date-picker-grid"
      role="grid"
      // En el docked los menu buttons dicen "Dec" y "2026": la grilla se nombra con el mes y año completos.
      aria-labelledby={docked ? undefined : monthLabelId}
      aria-label={docked ? monthLabel || undefined : undefined}
      onKeyDown={handleGridKeyDown}
    >
      {/* Roles explícitos: las filas se dibujan como grillas de CSS (date-picker.css) y un `display` que no es
          de tabla puede quitar los roles implícitos en algún motor. */}
      <thead aria-hidden="true">
        <tr>
          {Array.from({ length: 7 }, (_, i) => (
            <th key={i} scope="col" role="columnheader" abbr={weekdays?.[i]?.long}>
              {weekdays?.[i]?.narrow}
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup">
        {Array.from({ length: 6 }, (_, w) => (
          <tr key={w} role="row">
            {Array.from({ length: 7 }, (_, d) => {
              const cell = weeks?.[w]?.[d]
              if (!cell || !cell.date || !resolvedLocale) return <td key={d} role="gridcell" />
              const date = cell.date
              const isSelected = date === formValue
              const isToday = date === today
              const canChoose = selectable(date)
              return (
                <td key={d} role="gridcell" aria-selected={isSelected || undefined}>
                  <button
                    type="button"
                    className="mk-date-picker-day"
                    data-date={date}
                    data-selected={isSelected || undefined}
                    data-today={isToday || undefined}
                    tabIndex={date === stop ? 0 : -1}
                    // Entra con el foco al abrir un DatePickerDialog (useModalDialog).
                    data-autofocus={date === stop ? '' : undefined}
                    // El error del navegador describe solo la parada: no se repite en cada día al moverse.
                    aria-describedby={date === stop ? errorLineId : undefined}
                    aria-label={formatFullDate(resolvedLocale, date)}
                    aria-current={isToday ? 'date' : undefined}
                    aria-disabled={!canChoose || undefined}
                    disabled={disabled}
                    onClick={(e) => choose(date, e)}
                    onFocus={() => {
                      if (date !== focused) setFocused(date)
                    }}
                  >
                    <StateLayer />
                    <Ripple />
                    <FocusRing />
                    {cell.day}
                  </button>
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )

  const yearRows: number[][] = []
  if (view === 'year' && !docked) {
    for (let y = minYear; y <= maxYear; y += YEARS_PER_ROW) {
      yearRows.push(Array.from({ length: Math.min(YEARS_PER_ROW, maxYear - y + 1) }, (_, i) => y + i))
    }
  }
  const currentYear = today ? yearOf(today) : null

  const yearGrid = (
    <div id={yearsId} className="mk-date-picker-years" role="grid" aria-label={yearsLabel} onKeyDown={handleYearsKeyDown}>
      {yearRows.map((row) => (
        <div key={row[0]} role="row" className="mk-date-picker-year-row">
          {row.map((year) => (
            <div key={year} role="gridcell" aria-selected={year === visibleYear || undefined}>
              <button
                type="button"
                className="mk-date-picker-year"
                data-selected={year === visibleYear || undefined}
                data-current={year === currentYear || undefined}
                tabIndex={year === yearStop ? 0 : -1}
                aria-describedby={year === yearStop ? errorLineId : undefined}
                aria-current={year === currentYear ? 'date' : undefined}
                disabled={disabled}
                onClick={() => chooseYear(year)}
                onFocus={() => {
                  if (year !== focusedYear) setFocusedYear(year)
                }}
              >
                <StateLayer />
                <Ripple />
                <FocusRing />
                {year}
              </button>
            </div>
          ))}
        </div>
      ))}
    </div>
  )

  // --- Docked: las listas de meses y de años (APG listbox, foco itinerante en las opciones) ---
  const renderList = (kind: 'month' | 'year') => {
    const values =
      kind === 'month'
        ? Array.from({ length: 12 }, (_, i) => i + 1)
        : Array.from({ length: maxYear - minYear + 1 }, (_, i) => minYear + i)
    const texts = values.map((v) => (kind === 'month' ? (longMonths?.[v - 1] ?? '') : String(v)))
    const selectedValue = kind === 'month' ? visibleMonthNumber : visibleYear
    const current = (kind === 'month' ? focusedMonthNumber : focusedYear) ?? selectedValue ?? values[0]!
    return (
      <ul
        id={kind === 'month' ? monthsId : yearsId}
        className="mk-date-picker-list"
        role="listbox"
        aria-label={kind === 'month' ? monthsLabel : yearsLabel}
        onKeyDown={(e) => handleListKeyDown(e, values, current, texts)}
      >
        {values.map((value, i) => {
          const isSelected = value === selectedValue
          const isDisabled = kind === 'month' && monthDisabled(value)
          return (
            <li
              key={value}
              className="mk-date-picker-list-item"
              role="option"
              aria-selected={isSelected}
              aria-disabled={isDisabled || undefined}
              tabIndex={value === current ? 0 : -1}
              aria-describedby={value === current ? errorLineId : undefined}
              onClick={() => (kind === 'month' ? chooseMonth(value) : chooseYear(value))}
              onFocus={() => {
                if (kind === 'month' && value !== focusedMonthNumber) setFocusedMonthNumber(value)
                if (kind === 'year' && value !== focusedYear) setFocusedYear(value)
              }}
            >
              <StateLayer />
              <Ripple />
              <FocusRing />
              <span className="mk-date-picker-list-item-leading">{isSelected && <CheckIcon />}</span>
              <span className="mk-date-picker-list-item-text">{texts[i]}</span>
            </li>
          )
        })}
      </ul>
    )
  }

  // --- Docked: un selector (anterior, menu button, siguiente) ---
  const selector = (kind: 'month' | 'year') => {
    const text =
      kind === 'month'
        ? (shortMonths && visibleMonthNumber !== null ? (shortMonths[visibleMonthNumber - 1] ?? '') : '')
        : resolvedLocale && visibleYear !== null
          ? String(visibleYear)
          : ''
    const expanded = view === kind
    const previousOff = kind === 'month' ? previousDisabled : disabled || visibleYear === null || visibleYear <= minYear
    const nextOff = kind === 'month' ? nextDisabled : disabled || visibleYear === null || visibleYear >= maxYear
    return (
      <div className="mk-date-picker-selector" data-part={kind}>
        <IconButton
          label={kind === 'month' ? previousMonthLabel : previousYearLabel}
          className={kind === 'month' ? 'mk-date-picker-previous' : 'mk-date-picker-previous-year'}
          aria-disabled={previousOff || undefined}
          disabled={disabled}
          onClick={() => (kind === 'month' ? stepMonth(-1) : stepYear(-1))}
        >
          <ChevronLeftIcon />
        </IconButton>
        <button
          type="button"
          className="mk-date-picker-menu-button"
          data-part={kind}
          aria-label={text ? (kind === 'month' ? formatMonthMenuLabel(text) : formatYearMenuLabel(text)) : undefined}
          aria-expanded={expanded}
          aria-controls={expanded ? (kind === 'month' ? monthsId : yearsId) : undefined}
          // En la lista del otro selector, este queda inactivo (el kit lo dibuja como texto al 38 %).
          disabled={disabled || (view !== 'day' && !expanded)}
          onClick={() => openList(kind)}
        >
          <StateLayer />
          <Ripple />
          <FocusRing />
          <span className="mk-date-picker-menu-text">{text}</span>
          <ArrowDropDownIcon />
        </button>
        <IconButton
          label={kind === 'month' ? nextMonthLabel : nextYearLabel}
          className={kind === 'month' ? 'mk-date-picker-next' : 'mk-date-picker-next-year'}
          aria-disabled={nextOff || undefined}
          disabled={disabled}
          onClick={() => (kind === 'month' ? stepMonth(1) : stepYear(1))}
        >
          <ChevronRightIcon />
        </IconButton>
      </div>
    )
  }

  const modalHeader = (
    <div className="mk-date-picker-header">
        <button
          type="button"
          className="mk-date-picker-menu-button"
          aria-expanded={view === 'year'}
          aria-controls={view === 'year' ? yearsId : undefined}
          disabled={disabled}
          onClick={openYears}
        >
          <StateLayer />
          <Ripple />
          <FocusRing />
          <span id={monthLabelId} className="mk-date-picker-month-label">
            {monthLabel}
          </span>
          <ArrowDropDownIcon />
        </button>
        <div className="mk-date-picker-nav">
          <IconButton
            label={previousMonthLabel}
            className="mk-date-picker-previous"
            aria-disabled={previousDisabled || undefined}
            disabled={disabled}
            onClick={() => stepMonth(-1)}
          >
            <ChevronLeftIcon />
          </IconButton>
          <IconButton
            label={nextMonthLabel}
            className="mk-date-picker-next"
            aria-disabled={nextDisabled || undefined}
            disabled={disabled}
            onClick={() => stepMonth(1)}
          >
            <ChevronRightIcon />
          </IconButton>
        </div>
    </div>
  )

  return (
    <div
      {...props}
      ref={setRootRef}
      role="group"
      className={cx('mk-date-picker', className)}
      data-variant={variant}
      data-view={view}
      data-error={errorLineId ? true : undefined}
      data-disabled={disabled || undefined}
    >
      {docked ? (
        <div className="mk-date-picker-header">
          {selector('month')}
          {selector('year')}
        </div>
      ) : (
        modalHeader
      )}
      {view === 'day' ? dayGrid : docked ? renderList(view) : yearGrid}
      {errorLineId && (
        <div id={errorLineId} className="mk-date-picker-supporting">
          {native.message}
        </div>
      )}
      <div className="mk-date-picker-announcer" aria-live="polite">
        {announcement}
      </div>
      {/* El valor en el formulario y la validación nativa (TimeInput, ADR-0042). */}
      <input
        ref={setNativeRef}
        type="text"
        className="mk-date-picker-native"
        aria-hidden="true"
        tabIndex={-1}
        name={name}
        form={form}
        required={required}
        disabled={disabled}
        value={formValue}
        onChange={() => {}}
        onInvalid={native.handleInvalid}
        // El foco que llega al control inválido al enviar (lo pone useNativeValidation) pasa a la parada de la grilla.
        onFocus={() =>
          rootRef.current
            ?.querySelector<HTMLElement>('.mk-date-picker-day[tabindex="0"], .mk-date-picker-year[tabindex="0"], .mk-date-picker-list-item[tabindex="0"]')
            ?.focus()
        }
      />
    </div>
  )
}
