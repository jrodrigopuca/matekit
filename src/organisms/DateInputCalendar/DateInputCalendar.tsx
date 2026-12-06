'use client'
// Organismo interactivo (ADR-0003, ADR-0058, entrega B): el botón de calendario al final del DateInput y la capa que
// abre. Estado (abierto, el borrador, la presentación), efectos (popover, foco, clic afuera) y contexto (el campo):
// todo el módulo es cliente.
//
// - Parte del DateInput (no un componente aparte): el DateInput es una molécula y no puede importar este organismo
//   (ADR-0002), así que este módulo se registra al cargarse (registerDateInputTrailingPart) y el DateInput lo pone en
//   el DOM justo después del input, como a DateInputTrailing (splitTrailing), escrito en el orden que sea. Del campo
//   lee por DateInputCalendarContext el valor, los límites, el idioma, el nombre y el ancla.
// - Docked (ventana media o más grande): una capa no modal (`role="dialog"`, `popover="manual"` como Menu y Tooltip,
//   ADR-0007 y ADR-0021) anclada al contenedor del campo con CSS anchor positioning, o con placeNextTo sin él
//   (src/internal/anchor-position.ts). La capa es la tarjeta del kit: anula la superficie del DatePicker docked y pone
//   Cancel y OK debajo, solo en la vista de días (date-input-calendar.css).
// - Compacta (menos de 600 de ancho o de 480 de alto, los cortes de Dialog view="auto" y del NavigationSuite): el mismo
//   botón abre un DatePickerDialog modal con el calendario `modal`, su encabezado, Cancel y OK. Se decide al abrir,
//   con matchMedia sobre los mismos cortes en rem que el CSS: la capa abierta no cambia de forma a mitad de camino.
// - Borrador: el calendario edita un borrador que arranca en el valor del campo; OK lo pasa al campo
//   (onValueChange con el clic) y cierra; Cancel, Escape, un clic afuera o salir con Tab cierran sin cambiarlo.
// - Foco (APG Date Picker Dialog): al abrir, a la fecha elegida o a hoy (la parada de Tab de la grilla); al cerrar,
//   de vuelta al botón, salvo que la persona haya llevado el foco a otro lado (Tab fuera de la capa, o un clic en otro
//   control), que se respeta.
// - Abierto controlado o no con motivo (useOpenState, ADR-0034): tiene disparador propio, como Menu y Select.

import {
  use,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type Ref,
} from 'react'
import { TodayIcon } from '../../icons/index.ts'
import { followAnchor, placeNextTo } from '../../internal/anchor-position.ts'
import { partOutsideParent } from '../../internal/diagnostics.ts'
import { mergeRefs } from '../../internal/merge-refs.ts'
import { useOpenState } from '../../internal/open-state.ts'
import { settleAnimations } from '../../internal/settle-animations.ts'
import { Button } from '../../molecules/Button/Button.tsx'
import { DateInputCalendarContext, registerDateInputTrailingPart } from '../../molecules/DateInput/DateInput.tsx'
import { DateInputTrailing } from '../../molecules/DateInput/DateInputSlots.tsx'
import { IconButton } from '../../molecules/IconButton/IconButton.tsx'
import { WINDOW_HEIGHT, WINDOW_WIDTH } from '../../tokens/breakpoints.ts'
import { DatePicker, type DayOfWeek } from '../DatePicker/DatePicker.tsx'
import { DatePickerDialog, DatePickerHeader } from '../DatePickerDialog/DatePickerDialog.tsx'
import { DatePickerHeadline } from '../DatePickerDialog/DatePickerHeadline.tsx'
import { DialogHeadline } from '../Dialog/Dialog.tsx'
import { DialogActions, DialogContent } from '../Dialog/DialogSlots.tsx'
import { dateInputCalendarStrings } from './strings.ts'

/**
 * Why the calendar asked to open or close (`onOpenChange(open, reason)`):
 * - `trigger`: the calendar button opened it, or closed it (a click on it while open);
 * - `confirm`: OK put the chosen date in the field;
 * - `cancel`: Cancel;
 * - `escape`: Escape (in the month or year list, Escape goes back to the days instead);
 * - `outside`: a click outside the calendar and its button (docked);
 * - `focus-out`: Tab moved focus out of the calendar (docked; focus moves on);
 * - `scrim`: a click on the scrim of the modal date picker (compact window);
 * - `native`: the browser closed the modal date picker (for example, the Android back gesture).
 */
export type DateInputCalendarOpenChangeReason =
  | 'trigger'
  | 'confirm'
  | 'cancel'
  | 'escape'
  | 'outside'
  | 'focus-out'
  | 'scrim'
  | 'native'

type Presentation = 'docked' | 'modal'

interface Session {
  // Cambia en cada apertura: el calendario se monta de nuevo (vista de días, mes del borrador).
  id: number
  presentation: Presentation
  open: boolean
  // El id del <label> del campo, que nombra la capa (leído al abrir: puede ser el de la app).
  labelledBy: string
}

// La ventana compacta de Material: los mismos cortes que Dialog view="auto" y el NavigationSuite (ADR-0029, ADR-0041),
// en rem como el CSS (siguen al tamaño de letra del navegador), desde src/tokens/breakpoints.ts.
const compactWindowQuery = () => `(width < ${WINDOW_WIDTH.medium / 16}rem), (height < ${WINDOW_HEIGHT.medium / 16}rem)`
const isCompactWindow = () => typeof window.matchMedia === 'function' && window.matchMedia(compactWindowQuery()).matches

// La separación entre el contenedor del campo y la tarjeta (el kit: 7 debajo del texto de ayuda). Con anchor
// positioning la pone el margen del CSS; sin él, el cálculo de respaldo.
const LAYER_GAP = 7

export interface DateInputCalendarProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'type' | 'aria-label' | 'aria-haspopup' | 'aria-expanded' | 'aria-controls'> {
  /** Open or closed, controlled. Without it, the calendar keeps its own state from `defaultOpen`. */
  open?: boolean | undefined
  /** Initial state when uncontrolled. Defaults to `false`. */
  defaultOpen?: boolean | undefined
  /**
   * The person asked to open or close, with the reason (`DateInputCalendarOpenChangeReason`). Controlled, the
   * calendar only changes when `open` does.
   */
  onOpenChange?: ((open: boolean, reason: DateInputCalendarOpenChangeReason) => void) | undefined
  /** The first day of the week in the calendar. Without it, the one of the field's `locale`. */
  firstDayOfWeek?: DayOfWeek | undefined
  /** Name of the calendar button. Defaults to `"Choose from calendar"`. */
  label?: string | undefined
  /** The button that closes without changing the date. Defaults to `"Cancel"`. */
  cancelLabel?: string | undefined
  /** The button that puts the chosen date in the field. Defaults to `"OK"`. */
  confirmLabel?: string | undefined
  /** Title of the modal date picker opened in a compact window. Defaults to `"Select date"`. */
  headline?: string | undefined
  /** Ref to the calendar button. */
  ref?: Ref<HTMLButtonElement> | undefined
}

/**
 * The calendar button of a `DateInput` (the kit's "Docked input date picker"): an icon button with `calendar_today` at
 * the end of the field that opens the calendar right below it, aligned with its start (above it when there is no room
 * below). The calendar is a non-modal dialog, named by the field's label, with the docked `DatePicker` and Cancel and
 * OK.
 *
 * ```tsx
 * const [date, setDate] = useState('')
 *
 * <DateInput name="start" value={date} onValueChange={setDate} min="2026-01-01">
 *   <DateInputLabel>Start date</DateInputLabel>
 *   <DateInputCalendar />
 * </DateInput>
 * ```
 *
 * - **Draft:** choosing a day changes a draft; OK puts it in the field (the `DateInput`'s `onValueChange`, with the
 *   click event) and closes; Cancel, Escape or a click outside close without changing the date. The field's `min`,
 *   `max`, `isDateDisabled`, `locale` and `today` also apply to the calendar, so what can be chosen is what can be
 *   typed. A disabled field disables the button.
 * - **Focus:** opening moves focus to the chosen date (or today) in the grid; closing returns it to the button,
 *   unless Tab or a click took it somewhere else. Tab from the button enters the calendar; Tab out of it closes it.
 * - **Compact window** (less than 600 px wide or 480 px tall, as `Dialog view="auto"`): the same button opens a modal
 *   `DatePickerDialog` with the `modal` calendar, its header, Cancel and OK. The choice is made on opening.
 * - Write it as a direct child of `DateInput` (or inside a fragment), in any order, instead of `DateInputTrailing`: the
 *   field renders it right after the input. Native props, `className` and `ref` go to the button.
 */
export function DateInputCalendar({
  open,
  defaultOpen,
  onOpenChange,
  firstDayOfWeek,
  label = dateInputCalendarStrings.label,
  cancelLabel = dateInputCalendarStrings.cancelLabel,
  confirmLabel = dateInputCalendarStrings.confirmLabel,
  headline = dateInputCalendarStrings.headline,
  disabled: ownDisabled,
  onClick,
  onKeyDown,
  ref,
  ...props
}: DateInputCalendarProps) {
  const field = use(DateInputCalendarContext)
  if (!field) throw partOutsideParent('DateInputCalendar', 'DateInput')
  const layerId = `${useId()}calendar`
  const disabled = field.disabled || ownDisabled === true

  const { isOpen, setOpen } = useOpenState<DateInputCalendarOpenChangeReason>({ open, defaultOpen, onOpenChange })
  const [session, setSession] = useState<Session | null>(null)
  const [draft, setDraft] = useState('')

  const buttonRef = useRef<HTMLButtonElement | null>(null)
  const setButtonRef = useMemo(() => mergeRefs<HTMLButtonElement>(buttonRef, ref), [ref])
  const layerRef = useRef<HTMLDivElement | null>(null)
  const closeReason = useRef<DateInputCalendarOpenChangeReason | null>(null)
  const closing = useRef<object | null>(null)
  const sessions = useRef(0)
  const latest = useRef({ value: field.value, labelId: field.labelId, min: field.min, max: field.max, isDateDisabled: field.isDateDisabled })
  latest.current = { value: field.value, labelId: field.labelId, min: field.min, max: field.max, isDateDisabled: field.isDateDisabled }
  const { rootRef, setValue } = field

  const close = useCallback(
    (reason: DateInputCalendarOpenChangeReason) => {
      closeReason.current = reason
      setOpen(false, reason)
    },
    [setOpen],
  )

  // Abrir: la presentación se elige por la ventana y el borrador arranca en el valor del campo (efecto de layout: el
  // HTML del servidor, con defaultOpen o open, no sabe de la ventana; nada se pinta antes de decidir).
  useLayoutEffect(() => {
    if (!isOpen) {
      setSession((s) => (s?.open ? { ...s, open: false } : s))
      return
    }
    sessions.current += 1
    closeReason.current = null
    const label = rootRef.current?.querySelector('label.mk-text-field-label')
    // El modal devuelve el foco al elemento que lo tenía al abrir: tiene que ser el botón, también donde un clic no
    // enfoca botones (WebKit de macOS) o si se abrió desde afuera (controlado).
    buttonRef.current?.focus({ preventScroll: true })
    // El borrador arranca en el valor solo si el calendario lo deja elegir: una fecha fuera de `min`–`max` o rechazada
    // por `isDateDisabled` (escrita a mano, con su error en el campo) abriría el calendario en un mes sin días
    // elegibles y la cabecera del modal mostraría una fecha que no se puede elegir. Así abre en el mes de hoy.
    const { value: current, min: lo, max: hi, isDateDisabled: rejects } = latest.current
    const selectable = current !== '' && (!lo || current >= lo) && (!hi || current <= hi) && !rejects?.(current)
    setDraft(selectable ? current : '')
    setSession({
      id: sessions.current,
      presentation: isCompactWindow() ? 'modal' : 'docked',
      open: true,
      labelledBy: label?.id || latest.current.labelId,
    })
  }, [isOpen, rootRef])

  const docked = session?.presentation === 'docked'
  const shown = session?.open === true

  const place = useCallback(() => {
    const layer = layerRef.current
    const anchor = rootRef.current
    if (layer && anchor) placeNextTo(layer, anchor, { gap: LAYER_GAP })
  }, [rootRef])

  // Mostrar y ocultar la capa docked (popover manual, como el Menu), con la salida animada y el foco.
  useLayoutEffect(() => {
    const layer = layerRef.current
    if (!layer || !docked) return
    if (shown) {
      closing.current = null
      layer.removeAttribute('data-closing')
      if (!layer.matches(':popover-open')) {
        layer.showPopover()
        place()
      }
      layer.querySelector<HTMLElement>('.mk-date-picker-day[tabindex="0"]')?.focus()
      return
    }
    if (!layer.matches(':popover-open') || closing.current) return
    const button = buttonRef.current
    const reason = closeReason.current
    const lost = () => {
      const active = document.activeElement
      return !active || active === document.body || layer.contains(active)
    }
    // El foco vuelve al botón, salvo que la persona lo haya llevado a otro lado: Tab fuera de la capa, o un clic en
    // otro control (el foco del clic llega después del pointerdown que cerró: se mira en la tarea siguiente).
    if (reason === 'outside') {
      setTimeout(() => {
        if (lost()) button?.focus()
      })
    } else if (reason !== 'focus-out' && lost()) {
      button?.focus()
    }
    const token = {}
    closing.current = token
    layer.setAttribute('data-closing', '')
    void settleAnimations(layer, () => closing.current === token).then(() => {
      if (closing.current !== token) return
      closing.current = null
      layer.removeAttribute('data-closing')
      if (layer.matches(':popover-open')) layer.hidePopover()
    })
  }, [docked, shown, session?.id, place])

  useLayoutEffect(
    () => () => {
      closing.current = null
    },
    [],
  )

  // Abierta: un clic afuera (fuera de la capa y del botón) cierra; sin anchor positioning, la capa sigue al campo.
  useEffect(() => {
    if (!docked || !shown) return
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null
      if (!target || layerRef.current?.contains(target) || buttonRef.current?.contains(target)) return
      close('outside')
    }
    document.addEventListener('pointerdown', onPointerDown, true)
    const unfollow = followAnchor(place)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true)
      unfollow()
    }
  }, [docked, shown, close, place])

  // Un campo que se deshabilita con el calendario abierto lo cierra.
  useEffect(() => {
    if (disabled && isOpen) close('cancel')
  }, [disabled, isOpen, close])

  const confirm = (e: MouseEvent<HTMLButtonElement>) => {
    if (draft !== '' && draft !== field.value) setValue(draft, e)
    close('confirm')
  }
  const cancel = () => close('cancel')

  const handleLayerKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    // En una lista del calendario, Escape vuelve a los días y no se propaga (DatePicker).
    if (e.key !== 'Escape' || e.defaultPrevented) return
    e.preventDefault()
    e.stopPropagation()
    close('escape')
  }
  const handleLayerBlur = (e: FocusEvent<HTMLDivElement>) => {
    const next = e.relatedTarget as Node | null
    // Sin destino (un clic en un lugar que no se enfoca, o la capa que se oculta) no es Tab: lo decide el clic afuera.
    if (!next || e.currentTarget.contains(next) || next === buttonRef.current) return
    close('focus-out')
  }

  const pickerProps = {
    value: draft,
    onValueChange: (next: string) => setDraft(next),
    min: field.min,
    max: field.max,
    isDateDisabled: field.isDateDisabled,
    locale: field.locale,
    today: field.today,
    firstDayOfWeek,
  }

  return (
    <DateInputTrailing className="mk-date-input-calendar-trailing">
      <IconButton
        {...props}
        ref={setButtonRef}
        label={label}
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={docked && shown ? layerId : undefined}
        onClick={(e: MouseEvent<HTMLButtonElement>) => {
          onClick?.(e)
          if (e.defaultPrevented) return
          if (isOpen) close('trigger')
          else setOpen(true, 'trigger')
        }}
        onKeyDown={(e: KeyboardEvent<HTMLButtonElement>) => {
          onKeyDown?.(e)
          if (e.defaultPrevented || e.key !== 'Escape' || !isOpen) return
          e.preventDefault()
          close('escape')
        }}
      >
        <TodayIcon />
      </IconButton>
      {docked && session && (
        <div
          ref={layerRef}
          id={layerId}
          className="mk-date-input-calendar"
          popover="manual"
          role="dialog"
          aria-labelledby={session.labelledBy}
          // Un clic en la tarjeta fuera de un control deja el foco en la capa (no en el body).
          tabIndex={-1}
          style={{ '--_anchor': field.anchorName } as CSSProperties}
          onKeyDown={handleLayerKeyDown}
          onBlur={handleLayerBlur}
        >
          <DatePicker key={session.id} variant="docked" {...pickerProps} />
          <div className="mk-date-input-calendar-actions">
            <Button variant="text" onClick={cancel}>
              {cancelLabel}
            </Button>
            <Button variant="text" onClick={confirm}>
              {confirmLabel}
            </Button>
          </div>
        </div>
      )}
      {session?.presentation === 'modal' && (
        <DatePickerDialog
          className="mk-date-input-calendar-dialog"
          open={shown}
          onClose={(reason) => close(reason === 'close-button' ? 'cancel' : reason)}
        >
          <DatePickerHeader>
            <DialogHeadline>{headline}</DialogHeadline>
            <DatePickerHeadline value={draft} locale={field.locale} />
          </DatePickerHeader>
          <DialogContent>
            <DatePicker key={session.id} {...pickerProps} />
          </DialogContent>
          <DialogActions>
            <Button variant="text" onClick={cancel}>
              {cancelLabel}
            </Button>
            <Button variant="text" onClick={confirm}>
              {confirmLabel}
            </Button>
          </DialogActions>
        </DatePickerDialog>
      )}
    </DateInputTrailing>
  )
}

// El DateInput la reconoce como parte final (ADR-0002: la molécula no importa este organismo).
registerDateInputTrailingPart(DateInputCalendar)
