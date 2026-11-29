'use client'
// Organismo interactivo (ADR-0003). Menu guarda el estado abierto/cerrado (controlado o no) y lo
// comparte por contexto; MenuTrigger agrega al botón del usuario los atributos ARIA y los
// eventos que lo abren; MenuContent muestra el popover, mueve el foco, escucha el teclado y el
// clic afuera, y espera el fin de la animación de salida; MenuItem avisa la elección y cierra.
// Todo eso necesita estado, efectos, contexto o eventos, así que estas cuatro partes son cliente.
// MenuDivider, MenuItemLeading y MenuItemTrailing no necesitan nada de eso y son universales:
// están en MenuSlots.tsx.
//
// Posicionamiento: CSS anchor positioning, con un respaldo en JavaScript para navegadores que
// no lo tienen (ADR-0007), compartido con Tooltip en src/internal/anchor-position.ts.

import {
  cloneElement,
  createContext,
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
  type HTMLAttributes,
  type ButtonHTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react'
import { FocusRing } from '../../atoms/FocusRing/FocusRing.tsx'
import { Ripple } from '../../atoms/Ripple/Ripple.tsx'
import { StateLayer } from '../../atoms/StateLayer/StateLayer.tsx'
import { mergeRefs } from '../../internal/merge-refs.ts'
import { partOutsideParent, triggerNotElement } from '../../internal/diagnostics.ts'
import { settleAnimations } from '../../internal/settle-animations.ts'
import { followAnchor, placeNextTo } from '../../internal/anchor-position.ts'
import { useOpenState } from '../../internal/open-state.ts'

/** Elemento que recibe el foco al abrir. */
type FocusTarget = 'first' | 'last'
/**
 * Why a menu asked to open or close (`onOpenChange(open, reason)`):
 * - `trigger`: the trigger opened it (click, Enter, Space, Arrow Down or Arrow Up) or closed it
 *   (a click on it while open);
 * - `escape`: Escape inside the menu (focus goes back to the trigger);
 * - `select`: an item was chosen (unless its `onSelect` called `preventDefault()`);
 * - `tab`: Tab left the menu (focus moves on from the trigger);
 * - `outside`: a click outside the menu and the trigger (focus stays where the click put it).
 */
export type MenuOpenChangeReason = 'trigger' | 'escape' | 'select' | 'tab' | 'outside'

interface MenuContextValue {
  open: boolean
  /** Abre (o, si ya está abierto, enfoca) y lleva el foco al primer o al último elemento. */
  requestOpen: (focus: FocusTarget) => void
  requestClose: (reason: MenuOpenChangeReason) => void
  /** Cambia en cada pedido de apertura, para volver a enfocar aunque `open` no cambie. */
  focusRequest: number
  focusTarget: RefObject<FocusTarget>
  /** Devolver el foco al disparador al cerrar (no tras un clic afuera). */
  returnFocus: RefObject<boolean>
  triggerRef: RefObject<HTMLElement | null>
  contentRef: RefObject<HTMLDivElement | null>
  triggerId: string | undefined
  setTriggerId: (id: string | undefined) => void
  generatedTriggerId: string
  contentId: string
  anchorName: string
}

const MenuContext = createContext<MenuContextValue | null>(null)

/**
 * El estado del Menu más cercano; fuera de uno lanza `MK_PART_OUTSIDE_PARENT` con el nombre de la
 * parte. Exportado para las partes de otros componentes que van dentro de un Menu
 * (`SplitButtonTrigger`), que así nombran su propio error; no está en el índice público.
 */
export function useMenu(part: string): MenuContextValue {
  const ctx = use(MenuContext)
  if (!ctx) throw partOutsideParent(part, 'Menu')
  return ctx
}

const cx = (base: string, extra: string | undefined) => (extra ? `${base} ${extra}` : base)

const ITEM_SELECTOR = '[role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"]'

/** Elementos del menú en orden, incluidos los deshabilitados (APG: se enfocan, no se activan). */
function menuItems(menu: HTMLElement): HTMLElement[] {
  return [...menu.querySelectorAll<HTMLElement>(ITEM_SELECTOR)].filter((el) => el.checkVisibility())
}

const matchesOpen = (el: HTMLElement) => el.matches(':popover-open')

export interface MenuProps {
  /** Open or closed, controlled. Without it, the menu keeps its own state from `defaultOpen`. */
  open?: boolean | undefined
  /** Initial state when uncontrolled. Defaults to `false`. */
  defaultOpen?: boolean | undefined
  /**
   * The user asked to open or close, with the reason (`MenuOpenChangeReason`): the trigger, Escape,
   * Tab, a click outside or choosing an item. Controlled, the menu only changes when `open` does.
   */
  onOpenChange?: ((open: boolean, reason: MenuOpenChangeReason) => void) | undefined
  children?: ReactNode
}

/**
 * Menú de Material 3 Expressive, con el patrón "menu button" de WAI-ARIA APG. No dibuja ningún
 * elemento: agrupa el disparador (`MenuTrigger`) y el menú (`MenuContent`).
 *
 * ```tsx
 * <Menu>
 *   <MenuTrigger><IconButton label="Más opciones"><MoreVertIcon /></IconButton></MenuTrigger>
 *   <MenuContent>
 *     <MenuItem onSelect={edit}><MenuItemLeading><EditIcon /></MenuItemLeading>Editar</MenuItem>
 *     <MenuDivider />
 *     <MenuItem onSelect={remove}><MenuItemLeading><DeleteIcon /></MenuItemLeading>Eliminar</MenuItem>
 *   </MenuContent>
 * </Menu>
 * ```
 *
 * - **Teclado:** en el disparador, Enter, Espacio y flecha abajo abren y enfocan el primer
 *   elemento; flecha arriba abre y enfoca el último. En el menú, las flechas recorren con vuelta,
 *   Inicio y Fin van a los extremos, una letra enfoca el siguiente elemento que empieza con ella,
 *   Escape cierra y devuelve el foco al disparador, y Tab cierra y sigue al próximo enfocable.
 * - **Elegir** un elemento llama a su `onSelect` y cierra el menú; `event.preventDefault()` en
 *   `onSelect` lo deja abierto (por ejemplo, en un `menuitemcheckbox`).
 * - Un clic fuera del menú y del disparador lo cierra, sin mover el foco.
 */
export function Menu({ open, defaultOpen, onOpenChange, children }: MenuProps) {
  // Abierto controlado o no, con el motivo (src/internal/open-state.ts, ADR-0034).
  const { isOpen, setOpen } = useOpenState({ open, defaultOpen, onOpenChange })
  const [focusRequest, setFocusRequest] = useState(0)
  const [triggerId, setTriggerId] = useState<string | undefined>(undefined)
  const focusTarget = useRef<FocusTarget>('first')
  const returnFocus = useRef(true)
  const triggerRef = useRef<HTMLElement | null>(null)
  const contentRef = useRef<HTMLDivElement | null>(null)
  const id = useId()

  const requestOpen = useCallback(
    (focus: FocusTarget) => {
      focusTarget.current = focus
      setFocusRequest((n) => n + 1)
      setOpen(true, 'trigger')
    },
    [setOpen],
  )

  const requestClose = useCallback(
    (reason: MenuOpenChangeReason) => {
      returnFocus.current = reason !== 'outside'
      setOpen(false, reason)
    },
    [setOpen],
  )

  const ctx = useMemo<MenuContextValue>(() => {
    // anchor-name tiene que ser un <dashed-ident>: sin los caracteres que pone useId.
    const safe = id.replace(/[^a-zA-Z0-9_-]/g, '')
    return {
      open: isOpen,
      requestOpen,
      requestClose,
      focusRequest,
      focusTarget,
      returnFocus,
      triggerRef,
      contentRef,
      triggerId,
      setTriggerId,
      generatedTriggerId: `${id}trigger`,
      contentId: `${id}menu`,
      anchorName: `--mk-menu-${safe}`,
    }
  }, [id, isOpen, requestOpen, requestClose, focusRequest, triggerId])

  return <MenuContext value={ctx}>{children}</MenuContext>
}

/** Props que MenuTrigger agrega o combina en el elemento disparador. */
interface TriggerChildProps {
  id?: string | undefined
  style?: CSSProperties | undefined
  onClick?: ((event: MouseEvent<HTMLElement>) => void) | undefined
  onKeyDown?: ((event: KeyboardEvent<HTMLElement>) => void) | undefined
  ref?: Ref<HTMLElement> | undefined
}

export interface MenuTriggerProps {
  /**
   * El disparador: un único elemento, que tiene que ser (o dibujar) un `<button>` y pasar a ese
   * botón `id`, `style`, `ref`, `onClick`, `onKeyDown` y los `aria-*`; `Button` e `IconButton`
   * lo hacen.
   */
  children: ReactElement<TriggerChildProps>
}

/**
 * Convierte el botón hijo en el disparador del menú, sin agregar elementos: le suma
 * `aria-haspopup="menu"`, `aria-expanded`, `aria-controls`, un `id` (si no tiene uno), el
 * `anchor-name` con el que el menú se ubica a su lado y los eventos que lo abren. Sus propios
 * `onClick`, `onKeyDown`, `style` y `ref` se conservan; un `onClick` que llama a
 * `preventDefault()` evita que el menú se abra o se cierre.
 *
 * ```tsx
 * <MenuTrigger><Button variant="tonal">Ordenar</Button></MenuTrigger>
 * ```
 */
export function MenuTrigger({ children }: MenuTriggerProps) {
  const ctx = useMenu('MenuTrigger')
  // Sin Children.only: su error genérico de React taparía el de matekit (MK_TRIGGER_NOT_ELEMENT),
  // que salta en los mismos casos (varios hijos, un texto, nada).
  const child = children
  if (!isValidElement<TriggerChildProps>(child)) {
    throw triggerNotElement('MenuTrigger', child)
  }
  const { id: ownId, style, onClick, onKeyDown, ref } = child.props
  const id = ownId ?? ctx.generatedTriggerId
  const { setTriggerId } = ctx

  useLayoutEffect(() => {
    setTriggerId(id)
    return () => setTriggerId(undefined)
  }, [id, setTriggerId])

  const mergedRef = useMemo(() => mergeRefs<HTMLElement>(ref, ctx.triggerRef), [ref, ctx.triggerRef])

  return cloneElement(child, {
    id,
    ref: mergedRef,
    style: { ...style, anchorName: ctx.anchorName },
    'aria-haspopup': 'menu',
    'aria-expanded': ctx.open,
    'aria-controls': ctx.contentId,
    onClick: (e: MouseEvent<HTMLElement>) => {
      onClick?.(e)
      if (e.defaultPrevented) return
      // Enter y Espacio en un <button> también llegan acá, como clic.
      if (ctx.open) ctx.requestClose('trigger')
      else ctx.requestOpen('first')
    },
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      onKeyDown?.(e)
      if (e.defaultPrevented) return
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        ctx.requestOpen(e.key === 'ArrowDown' ? 'first' : 'last')
      }
    },
  } as Partial<TriggerChildProps> & Record<`aria-${string}`, unknown>)
}

/** The kit's colour scheme of a menu, the same names as `ToolbarColor`. */
export type MenuColor = 'standard' | 'vibrant'

export interface MenuContentProps extends Omit<HTMLAttributes<HTMLDivElement>, 'color'> {
  /**
   * The kit's colour scheme: `standard` (`surface-container-low` container, selected items in
   * `tertiary-container`) or `vibrant` (`tertiary-container` container, selected in `tertiary`).
   * Defaults to `standard`.
   */
  color?: MenuColor | undefined
  /** Referencia al contenedor (`role="menu"`, un popover). */
  ref?: Ref<HTMLDivElement> | undefined
}

const TYPEAHEAD_RESET_MS = 500

/**
 * El menú: un popover (`popover="manual"`, en la capa superior) con `role="menu"`, ubicado junto
 * al disparador con CSS anchor positioning: debajo y alineado al inicio; si no entra, arriba o
 * hacia el otro lado. Su nombre accesible es el del disparador (`aria-labelledby`).
 *
 * Está siempre montado y oculto mientras el menú está cerrado. Al cerrar, anima la salida y
 * recién después se oculta. Las props nativas, `className`, `style` y `ref` llegan al
 * contenedor. Ancho entre 112 y 280 px según el contenido.
 */
export function MenuContent({
  color = 'standard',
  className,
  style,
  children,
  ref,
  onKeyDown,
  ...props
}: MenuContentProps) {
  const ctx = useMenu('MenuContent')
  const { open, focusRequest, focusTarget, returnFocus, triggerRef, contentRef, requestClose } = ctx
  const mergedRef = useMemo(() => mergeRefs<HTMLDivElement>(ref, contentRef), [ref, contentRef])
  // Salida en curso: identifica el cierre pendiente para anularlo si se vuelve a abrir.
  const closing = useRef<object | null>(null)
  const typeahead = useRef({ text: '', time: 0 })

  // Ubicar el menú: con anchor positioning solo se anota de qué lado quedó (para el origen de
  // la animación); sin él, se calcula la posición (respaldo, ADR-0007).
  const place = useCallback(() => {
    const menu = contentRef.current
    const trigger = triggerRef.current
    if (!menu || !trigger) return
    placeNextTo(menu, trigger)
  }, [contentRef, triggerRef])

  useLayoutEffect(() => {
    const menu = contentRef.current
    if (!menu) return
    if (open) {
      closing.current = null
      menu.removeAttribute('data-closing')
      if (!matchesOpen(menu)) {
        menu.showPopover()
        place()
      }
      const items = menuItems(menu)
      const target = focusTarget.current === 'last' ? items.at(-1) : items[0]
      ;(target ?? menu).focus()
      focusTarget.current = 'first'
      return
    }
    if (!matchesOpen(menu) || closing.current) return
    // Devolver el foco al disparador si estaba en el menú (o se perdió), salvo tras un clic
    // afuera: ahí el usuario eligió otro lugar.
    const active = document.activeElement
    if (returnFocus.current && (!active || active === document.body || menu.contains(active))) {
      triggerRef.current?.focus()
    }
    returnFocus.current = true
    // Salida: data-closing dispara las transiciones (menu.css); se oculta al terminar.
    // getAnimations() fuerza el cálculo de estilos, así que ya las incluye; sin transiciones,
    // la lista está vacía y se oculta enseguida. Mismo patrón que Dialog.
    const token = {}
    closing.current = token
    menu.setAttribute('data-closing', '')
    // src/internal/settle-animations.ts. Si se volvió a abrir, `closing` ya no es esta ficha.
    // Con data-settle-subtree (FabMenuContent, ADR-0033), la salida son transiciones de los
    // elementos y no del contenedor: se esperan también las de los descendientes.
    const subtree = menu.hasAttribute('data-settle-subtree')
    void settleAnimations(menu, () => closing.current === token, { subtree }).then(() => {
      if (closing.current !== token) return
      closing.current = null
      menu.removeAttribute('data-closing')
      if (matchesOpen(menu)) menu.hidePopover()
    })
  }, [open, focusRequest, contentRef, triggerRef, focusTarget, returnFocus, place])

  useLayoutEffect(
    () => () => {
      closing.current = null
    },
    [],
  )

  // Mientras está abierto: clic afuera cierra; sin anchor positioning, seguir al disparador
  // cuando la página se desplaza o cambia de tamaño.
  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null
      if (!target) return
      if (contentRef.current?.contains(target) || triggerRef.current?.contains(target)) return
      requestClose('outside')
    }
    document.addEventListener('pointerdown', onPointerDown, true)
    const unfollow = followAnchor(place)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true)
      unfollow()
    }
  }, [open, contentRef, triggerRef, requestClose, place])

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e)
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return
    const items = menuItems(e.currentTarget)
    const index = items.indexOf(document.activeElement as HTMLElement)
    const focusAt = (i: number) => {
      e.preventDefault()
      items[(i + items.length) % items.length]?.focus()
    }
    switch (e.key) {
      case 'ArrowDown':
        return focusAt(index + 1)
      case 'ArrowUp':
        return focusAt(index < 0 ? -1 : index - 1)
      case 'Home':
        return focusAt(0)
      case 'End':
        return focusAt(-1)
      case 'Escape':
        // stopPropagation: si el menú está dentro de un Dialog, Escape cierra solo el menú.
        e.preventDefault()
        e.stopPropagation()
        requestClose('escape')
        return
      case 'Tab':
        // APG: Tab cierra el menú y sigue al próximo enfocable. El foco pasa primero al
        // disparador y el Tab del navegador (sin preventDefault) avanza desde ahí.
        triggerRef.current?.focus()
        requestClose('tab')
        return
    }
    // Búsqueda por letra: caracteres imprimibles escritos seguidos (menos de 500 ms entre uno y
    // otro) forman el texto buscado; una misma letra repetida recorre los que empiezan con ella.
    if (e.key.length !== 1 || e.key === ' ') return
    const now = Date.now()
    const t = typeahead.current
    t.text = now - t.time > TYPEAHEAD_RESET_MS ? e.key : t.text + e.key
    t.time = now
    const query = t.text.toLocaleLowerCase()
    const repeated = [...query].every((ch) => ch === query[0])
    const search = repeated ? query.slice(0, 1) : query
    const start = repeated ? index + 1 : Math.max(index, 0)
    for (let step = 0; step < items.length; step++) {
      const i = (start + step) % items.length
      if (items[i]?.textContent?.trim().toLocaleLowerCase().startsWith(search)) {
        focusAt(i)
        return
      }
    }
  }

  return (
    <div
      role="menu"
      aria-labelledby={ctx.triggerId}
      {...props}
      ref={mergedRef}
      id={ctx.contentId}
      popover="manual"
      className={cx('mk-menu', className)}
      data-color={color}
      style={{ ...style, '--_anchor': ctx.anchorName } as CSSProperties}
      onKeyDown={handleKeyDown}
    >
      {children}
    </div>
  )
}

interface MenuItemBaseProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'onSelect' | 'disabled' | 'role'> {
  /**
   * Deshabilitado: se anuncia (`aria-disabled`) y se puede enfocar con las flechas, como pide
   * APG para los menús, pero no se activa.
   */
  disabled?: boolean | undefined
  /**
   * Se eligió el elemento (clic, Enter o Espacio). Después el menú se cierra y el foco vuelve al
   * disparador; `event.preventDefault()` lo deja abierto.
   */
  onSelect?: ((event: MouseEvent<HTMLButtonElement>) => void) | undefined
  /** Referencia al `<button>`. */
  ref?: Ref<HTMLButtonElement> | undefined
}

/** Elemento común (`role="menuitem"`): una acción. */
interface MenuItemActionProps extends MenuItemBaseProps {
  type?: 'item' | undefined
  selected?: undefined
}

/**
 * Elemento seleccionable: el "selected" de Material 3. `radio` es una opción entre varias
 * (`menuitemradio`, como `SelectableDropdownMenuItem` de Compose, rol RadioButton);
 * `checkbox` se activa y desactiva solo (`menuitemcheckbox`, como `CheckableDropdownMenuItem`,
 * rol Checkbox). `selected` se anuncia como `aria-checked`.
 */
interface MenuItemSelectableProps extends MenuItemBaseProps {
  type: 'radio' | 'checkbox'
  selected: boolean
}

export type MenuItemProps = MenuItemActionProps | MenuItemSelectableProps

const ROLES = { item: 'menuitem', radio: 'menuitemradio', checkbox: 'menuitemcheckbox' } as const

/**
 * Elemento del menú, sobre un `<button>` fuera del orden de Tab (`tabindex="-1"`): el foco se
 * mueve con las flechas. 44 px de alto con 2 px arriba y abajo (filas de 48), capa de estado,
 * onda y anillo de foco.
 *
 * El texto va como hijo; el icono inicial, en `MenuItemLeading`, y el contenido final (atajo,
 * icono), en `MenuItemTrailing`. Si el texto mezcla elementos (`Abrir <b>todo</b>`), conviene
 * envolverlo en un `<span>`.
 *
 * ```tsx
 * <MenuItem type="radio" selected={sort === 'name'} onSelect={() => setSort('name')}>
 *   <MenuItemLeading>{sort === 'name' ? <CheckIcon /> : null}</MenuItemLeading>
 *   Nombre
 * </MenuItem>
 * ```
 */
export function MenuItem({
  type = 'item',
  selected,
  disabled = false,
  onSelect,
  onClick,
  className,
  children,
  ...props
}: MenuItemProps) {
  const { requestClose } = useMenu('MenuItem')

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (disabled) {
      e.preventDefault()
      return
    }
    onClick?.(e)
    onSelect?.(e)
    if (!e.defaultPrevented) requestClose('select')
  }

  return (
    <button
      {...props}
      type="button"
      role={ROLES[type]}
      aria-checked={type === 'item' ? undefined : selected}
      aria-disabled={disabled || undefined}
      tabIndex={-1}
      className={cx('mk-menu-item', className)}
      onClick={handleClick}
    >
      <StateLayer />
      <Ripple />
      <FocusRing />
      {children}
    </button>
  )
}
