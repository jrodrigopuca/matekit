'use client'
// Organismo interactivo (ADR-0003, ADR-0036): la caja del TextField con el patrón "select-only
// combobox" de WAI-ARIA APG y la lista con el aspecto del Menu. Necesita estado (valor, abierto,
// opción activa), efectos (popover, clic afuera, reinicio del formulario) y contexto (las opciones
// leen el valor y la activa), así que todo el módulo es cliente.
//
// - El foco se queda en el combobox (un <div tabindex="0">) también con la lista abierta: la opción
//   activa es aria-activedescendant, como en Search (ADR-0026) y en el ejemplo de APG. Por eso la
//   lista no es un MenuContent (que mueve el foco a sus elementos con role="menu"): reutiliza su CSS
//   (.mk-menu, .mk-menu-item) y su posicionamiento (src/internal/anchor-position.ts).
// - La caja usa las clases del TextField y sus ganchos para un control que no es un <input>
//   (.mk-text-field-control, data-populated, data-disabled en text-field.css): la etiqueta flotante,
//   los estados, el error y el borde con corte salen de ahí sin copiarlos.
// - Formulario: un <select> nativo oculto (aria-hidden, fuera del orden de Tab) bajo la caja lleva
//   `name`, `required`, `disabled` y `form`; da FormData, la validación nativa (:invalid,
//   checkValidity, el globo del navegador) y el reinicio. Elegido con una sonda en los tres motores
//   (CLAUDE.md, "Motores", 2026-11-29): un <input type="hidden"> no participa de la validación.

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type FormEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type Ref,
} from 'react'
import { FocusRing } from '../../atoms/FocusRing/FocusRing.tsx'
import { Ripple } from '../../atoms/Ripple/Ripple.tsx'
import { StateLayer } from '../../atoms/StateLayer/StateLayer.tsx'
import { ArrowDropDownIcon } from '../../icons/icons.tsx'
import { hasAccessibleName } from '../../internal/accessible-name.ts'
import { followAnchor, placeNextTo, supportsAnchorPositioning } from '../../internal/anchor-position.ts'
import { isDevelopment } from '../../internal/dev.ts'
import { mkWarn, partOutsideParent } from '../../internal/diagnostics.ts'
import { mergeRefs } from '../../internal/merge-refs.ts'
import { useOpenState } from '../../internal/open-state.ts'
import { settleAnimations } from '../../internal/settle-animations.ts'
import { createTypeahead, typeaheadActive, typeaheadMatch } from '../../internal/typeahead.ts'

/** The field style, the same as `TextFieldVariant`. */
export type SelectVariant = 'filled' | 'outlined'

/**
 * Why the list asked to open or close (`onOpenChange(open, reason)`):
 * - `trigger`: a click on the field, or a key on the closed field (Arrow Down, Arrow Up, Enter,
 *   Space, Alt+Arrow Down, Home, End or a letter); a click on the open field closes it;
 * - `select`: an option was chosen (click, Enter, Space or Alt+Arrow Up);
 * - `escape`: Escape closed it without changing the value;
 * - `tab`: Tab chose the active option and moved on (APG);
 * - `outside`: a click outside the field and the list;
 * - `focus-out`: focus left the field some other way (a script, another window).
 */
export type SelectOpenChangeReason = 'trigger' | 'select' | 'escape' | 'tab' | 'outside' | 'focus-out'

/** The event that chose a value: a click on an option or a key on the field. */
export type SelectChangeEvent = MouseEvent<HTMLElement> | KeyboardEvent<HTMLElement>

interface SelectContextValue {
  value: string
  activeId: string | null
  setActiveId: (id: string | null) => void
  choose: (option: HTMLElement, event: SelectChangeEvent) => void
}

const SelectContext = createContext<SelectContextValue | null>(null)

function useSelect(part: string): SelectContextValue {
  const ctx = use(SelectContext)
  if (!ctx) throw partOutsideParent(part, 'Select')
  return ctx
}

const cx = (base: string, extra: string | undefined) => (extra ? `${base} ${extra}` : base)

const OPTION_SELECTOR = '[role="option"]'
/** Saltos de Re Pág y Av Pág (APG). */
const PAGE_STEP = 10

/** Opciones habilitadas, en el orden del DOM (así valen los grupos). */
function enabledOptions(listbox: HTMLElement | null): HTMLElement[] {
  if (!listbox) return []
  return [...listbox.querySelectorAll<HTMLElement>(`${OPTION_SELECTOR}:not([aria-disabled="true"])`)]
}

/** Texto de una opción: el que se muestra en el campo y el que busca la búsqueda por letra. */
const optionText = (option: HTMLElement) => option.dataset['textValue'] ?? option.textContent?.trim() ?? ''

/** La opción con ese valor (también deshabilitada: un valor puesto por la app se muestra igual). */
function optionFor(listbox: HTMLElement | null, value: string): HTMLElement | null {
  if (!listbox || value === '') return null
  return (
    [...listbox.querySelectorAll<HTMLElement>(OPTION_SELECTOR)].find((option) => option.dataset['value'] === value) ??
    null
  )
}

export interface SelectProps
  extends Omit<
    HTMLAttributes<HTMLDivElement>,
    'color' | 'children' | 'defaultValue' | 'onChange' | 'onInvalid' | 'role' | 'placeholder'
  > {
  /** `filled` (default, with a container and a bottom indicator) or `outlined` (with a border). */
  variant?: SelectVariant | undefined
  /**
   * The floating label, which also names the field (`aria-labelledby`). Without one, pass
   * `aria-label` or `aria-labelledby`; development builds warn when the field ends up unnamed
   * (`MK_FIELD_UNNAMED`).
   */
  label?: ReactNode
  /** Text below the field (its description, `aria-describedby`). With `error`, put the message here. */
  supportingText?: ReactNode
  /** An icon at the start of the field (24 px in a 48 px area), decorative. */
  leadingIcon?: ReactNode
  /**
   * Shown in the field while no option is chosen: with a label, only once the label floats (focus or
   * open), as in Material 3. Not a name.
   */
  placeholder?: ReactNode
  /** The chosen option's `value`, controlled. `''` means none. */
  value?: string | undefined
  /** The initial value when uncontrolled, and the one `form.reset()` restores. Defaults to `''`. */
  defaultValue?: string | undefined
  /**
   * The user chose an option with a different value: the value and the event (`SelectChangeEvent`).
   * Not called by `form.reset()`, like the native `change`.
   */
  onValueChange?: ((value: string, event: SelectChangeEvent) => void) | undefined
  /** The list open or closed, controlled. Without it, the select keeps its own state. */
  open?: boolean | undefined
  /** Initial open state when uncontrolled. Defaults to `false`. */
  defaultOpen?: boolean | undefined
  /** The user asked to open or close the list, with the reason (`SelectOpenChangeReason`). */
  onOpenChange?: ((open: boolean, reason: SelectOpenChangeReason) => void) | undefined
  /** Error state: error colours and `aria-invalid`. */
  error?: boolean | undefined
  /** Disabled: not focusable, not submitted and not validated, like a disabled `<select>`. */
  disabled?: boolean | undefined
  /** A value is required to submit the form (native validation, `aria-required`). */
  required?: boolean | undefined
  /** The name the value is submitted under. */
  name?: string | undefined
  /** The `id` of the `<form>` the value belongs to, when the select is outside it. */
  form?: string | undefined
  /** The hidden native `<select>` failed validation (the form was submitted without a value). */
  onInvalid?: ((event: FormEvent<HTMLSelectElement>) => void) | undefined
  /**
   * Ref to the hidden native `<select>` that takes part in the form, for its validity API
   * (`setCustomValidity`, `validity`, `reportValidity`).
   */
  inputRef?: Ref<HTMLSelectElement> | undefined
  /** Ref to the field (`role="combobox"`), the element that takes focus. */
  ref?: Ref<HTMLDivElement> | undefined
  /** The options: `SelectOption` and `SelectGroup`. */
  children?: ReactNode
}

/**
 * Material 3 select (the "exposed dropdown menu"): the text field box (filled or outlined, floating
 * label, supporting text, error) that opens a list of options, with the WAI-ARIA APG "select-only
 * combobox" pattern. It submits with `name` in a `<form>`, and `required` takes part in native
 * validation.
 *
 * ```tsx
 * <Select label="Subject" name="subject" required defaultValue="general">
 *   <SelectOption value="general">General question</SelectOption>
 *   <SelectOption value="billing">Billing</SelectOption>
 *   <SelectOption value="bug" disabled>Bug report</SelectOption>
 * </Select>
 * ```
 *
 * - **Keyboard:** on the closed field, Arrow Down, Arrow Up, Enter, Space and Alt+Arrow Down open
 *   the list on the chosen option (or the first); Home and End open it on the first or last; a
 *   letter opens it on the next option starting with it. Open, the arrows move without wrapping,
 *   Home, End, Page Up and Page Down jump, letters search, Enter, Space and Alt+Arrow Up choose and
 *   close, Escape closes without changing, and Tab chooses the active option and moves on (APG).
 *   Focus never leaves the field: the active option is `aria-activedescendant`.
 * - **Pointer:** a click on the field opens or closes the list; a click on an option chooses it; a
 *   click outside closes it.
 * - The list is as wide as the field, below it (above if there is no room) and scrolls when long.
 * - Native props, `id` and `ref` go to the combobox element; `className` and `style` to the field
 *   box. Default width 280 px, like `TextField`.
 */
export function Select({
  variant = 'filled',
  label,
  supportingText,
  leadingIcon,
  placeholder,
  value: controlledValue,
  defaultValue = '',
  onValueChange,
  open,
  defaultOpen,
  onOpenChange,
  error = false,
  disabled = false,
  required = false,
  name,
  form,
  onInvalid,
  inputRef,
  className,
  style,
  children,
  ref,
  onKeyDown,
  onBlur,
  ...props
}: SelectProps) {
  const id = useId()
  const comboboxId = props.id ?? `${id}combobox`
  const labelId = `${id}label`
  const supportingId = `${id}supporting`
  const listboxId = `${id}listbox`
  // anchor-name tiene que ser un <dashed-ident>: sin los caracteres que pone useId.
  const anchorName = `--mk-select-${id.replace(/[^a-zA-Z0-9_-]/g, '')}`

  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue)
  const controlled = controlledValue !== undefined
  const value = controlled ? controlledValue : uncontrolledValue
  const { isOpen, setOpen } = useOpenState<SelectOpenChangeReason>({ open, defaultOpen, onOpenChange })
  const expanded = isOpen && !disabled
  const [activeId, setActiveId] = useState<string | null>(null)

  const fieldRef = useRef<HTMLDivElement | null>(null)
  const boxRef = useRef<HTMLSpanElement | null>(null)
  const comboboxRef = useRef<HTMLDivElement | null>(null)
  const listboxRef = useRef<HTMLDivElement | null>(null)
  const nativeRef = useRef<HTMLSelectElement | null>(null)
  const setComboboxRef = useMemo(() => mergeRefs<HTMLDivElement>(comboboxRef, ref), [ref])
  const setNativeRef = useMemo(() => mergeRefs<HTMLSelectElement>(nativeRef, inputRef), [inputRef])
  const typeahead = useRef(createTypeahead())
  // La opción que se activa al abrir: la elegida o la primera (o la que pidió la tecla).
  const openTarget = useRef<'selected' | 'first' | 'last' | HTMLElement>('selected')

  // El texto del campo: el de la opción con el valor, leído del DOM (las opciones están siempre
  // montadas dentro de la lista oculta); un MutationObserver lo sigue si cambian. En el HTML del
  // servidor el campo sale vacío hasta hidratar.
  const [display, setDisplay] = useState('')
  useLayoutEffect(() => {
    const listbox = listboxRef.current
    if (!listbox) return
    const update = () => {
      const option = optionFor(listbox, value)
      setDisplay(option ? optionText(option) : '')
    }
    update()
    const observer = new MutationObserver(update)
    observer.observe(listbox, {
      childList: true,
      subtree: true,
      characterData: true,
      attributeFilter: ['data-value', 'data-text-value'],
    })
    return () => observer.disconnect()
  }, [value])

  const commit = useCallback(
    (next: string, event: SelectChangeEvent) => {
      if (next === value) return
      if (!controlled) setUncontrolledValue(next)
      onValueChange?.(next, event)
    },
    [value, controlled, onValueChange],
  )

  const choose = useCallback(
    (option: HTMLElement, event: SelectChangeEvent) => {
      if (option.getAttribute('aria-disabled') === 'true') return
      commit(option.dataset['value'] ?? '', event)
      setOpen(false, 'select')
    },
    [commit, setOpen],
  )

  const requestOpen = (target: typeof openTarget.current) => {
    openTarget.current = target
    if (expanded) applyOpenTarget()
    else setOpen(true, 'trigger')
  }

  // Al abrir, la activa según el pedido. Se resuelve en el DOM porque las opciones son hijos libres.
  const applyOpenTarget = useCallback(() => {
    const options = enabledOptions(listboxRef.current)
    const target = openTarget.current
    openTarget.current = 'selected'
    let option: HTMLElement | undefined
    if (target instanceof HTMLElement) option = target
    else if (target === 'last') option = options.at(-1)
    else if (target === 'first') option = options[0]
    else option = options.find((o) => o.dataset['value'] === value && value !== '') ?? options[0]
    setActiveId(option?.id ?? null)
  }, [value])

  // Mostrar y ocultar la lista (popover manual, como el Menu), con la salida animada.
  const closing = useRef<object | null>(null)
  const place = useCallback(() => {
    const listbox = listboxRef.current
    const box = boxRef.current
    if (!listbox || !box) return
    // Sin anchor positioning, el ancho también se escribe (con él, lo da el CSS estirado).
    if (!supportsAnchorPositioning()) listbox.style.inlineSize = `${box.getBoundingClientRect().width}px`
    placeNextTo(listbox, box)
  }, [])

  useLayoutEffect(() => {
    const listbox = listboxRef.current
    if (!listbox) return
    if (expanded) {
      closing.current = null
      listbox.removeAttribute('data-closing')
      if (!listbox.matches(':popover-open')) {
        listbox.showPopover()
        place()
      }
      applyOpenTarget()
      return
    }
    setActiveId(null)
    if (!listbox.matches(':popover-open') || closing.current) return
    const token = {}
    closing.current = token
    listbox.setAttribute('data-closing', '')
    void settleAnimations(listbox, () => closing.current === token).then(() => {
      if (closing.current !== token) return
      closing.current = null
      listbox.removeAttribute('data-closing')
      if (listbox.matches(':popover-open')) listbox.hidePopover()
    })
    // Sin applyOpenTarget en las dependencias: cambia con el valor, y elegir con la lista abierta no
    // tiene que volver a mover la activa.
  }, [expanded, place])

  useLayoutEffect(
    () => () => {
      closing.current = null
    },
    [],
  )

  // Abierta: un clic afuera de la caja y de la lista la cierra (el foco queda donde lo puso el
  // clic); sin anchor positioning, seguir a la caja al desplazarse la página.
  useEffect(() => {
    if (!expanded) return
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null
      if (!target || fieldRef.current?.contains(target) || listboxRef.current?.contains(target)) return
      setOpen(false, 'outside')
    }
    document.addEventListener('pointerdown', onPointerDown, true)
    const unfollow = followAnchor(place)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true)
      unfollow()
    }
  }, [expanded, setOpen, place])

  // La activa a la vista dentro de la lista, sin desplazar la página (scrollIntoView movería
  // también los contenedores de afuera).
  useLayoutEffect(() => {
    const listbox = listboxRef.current
    const option = activeId ? document.getElementById(activeId) : null
    if (!listbox || !option || !listbox.contains(option)) return
    const top = option.offsetTop
    const bottom = top + option.offsetHeight
    if (top < listbox.scrollTop) listbox.scrollTop = top
    else if (bottom > listbox.scrollTop + listbox.clientHeight) listbox.scrollTop = bottom - listbox.clientHeight
  }, [activeId])

  // form.reset(): el evento llega antes del reinicio, así que se espera a que el navegador termine.
  // Sin controlar, vuelve a `defaultValue`; controlado, el valor es de la app (como un <input>
  // controlado de React). En los dos casos el <select> oculto vuelve a mostrar el valor del campo.
  const resetTo = useRef({ controlled, defaultValue })
  resetTo.current = { controlled, defaultValue }
  useEffect(() => {
    const owner = nativeRef.current?.form
    if (!owner) return
    const onReset = () => {
      setTimeout(() => {
        const { controlled: isControlled, defaultValue: initial } = resetTo.current
        if (!isControlled) setUncontrolledValue(initial)
        const native = nativeRef.current
        if (native) native.value = isControlled ? latestValue.current : initial
      })
    }
    owner.addEventListener('reset', onReset)
    return () => owner.removeEventListener('reset', onReset)
  }, [form])
  const latestValue = useRef(value)
  latestValue.current = value

  // Sin nombre accesible (MK_FIELD_UNNAMED, ADR-0035): medido en el DOM un cuadro después de montar.
  const warned = useRef({})
  useEffect(() => {
    if (!isDevelopment()) return
    const frame = requestAnimationFrame(() => {
      const combobox = comboboxRef.current
      if (!combobox?.isConnected || hasAccessibleName(combobox)) return
      mkWarn(
        'MK_FIELD_UNNAMED',
        {
          component: 'Select',
          problem:
            'the field has no accessible name, so a screen reader announces only its role; a placeholder is not a label',
          fix: 'pass label to the Select (<Select label="Subject">), or aria-label or aria-labelledby',
        },
        undefined,
        { once: warned.current },
      )
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e)
    if (e.defaultPrevented || disabled || e.ctrlKey || e.metaKey) return
    const listbox = listboxRef.current
    const options = enabledOptions(listbox)
    const active = activeId ? (document.getElementById(activeId) as HTMLElement | null) : null
    const index = active ? options.indexOf(active) : -1
    const moveTo = (i: number) => {
      e.preventDefault()
      const option = options[Math.max(0, Math.min(i, options.length - 1))]
      if (option) setActiveId(option.id)
    }

    if (!expanded) {
      switch (e.key) {
        case 'ArrowDown':
        case 'ArrowUp':
        case 'Enter':
        case ' ':
          e.preventDefault()
          return requestOpen('selected')
        case 'Home':
          e.preventDefault()
          return requestOpen('first')
        case 'End':
          e.preventDefault()
          return requestOpen('last')
      }
    } else {
      switch (e.key) {
        case 'ArrowDown':
          return moveTo(index + 1)
        case 'ArrowUp':
          if (e.altKey) {
            e.preventDefault()
            if (active) choose(active, e)
            else setOpen(false, 'select')
            return
          }
          return moveTo(index < 0 ? 0 : index - 1)
        case 'Home':
          return moveTo(0)
        case 'End':
          return moveTo(options.length - 1)
        case 'PageDown':
          return moveTo(index + PAGE_STEP)
        case 'PageUp':
          return moveTo(index - PAGE_STEP)
        case 'Enter':
          e.preventDefault()
          if (active) choose(active, e)
          return
        case ' ':
          // Un Espacio en medio de una búsqueda por letra es parte del texto ("New York").
          if (typeaheadActive(typeahead.current)) break
          e.preventDefault()
          if (active) choose(active, e)
          return
        case 'Escape':
          // stopPropagation: dentro de un Dialog, Escape cierra solo la lista.
          e.preventDefault()
          e.stopPropagation()
          setOpen(false, 'escape')
          return
        case 'Tab':
          // APG: Tab elige la activa, cierra y sigue al próximo enfocable (sin preventDefault).
          if (active) commit(active.dataset['value'] ?? '', e)
          setOpen(false, 'tab')
          return
      }
    }

    // Búsqueda por letra: abre la lista si hace falta (APG) y activa la opción que coincide.
    if (e.altKey || e.key.length !== 1) return
    if (e.key === ' ' && !typeaheadActive(typeahead.current)) return
    const match = typeaheadMatch(typeahead.current, e.key, options.map(optionText), index)
    e.preventDefault()
    const option = options[match]
    if (!option) return
    if (expanded) setActiveId(option.id)
    else requestOpen(option)
  }

  const handleBlur = (e: FocusEvent<HTMLDivElement>) => {
    onBlur?.(e)
    if (!expanded) return
    const next = e.relatedTarget as Node | null
    if (next && (listboxRef.current?.contains(next) || fieldRef.current?.contains(next))) return
    setOpen(false, 'focus-out')
  }

  // Un clic en la caja (también en la etiqueta, los iconos o el borde) abre o cierra, salvo en el
  // texto de ayuda.
  const handleFieldClick = (e: MouseEvent<HTMLDivElement>) => {
    if (disabled || e.button !== 0) return
    if ((e.target as Element).closest('.mk-text-field-supporting, .mk-select-native')) return
    comboboxRef.current?.focus()
    if (expanded) setOpen(false, 'trigger')
    else requestOpen('selected')
  }

  // Un clic en la lista no le saca el foco al combobox (APG).
  const keepFocus = (e: MouseEvent) => {
    if (e.button === 0) e.preventDefault()
  }

  const ctx = useMemo<SelectContextValue>(
    () => ({ value, activeId, setActiveId, choose }),
    [value, activeId, choose],
  )

  const populated = value !== '' && display !== ''
  const labelledBy = props['aria-labelledby'] ?? (label != null && !props['aria-label'] ? labelId : undefined)
  const describedBy =
    [props['aria-describedby'], supportingText != null ? supportingId : undefined].filter(Boolean).join(' ') ||
    undefined

  return (
    <SelectContext value={ctx}>
      <div
        ref={fieldRef}
        className={cx('mk-text-field mk-select', className)}
        style={style}
        data-variant={variant}
        data-error={error || undefined}
        data-populated={populated || undefined}
        data-disabled={disabled || undefined}
        data-open={expanded || undefined}
        onClick={handleFieldClick}
      >
        {/* Fondo, capa de estado e indicador (filled) o borde sin etiqueta (outlined); ancla de la lista. */}
        <span
          ref={boxRef}
          className="mk-text-field-container"
          aria-hidden="true"
          style={{ anchorName } as CSSProperties}
        >
          <StateLayer />
        </span>
        {leadingIcon != null && (
          <span className="mk-text-field-leading" aria-hidden="true">
            {leadingIcon}
          </span>
        )}
        {label != null && (
          <>
            <span id={labelId} className="mk-text-field-label">
              {label}
            </span>
            {variant === 'outlined' && (
              <fieldset className="mk-text-field-outline" aria-hidden="true">
                <legend className="mk-text-field-notch">
                  <span>{label}</span>
                </legend>
              </fieldset>
            )}
          </>
        )}
        <div
          {...props}
          ref={setComboboxRef}
          id={comboboxId}
          role="combobox"
          tabIndex={disabled ? undefined : (props.tabIndex ?? 0)}
          className="mk-text-field-control mk-select-control"
          aria-haspopup="listbox"
          aria-expanded={expanded}
          aria-controls={listboxId}
          aria-activedescendant={expanded && activeId ? activeId : undefined}
          aria-labelledby={labelledBy}
          aria-describedby={describedBy}
          aria-required={required || undefined}
          aria-invalid={error || undefined}
          aria-disabled={disabled || undefined}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
        >
          {populated ? (
            display
          ) : placeholder != null ? (
            <span className="mk-select-placeholder">{placeholder}</span>
          ) : null}
        </div>
        <span className="mk-text-field-trailing mk-select-arrow" aria-hidden="true">
          <ArrowDropDownIcon />
        </span>
        {/* El valor en el formulario y la validación nativa (ver arriba). */}
        <select
          ref={setNativeRef}
          className="mk-select-native"
          aria-hidden="true"
          tabIndex={-1}
          name={name}
          form={form}
          required={required}
          disabled={disabled}
          value={value}
          onChange={() => {}}
          onInvalid={onInvalid}
          // El navegador enfoca el control inválido al enviar: el foco pasa al combobox.
          onFocus={() => comboboxRef.current?.focus()}
        >
          <option value="" />
          {value !== '' && <option value={value}>{display}</option>}
        </select>
        {supportingText != null && (
          <div id={supportingId} className="mk-text-field-supporting">
            {supportingText}
          </div>
        )}
      </div>
      <div
        ref={listboxRef}
        id={listboxId}
        role="listbox"
        popover="manual"
        aria-labelledby={labelledBy}
        aria-label={labelledBy ? undefined : props['aria-label']}
        className="mk-menu mk-select-listbox"
        data-color="standard"
        style={{ '--_anchor': anchorName } as CSSProperties}
        onMouseDown={keepFocus}
      >
        {children}
      </div>
    </SelectContext>
  )
}

export interface SelectOptionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'role' | 'onSelect'> {
  /** The value the select takes (and submits) when this option is chosen. Not empty. */
  value: string
  /**
   * The text shown in the field and matched by typing, when the content is not plain text. Defaults
   * to the option's text.
   */
  textValue?: string | undefined
  /** Disabled: announced (`aria-disabled`), skipped by the keyboard and not chosen by a click. */
  disabled?: boolean | undefined
  /** Ref to the option element. */
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * An option of a `Select` (`role="option"`), drawn as a Material 3 menu item: 48 px rows, Label
 * Large, the chosen one in `tertiary-container`. It never takes focus: the keyboard marks the
 * active option with `aria-activedescendant` and `aria-selected`.
 *
 * ```tsx
 * <SelectOption value="ar">Argentina</SelectOption>
 * ```
 */
export function SelectOption({
  value,
  textValue,
  disabled = false,
  className,
  children,
  id,
  onClick,
  onPointerMove,
  ...props
}: SelectOptionProps) {
  const ctx = useSelect('SelectOption')
  const generatedId = useId()
  const optionId = id ?? `${generatedId}option`
  const active = ctx.activeId === optionId
  const selected = value === ctx.value

  return (
    <div
      {...props}
      id={optionId}
      role="option"
      aria-selected={active}
      aria-disabled={disabled || undefined}
      data-value={value}
      data-text-value={textValue}
      data-selected={selected || undefined}
      data-active={active || undefined}
      className={cx('mk-menu-item mk-select-option', className)}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented) return
        ctx.choose(e.currentTarget, e)
      }}
      onPointerMove={(e: ReactPointerEvent<HTMLDivElement>) => {
        onPointerMove?.(e)
        // El puntero también mueve la activa, así no quedan dos resaltadas (como un <select>).
        if (!disabled && e.pointerType === 'mouse' && !active) ctx.setActiveId(optionId)
      }}
    >
      <StateLayer />
      <Ripple />
      <FocusRing />
      {children}
    </div>
  )
}

export interface SelectGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'role'> {
  /** The group's visible heading, which also names it. */
  label: ReactNode
  /** Ref to the group element. */
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * A group of options with a heading (`role="group"` named by it), the kit's menu section label.
 * The keyboard moves through all options as one list.
 *
 * ```tsx
 * <SelectGroup label="Fruit"><SelectOption value="apple">Apple</SelectOption></SelectGroup>
 * ```
 */
export function SelectGroup({ label, className, children, ...props }: SelectGroupProps) {
  useSelect('SelectGroup')
  const labelId = `${useId()}label`
  return (
    <div {...props} role="group" aria-labelledby={labelId} className={cx('mk-select-group', className)}>
      <div id={labelId} role="presentation" className="mk-select-group-label">
        {label}
      </div>
      {children}
    </div>
  )
}
