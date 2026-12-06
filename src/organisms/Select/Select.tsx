'use client'
// Organismo interactivo (ADR-0003, ADR-0036): la caja del TextField con el patrón "select-only
// combobox" de WAI-ARIA APG y la lista con el aspecto del Menu. Necesita estado (valor, abierto,
// opción activa), efectos (popover, clic afuera, reinicio del formulario) y contexto (las partes leen
// el valor, la activa y los ids), así que todo el módulo es cliente; SelectLeading, sin nada de eso,
// es universal (SelectSlots.tsx).
//
// - Partes como el TextField (decidido con el autor el 2026-11-29): SelectLabel, SelectLeading,
//   SelectSupporting y la lista SelectContent con SelectOption y SelectGroup (y su SelectGroupLabel,
//   sobre la base común con MenuGroupLabel de src/internal/group-label.tsx), todas hijas de Select
//   y ubicadas por clase en la grilla de la caja. La lista (un popover en la capa superior) queda
//   dentro de la caja en el DOM: los clics que suben desde ella se ignoran y el hover de la caja la
//   excluye (text-field.css, `[popover]`).
// - El foco se queda en el combobox (un <div tabindex="0">) también con la lista abierta: la opción
//   activa es aria-activedescendant, como en Search (ADR-0026) y en el ejemplo de APG. Por eso la
//   lista no es un MenuContent (que mueve el foco a sus elementos con role="menu"): reutiliza su CSS
//   (.mk-menu, .mk-menu-item) y su posicionamiento (src/internal/anchor-position.ts).
// - La caja usa las clases del TextField y sus ganchos para un control que no es un <input>
//   (.mk-text-field-control, data-populated, data-disabled en text-field.css).
// - El texto del valor sale de los hijos en el render (SelectContent → SelectOption y SelectGroup,
//   con `textValue` o un texto simple), así el HTML del servidor ya lo muestra; si no se puede (una
//   opción envuelta en un componente propio, contenido con elementos sin `textValue`), se lee del DOM
//   después de montar y se avisa en desarrollo (MK_OPTION_TEXT_UNRESOLVED).
// - Formulario: un <select> nativo oculto (aria-hidden, fuera del orden de Tab) bajo la caja lleva
//   `name`, `required`, `disabled` y `form`; da FormData, la validación nativa (:invalid,
//   checkValidity) y el reinicio. Elegido con una sonda en los tres motores
//   (CLAUDE.md, "Motores", 2026-11-29): un <input type="hidden"> no participa de la validación.
// - Error del navegador en el campo (ADR-0054, src/internal/native-validation.ts): al enviar, el `invalid` del
//   <select> oculto no muestra el globo; el campo entra en error y el `validationMessage` va en SelectSupporting
//   o, sin ella, en una línea de ayuda propia. El `error` de la app gana.

import {
  Children,
  createContext,
  Fragment,
  isValidElement,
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
  type RefObject,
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
import { useNativeValidation } from '../../internal/native-validation.ts'
import { useOpenState } from '../../internal/open-state.ts'
import { settleAnimations } from '../../internal/settle-animations.ts'
import { createTypeahead, typeaheadActive, typeaheadMatch } from '../../internal/typeahead.ts'
import { GroupLabel, useGroupLabel, type GroupLabelRegistry } from '../../internal/group-label.tsx'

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
  variant: SelectVariant
  value: string
  activeId: string | null
  setActiveId: (id: string | null) => void
  choose: (option: HTMLElement, event: SelectChangeEvent) => void
  labelId: string
  supportingId: string
  // El mensaje del navegador que muestra la ayuda (ADR-0054; null sin error nativo o con el `error` de la app).
  message: string | null
  setLabelId: (id: string | null) => void
  setSupportingId: (id: string | null) => void
  listboxRef: RefObject<HTMLDivElement | null>
  listboxId: string
  anchorName: string
  // Nombre de la lista: el mismo que el del campo.
  listName: { 'aria-labelledby'?: string | undefined; 'aria-label'?: string | undefined }
}

const SelectContext = createContext<SelectContextValue | null>(null)

function useSelect(part: string): SelectContextValue {
  const ctx = use(SelectContext)
  if (!ctx) throw partOutsideParent(part, 'Select')
  return ctx
}

const cx = (base: string, extra: string | undefined) => (extra ? `${base} ${extra}` : base)

const OPTION_SELECTOR = '[role="option"]'
// Saltos de Re Pág y Av Pág (APG).
const PAGE_STEP = 10

// Opciones habilitadas, en el orden del DOM (así valen los grupos).
function enabledOptions(listbox: HTMLElement | null): HTMLElement[] {
  if (!listbox) return []
  return [...listbox.querySelectorAll<HTMLElement>(`${OPTION_SELECTOR}:not([aria-disabled="true"])`)]
}

// Texto de una opción en el DOM: el que busca la búsqueda por letra (y el respaldo del campo).
const optionText = (option: HTMLElement) => option.dataset['textValue'] ?? option.textContent?.trim() ?? ''

// Texto simple de unos hijos (textos y números, también en un arreglo); `undefined` si hay elementos.
function plainText(children: ReactNode): string | undefined {
  let text = ''
  let plain = true
  Children.forEach(children, (child) => {
    if (typeof child === 'string' || typeof child === 'number') text += String(child)
    else if (child != null && typeof child !== 'boolean') plain = false
  })
  return plain ? text.trim() : undefined
}

// Lo que el render sabe de los hijos: las partes del campo y el texto de la opción con el valor.
interface Scan {
  labelId: string | null
  supportingId: string | null
  // Hay una opción con el valor y su texto se pudo sacar de las props.
  text: string | undefined
}

// Recorre los hijos de Select (y los de SelectContent y SelectGroup, a través de fragmentos) sin
// renderizar: así la etiqueta, la ayuda y el texto del valor ya están en el HTML del servidor. Un
// componente propio que envuelve una parte no se ve; para eso están el registro de las partes y la
// lectura del DOM (ver arriba).
function scanChildren(children: ReactNode, value: string, ids: { label: string; supporting: string }, scan: Scan) {
  Children.forEach(children, (child) => {
    if (!isValidElement<{ children?: ReactNode; id?: string; value?: string; textValue?: string }>(child)) return
    const { type, props } = child
    if (type === Fragment || type === SelectContent || type === SelectGroup) {
      scanChildren(props.children, value, ids, scan)
    } else if (type === SelectLabel) {
      scan.labelId = props.id ?? ids.label
    } else if (type === SelectSupporting) {
      scan.supportingId = props.id ?? ids.supporting
    } else if (type === SelectOption && value !== '' && props.value === value && scan.text === undefined) {
      scan.text = props.textValue ?? plainText(props.children)
    }
  })
}

/**
 * Props of `Select`. `T` is the type of the value: a union of strings of the app, or `string`. See `Select`.
 */
export interface SelectProps<T extends string = string>
  extends Omit<
    HTMLAttributes<HTMLDivElement>,
    'color' | 'defaultValue' | 'onChange' | 'onInvalid' | 'role' | 'placeholder'
  > {
  /** `filled` (with a container and a bottom indicator) or `outlined` (with a border). Defaults to `filled`. */
  variant?: SelectVariant | undefined
  /**
   * Shown in the field while no option is chosen: with a `SelectLabel`, only once the label floats
   * (focus), as in Material 3. Not a name.
   */
  placeholder?: ReactNode
  /** The chosen option's `value`, controlled. `''` means none. Its type sets `T`. */
  value?: T | '' | undefined
  /**
   * The initial value when uncontrolled, and the one `form.reset()` restores. It does not set `T`: it has to be
   * one of its values, or `''`. Defaults to `''`.
   */
  defaultValue?: NoInfer<T> | '' | undefined
  /**
   * The user chose an option with a different value: the value (typed as `T`, never `''`) and the event
   * (`SelectChangeEvent`). Not called by `form.reset()`, like the native `change`.
   */
  onValueChange?: ((value: T, event: SelectChangeEvent) => void) | undefined
  /** The list open or closed, controlled. Without it, the select keeps its own state. */
  open?: boolean | undefined
  /** Initial open state when uncontrolled. Defaults to `false`. */
  defaultOpen?: boolean | undefined
  /** The user asked to open or close the list, with the reason (`SelectOpenChangeReason`). */
  onOpenChange?: ((open: boolean, reason: SelectOpenChangeReason) => void) | undefined
  /**
   * Error state set by the app: error colors and `aria-invalid`. Put the message in `SelectSupporting`. It wins
   * over the browser's validation message.
   */
  error?: boolean | undefined
  /** Disabled: not focusable, not submitted and not validated, like a disabled `<select>`. */
  disabled?: boolean | undefined
  /** A value is required to submit the form (native validation, `aria-required`). */
  required?: boolean | undefined
  /** The name the value is submitted under. */
  name?: string | undefined
  /** The `id` of the `<form>` the value belongs to, when the select is outside it. */
  form?: string | undefined
  /**
   * The hidden native `<select>` failed validation (the form was submitted without a value). The field shows the
   * error itself, so the browser's bubble does not appear; this still receives the `invalid` event.
   */
  onInvalid?: ((event: FormEvent<HTMLSelectElement>) => void) | undefined
  /**
   * Ref to the hidden native `<select>` that takes part in the form, for its validity API
   * (`setCustomValidity`, `validity`, `reportValidity`).
   */
  inputRef?: Ref<HTMLSelectElement> | undefined
  /** Ref to the field (`role="combobox"`), the element that takes focus. */
  ref?: Ref<HTMLDivElement> | undefined
  /** The parts: `SelectLabel`, `SelectLeading`, `SelectSupporting` and `SelectContent` with the options. */
  children?: ReactNode
}

/**
 * Material 3 select (the "exposed dropdown menu"), built by composition like `TextField`: the text
 * field box (filled or outlined, floating label, supporting text, error) that opens a list of
 * options, with the WAI-ARIA APG "select-only combobox" pattern. It submits with `name` in a
 * `<form>`, and `required` takes part in native validation. The parts are direct children, placed
 * by class (their order does not matter):
 *
 * ```tsx
 * <Select variant="outlined" name="subject" required value={v} onValueChange={setV} error={!!err}>
 *   <SelectLabel>Subject</SelectLabel>
 *   <SelectContent>
 *     <SelectOption value="general">General question</SelectOption>
 *     <SelectGroup>
 *       <SelectGroupLabel>Sales</SelectGroupLabel>
 *       <SelectOption value="billing">Billing</SelectOption>
 *     </SelectGroup>
 *   </SelectContent>
 *   <SelectSupporting>{err ?? 'We answer within 48 hours'}</SelectSupporting>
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
 * - **Validation:** when a form submission fails because no value is chosen (`required`) or the hidden
 *   `<select>` is invalid (`setCustomValidity` through `inputRef`), the field takes the error colors and
 *   `aria-invalid`, shows the browser's `validationMessage` in `SelectSupporting` (or in a supporting line of
 *   its own) instead of the browser's bubble, and gets focus if it is the form's first invalid field. The
 *   error goes away once a value is chosen, and `form.reset()` clears it. Your own `error` wins.
 * - Native props, `id` and `ref` go to the combobox element; `className` and `style` to the field
 *   box. Default width 280 px, like `TextField`.
 * - The field shows the chosen option's text already in the server HTML when the option is a
 *   `SelectOption` written inside `SelectContent` (or a `SelectGroup`) with plain-text children or
 *   `textValue`.
 * - **Typed value:** `Select` is generic in `T`, the type of the value, which comes from `value` (or from an
 *   annotated `onValueChange`); without them it is `string`. `onValueChange` then receives your union, without
 *   a cast. The `value` of each `SelectOption` stays a `string` and has to be one of the values of `T`:
 *
 * ```tsx
 * type Palette = 'baseline' | 'green' | 'violet'
 * const [palette, setPalette] = useState<Palette>('baseline')
 *
 * <Select name="palette" value={palette} onValueChange={setPalette}>
 *   <SelectLabel>Palette</SelectLabel>
 *   <SelectContent>
 *     <SelectOption value="baseline">Baseline</SelectOption>
 *     <SelectOption value="green">Green</SelectOption>
 *     <SelectOption value="violet">Violet</SelectOption>
 *   </SelectContent>
 * </Select>
 * ```
 *
 * @typeParam T - The type of the value: a union of strings of your app (`'light' | 'dark'`), inferred from
 *   `value` or from an annotated `onValueChange` (never from `defaultValue`).
 */
export function Select<T extends string = string>({
  variant = 'filled',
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
}: SelectProps<T>) {
  const id = useId()
  const comboboxId = props.id ?? `${id}combobox`
  const defaultLabelId = `${id}label`
  const defaultSupportingId = `${id}supporting`
  const listboxId = `${id}listbox`
  // anchor-name tiene que ser un <dashed-ident>: sin los caracteres que pone useId.
  const anchorName = `--mk-select-${id.replace(/[^a-zA-Z0-9_-]/g, '')}`

  const [uncontrolledValue, setUncontrolledValue] = useState<string>(defaultValue)
  const controlled = controlledValue !== undefined
  const value = controlled ? controlledValue : uncontrolledValue
  const { isOpen, setOpen } = useOpenState<SelectOpenChangeReason>({ open, defaultOpen, onOpenChange })
  const expanded = isOpen && !disabled
  const [activeId, setActiveId] = useState<string | null>(null)

  // Las partes del campo y el texto del valor, desde los hijos (también en el servidor). Las partes
  // además registran su id al montar, para las que vienen dentro de un componente propio.
  const scan: Scan = { labelId: null, supportingId: null, text: undefined }
  scanChildren(children, value, { label: defaultLabelId, supporting: defaultSupportingId }, scan)
  const [registeredLabelId, setLabelId] = useState<string | null>(null)
  const [registeredSupportingId, setSupportingId] = useState<string | null>(null)
  const labelId = registeredLabelId ?? scan.labelId
  const supportingId = registeredSupportingId ?? scan.supportingId

  const fieldRef = useRef<HTMLDivElement | null>(null)
  const boxRef = useRef<HTMLSpanElement | null>(null)
  const comboboxRef = useRef<HTMLDivElement | null>(null)
  const listboxRef = useRef<HTMLDivElement | null>(null)
  const nativeRef = useRef<HTMLSelectElement | null>(null)
  const setComboboxRef = useMemo(() => mergeRefs<HTMLDivElement>(comboboxRef, ref), [ref])
  const setNativeRef = useMemo(() => mergeRefs<HTMLSelectElement>(nativeRef, inputRef), [inputRef])
  const native = useNativeValidation(nativeRef, { onInvalid, form })
  const typeahead = useRef(createTypeahead())
  // La opción que se activa al abrir: la elegida o la primera (o la que pidió la tecla).
  const openTarget = useRef<'selected' | 'first' | 'last' | HTMLElement>('selected')

  // Respaldo del texto: si el render no lo pudo sacar de los hijos, se lee de la opción en el DOM (las
  // opciones están siempre montadas en la lista oculta) y se sigue con un MutationObserver.
  const resolved = value === '' || scan.text !== undefined
  const [domText, setDomText] = useState('')
  const warnedText = useRef({})
  useLayoutEffect(() => {
    const listbox = listboxRef.current
    if (resolved || !listbox) return
    const update = () => {
      const option = [...listbox.querySelectorAll<HTMLElement>(OPTION_SELECTOR)].find(
        (o) => o.dataset['value'] === value,
      )
      setDomText(option ? optionText(option) : '')
      if (option && isDevelopment()) {
        mkWarn(
          'MK_OPTION_TEXT_UNRESOLVED',
          {
            component: 'Select',
            problem:
              "the chosen option's text could not be read from its props, so the server HTML shows an empty field until hydration",
            fix: 'give the SelectOption plain-text children or a textValue, and write it directly inside SelectContent or a SelectGroup',
          },
          { value },
          { once: warnedText.current },
        )
      }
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
  }, [resolved, value])
  const display = value === '' ? '' : (scan.text ?? domText)

  const commit = useCallback(
    (next: string, event: SelectChangeEvent) => {
      if (next === value) return
      if (!controlled) setUncontrolledValue(next)
      // El valor sale del `data-value` de la opción (texto); que esté en `T` es el contrato documentado (ADR-0055).
      onValueChange?.(next as T, event)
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

  const requestOpen = (target: typeof openTarget.current) => {
    openTarget.current = target
    if (expanded) applyOpenTarget()
    else setOpen(true, 'trigger')
  }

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

  // Abierta: un clic afuera de la caja (que contiene la lista) la cierra (el foco queda donde lo puso
  // el clic); sin anchor positioning, seguir a la caja al desplazarse la página.
  useEffect(() => {
    if (!expanded) return
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null
      if (!target || fieldRef.current?.contains(target)) return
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
  const latest = useRef({ controlled, defaultValue, value })
  latest.current = { controlled, defaultValue, value }
  useEffect(() => {
    const owner = nativeRef.current?.form
    if (!owner) return
    const onReset = () => {
      setTimeout(() => {
        const { controlled: isControlled, defaultValue: initial, value: current } = latest.current
        if (!isControlled) setUncontrolledValue(initial)
        const native = nativeRef.current
        if (native) native.value = isControlled ? current : initial
      })
    }
    owner.addEventListener('reset', onReset)
    return () => owner.removeEventListener('reset', onReset)
  }, [form])

  // Sin nombre accesible (MK_FIELD_UNNAMED, ADR-0035): medido en el DOM un cuadro después de montar.
  const warnedName = useRef({})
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
          fix: 'add a <SelectLabel> to the Select (<SelectLabel>Subject</SelectLabel>), or pass aria-label or aria-labelledby to the <Select>',
        },
        undefined,
        { once: warnedName.current },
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
    if (next && fieldRef.current?.contains(next)) return
    setOpen(false, 'focus-out')
  }

  // Un clic en la caja (también en la etiqueta, los iconos o el borde) abre o cierra, salvo en el
  // texto de ayuda y en la lista (que está dentro de la caja en el árbol de React y en el DOM).
  const handleFieldClick = (e: MouseEvent<HTMLDivElement>) => {
    if (disabled || e.button !== 0) return
    if ((e.target as Element).closest('.mk-text-field-supporting, .mk-select-native, .mk-select-listbox')) return
    comboboxRef.current?.focus()
    if (expanded) setOpen(false, 'trigger')
    else requestOpen('selected')
  }

  const ariaLabel = props['aria-label']
  const labelledBy = props['aria-labelledby'] ?? (labelId && !ariaLabel ? labelId : undefined)
  // El error del navegador (ADR-0054): el `error` de la app gana; sin SelectSupporting, una línea propia.
  const nativeMessage = error ? null : native.message
  const inError = error || native.message !== null
  const errorLineId = nativeMessage !== null && supportingId === null ? `${id}error` : null
  const describedBy = [props['aria-describedby'], supportingId ?? errorLineId].filter(Boolean).join(' ') || undefined

  const ctx = useMemo<SelectContextValue>(
    () => ({
      variant,
      value,
      activeId,
      setActiveId,
      choose,
      labelId: defaultLabelId,
      supportingId: defaultSupportingId,
      message: nativeMessage,
      setLabelId,
      setSupportingId,
      listboxRef,
      listboxId,
      anchorName,
      listName: labelledBy ? { 'aria-labelledby': labelledBy } : { 'aria-label': ariaLabel },
    }),
    [variant, value, activeId, choose, defaultLabelId, defaultSupportingId, nativeMessage, listboxId, anchorName, labelledBy, ariaLabel],
  )

  const populated = display !== ''

  return (
    <SelectContext value={ctx}>
      <div
        ref={fieldRef}
        className={cx('mk-text-field mk-select', className)}
        style={style}
        data-variant={variant}
        data-error={inError || undefined}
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
          aria-invalid={inError || undefined}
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
        {/* El valor en el formulario y la validación nativa (ver arriba). Con `value`, React marca la
            opción elegida también en el HTML del servidor. */}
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
          onInvalid={native.handleInvalid}
          // El foco que llega al control inválido al enviar (lo pone useNativeValidation) pasa al combobox.
          onFocus={() => comboboxRef.current?.focus()}
        >
          <option value="" />
          {value !== '' && <option value={value}>{display}</option>}
        </select>
        {children}
        {errorLineId !== null && (
          <div id={errorLineId} className="mk-text-field-supporting">
            {nativeMessage}
          </div>
        )}
      </div>
    </SelectContext>
  )
}

// Registra en el Select el id de una parte del campo (para las que vienen envueltas en otro componente).
function useRegisteredId(id: string, register: (id: string | null) => void) {
  useLayoutEffect(() => {
    register(id)
    return () => register(null)
  }, [id, register])
}

export interface SelectLabelProps extends HTMLAttributes<HTMLSpanElement> {
  /** The label text. In the outlined field it is repeated, hidden, to open the border's notch. */
  children?: ReactNode
}

/**
 * The field's label, the same as `TextFieldLabel`: in place of the text at rest (Body Large), it
 * floats up (Body Small) with focus or a value. It names the field and the list (`aria-labelledby`;
 * not a `<label>`, since the combobox is not a labelable element).
 *
 * In the outlined field it also draws the border with a notch (a hidden `<fieldset>`/`<legend>`), so
 * its content should be plain text.
 */
export function SelectLabel({ id, className, children, ...props }: SelectLabelProps) {
  const ctx = useSelect('SelectLabel')
  const ownId = id ?? ctx.labelId
  useRegisteredId(ownId, ctx.setLabelId)
  return (
    <>
      <span {...props} id={ownId} className={cx('mk-text-field-label', className)}>
        {children}
      </span>
      {ctx.variant === 'outlined' && (
        <fieldset className="mk-text-field-outline" aria-hidden="true">
          <legend className="mk-text-field-notch">
            <span>{children}</span>
          </legend>
        </fieldset>
      )}
    </>
  )
}

export interface SelectSupportingProps extends HTMLAttributes<HTMLDivElement> {}

/**
 * Text below the field (Body Small), the same as `TextFieldSupporting`: the field's description
 * (`aria-describedby`). With `error` on the `Select` it takes the error color: to show your error
 * message, change its content. After a failed form submission it shows the browser's
 * `validationMessage` instead, until a value is chosen (unless the `Select` has `error`).
 */
export function SelectSupporting({ id, className, children, ...props }: SelectSupportingProps) {
  const ctx = useSelect('SelectSupporting')
  const ownId = id ?? ctx.supportingId
  useRegisteredId(ownId, ctx.setSupportingId)
  return (
    <div {...props} id={ownId} className={cx('mk-text-field-supporting', className)}>
      {ctx.message ?? children}
    </div>
  )
}

export interface SelectContentProps extends Omit<HTMLAttributes<HTMLDivElement>, 'role' | 'color'> {
  /** Ref to the list (`role="listbox"`, a popover). */
  ref?: Ref<HTMLDivElement> | undefined
  /** The options: `SelectOption` and `SelectGroup` (with its `SelectGroupLabel`). */
  children?: ReactNode
}

/**
 * The list of options (`role="listbox"`), drawn as a Material 3 menu like `MenuContent`: a popover
 * in the top layer, as wide as the field, below it (above if there is no room), scrolling when
 * long. Named like the field. Always mounted, hidden while closed. Native props, `className`,
 * `style` and `ref` go to the list.
 */
export function SelectContent({ className, style, children, ref, onMouseDown, ...props }: SelectContentProps) {
  const ctx = useSelect('SelectContent')
  const { listboxRef } = ctx
  const setRef = useMemo(() => mergeRefs<HTMLDivElement>(listboxRef, ref), [listboxRef, ref])
  return (
    <div
      {...ctx.listName}
      {...props}
      ref={setRef}
      id={ctx.listboxId}
      role="listbox"
      popover="manual"
      className={cx('mk-menu mk-select-listbox', className)}
      data-color="standard"
      style={{ ...style, '--_anchor': ctx.anchorName } as CSSProperties}
      onMouseDown={(e) => {
        onMouseDown?.(e)
        // Un clic en la lista no le saca el foco al combobox (APG).
        if (e.button === 0) e.preventDefault()
      }}
    >
      {children}
    </div>
  )
}

export interface SelectOptionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'role' | 'onSelect'> {
  /** The value the select takes (and submits) when this option is chosen. Not empty. */
  value: string
  /**
   * The text shown in the field and matched by typing. Needed when the content is not plain text
   * (development builds warn with `MK_OPTION_TEXT_UNRESOLVED`); defaults to the option's text.
   */
  textValue?: string | undefined
  /** Disabled: announced (`aria-disabled`), skipped by the keyboard and not chosen by a click. */
  disabled?: boolean | undefined
  /** Ref to the option element. */
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * An option of a `Select` (`role="option"`), inside `SelectContent` or a `SelectGroup`, drawn as a
 * Material 3 menu item: 48 px rows, Label Large, the chosen one in `tertiary-container`. It never
 * takes focus: the keyboard marks the active option with `aria-activedescendant` and
 * `aria-selected`.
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

const SelectGroupContext = createContext<GroupLabelRegistry | null>(null)

export interface SelectGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'role'> {
  /** Ref to the group element. */
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * A group of options inside `SelectContent` (`role="group"`, named by its `SelectGroupLabel`). The
 * keyboard moves through the options of all groups as one list.
 *
 * ```tsx
 * <SelectGroup>
 *   <SelectGroupLabel>Fruit</SelectGroupLabel>
 *   <SelectOption value="apple">Apple</SelectOption>
 * </SelectGroup>
 * ```
 */
export function SelectGroup({ className, ...props }: SelectGroupProps) {
  useSelect('SelectGroup')
  const { registry, labelledBy } = useGroupLabel(props['aria-labelledby'])
  return (
    <SelectGroupContext value={registry}>
      <div {...props} role="group" aria-labelledby={labelledBy} className={cx('mk-select-group', className)} />
    </SelectGroupContext>
  )
}

export interface SelectGroupLabelProps extends HTMLAttributes<HTMLDivElement> {
  /** Ref to the label element. */
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * The heading of a `SelectGroup` (the kit's menu section label: 32 px, Label Large,
 * `on-surface-variant`). It names the group (`aria-labelledby`), without passing ids. It is not an
 * option: the arrows and the typeahead skip it.
 *
 * ```tsx
 * <SelectGroup><SelectGroupLabel>Fruit</SelectGroupLabel>…</SelectGroup>
 * ```
 */
export function SelectGroupLabel({ className, ...props }: SelectGroupLabelProps) {
  const registry = use(SelectGroupContext)
  if (!registry) throw partOutsideParent('SelectGroupLabel', 'SelectGroup')
  // La base (src/internal/group-label.tsx), común con MenuGroupLabel: marcado, clase y registro del id.
  return <GroupLabel {...props} registry={registry} className={cx('mk-select-group-label', className)} />
}
