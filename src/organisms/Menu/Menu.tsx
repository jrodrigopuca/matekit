'use client'
// Organismo interactivo (ADR-0003). Menu guarda el estado abierto/cerrado (controlado o no) y lo
// comparte por contexto; MenuTrigger agrega al botón del usuario los atributos ARIA y los
// eventos que lo abren; MenuContent muestra el popover, mueve el foco, escucha el teclado y el
// clic afuera, y espera el fin de la animación de salida; MenuItem avisa la elección y cierra.
// Todo eso necesita estado, efectos, contexto o eventos, así que estas cuatro partes son cliente.
// MenuGroup, MenuGroupLabel y MenuItemSupporting también son cliente: comparten por contexto el id
// de la etiqueta del grupo (con la base de src/internal/group-label.tsx, común con SelectGroupLabel)
// y el del texto de apoyo del elemento (ADR-0039). MenuDivider,
// MenuItemLeading y MenuItemTrailing no necesitan nada de eso y son universales: están en
// MenuSlots.tsx.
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
import { mkWarn, partOutsideParent, triggerNotElement } from '../../internal/diagnostics.ts'
import { settleAnimations } from '../../internal/settle-animations.ts'
import { followAnchor, placeNextTo } from '../../internal/anchor-position.ts'
import { useOpenState } from '../../internal/open-state.ts'
import { createTypeahead, typeaheadMatch } from '../../internal/typeahead.ts'
import { useRegisteredId } from '../../internal/modal-dialog.ts'
import { GroupLabel, useGroupLabel, type GroupLabelRegistry } from '../../internal/group-label.tsx'
import { isDevelopment } from '../../internal/dev.ts'

// Elemento que recibe el foco al abrir.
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
  // Abre (o, si ya está abierto, enfoca) y lleva el foco al primer o al último elemento.
  requestOpen: (focus: FocusTarget) => void
  requestClose: (reason: MenuOpenChangeReason) => void
  // Cambia en cada pedido de apertura, para volver a enfocar aunque `open` no cambie.
  focusRequest: number
  focusTarget: RefObject<FocusTarget>
  // Devolver el foco al disparador al cerrar (no tras un clic afuera).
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

// El estado del Menu más cercano; fuera de uno lanza `MK_PART_OUTSIDE_PARENT` con el nombre de la
// parte. Exportado para las partes de otros componentes que van dentro de un Menu
// (`SplitButtonTrigger`), que así nombran su propio error; no está en el índice público.
export function useMenu(part: string): MenuContextValue {
  const ctx = use(MenuContext)
  if (!ctx) throw partOutsideParent(part, 'Menu')
  return ctx
}

const cx = (base: string, extra: string | undefined) => (extra ? `${base} ${extra}` : base)

const ITEM_SELECTOR = '[role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"]'

// Elementos del menú en orden, incluidos los deshabilitados (APG: se enfocan, no se activan).
function menuItems(menu: HTMLElement): HTMLElement[] {
  return [...menu.querySelectorAll<HTMLElement>(ITEM_SELECTOR)].filter((el) => el.checkVisibility())
}

const matchesOpen = (el: HTMLElement) => el.matches(':popover-open')

const GROUP_CLASS = 'mk-menu-group'
const isGroup = (el: Element) => el.classList.contains(GROUP_CLASS)
const isGroupedMenu = (menu: HTMLElement) => [...menu.children].some(isGroup)

// El puntero cayó en la barra de desplazamiento del propio menú: fuera de su caja de relleno, que es
// donde se dibuja el contenido (offsetX y offsetY se miden desde el borde de relleno, sin la escala
// de la entrada; en RTL la barra queda a la izquierda y offsetX da negativo).
function onScrollbar(menu: HTMLElement, e: PointerEvent): boolean {
  return e.offsetX < 0 || e.offsetY < 0 || e.offsetX >= menu.clientWidth || e.offsetY >= menu.clientHeight
}

// Texto de un elemento para la búsqueda por letra: el de la etiqueta, sin el texto de apoyo
// (MenuItemSupporting), que va debajo y no es parte del nombre.
const SUPPORTING_CLASS = 'mk-menu-item-supporting'
function itemText(item: HTMLElement): string {
  let text = ''
  for (const node of item.childNodes) {
    if (node instanceof HTMLElement && node.classList.contains(SUPPORTING_CLASS)) continue
    text += node.textContent ?? ''
  }
  return text
}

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
 * Material 3 Expressive menu, with the WAI-ARIA APG "menu button" pattern. It renders no element:
 * it groups the trigger (`MenuTrigger`) and the menu (`MenuContent`).
 *
 * ```tsx
 * <Menu>
 *   <MenuTrigger><IconButton label="More options"><MoreVertIcon /></IconButton></MenuTrigger>
 *   <MenuContent>
 *     <MenuItem onSelect={edit}><MenuItemLeading><EditIcon /></MenuItemLeading>Edit</MenuItem>
 *     <MenuDivider />
 *     <MenuItem onSelect={remove}><MenuItemLeading><DeleteIcon /></MenuItemLeading>Delete</MenuItem>
 *   </MenuContent>
 * </Menu>
 * ```
 *
 * - **Keyboard:** on the trigger, Enter, Space and Down Arrow open the menu and focus the first
 *   item; Up Arrow opens it and focuses the last one. In the menu, the arrows move with
 *   wrap-around, Home and End go to the ends, a letter focuses the next item that starts with it,
 *   Escape closes and returns focus to the trigger, and Tab closes and moves to the next focusable.
 * - **Choosing** an item calls its `onSelect` and closes the menu; `event.preventDefault()` in
 *   `onSelect` keeps it open (for example, in a `menuitemcheckbox`).
 * - A click outside the menu and the trigger closes it, without moving focus.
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

// Props que MenuTrigger agrega o combina en el elemento disparador.
interface TriggerChildProps {
  id?: string | undefined
  style?: CSSProperties | undefined
  onClick?: ((event: MouseEvent<HTMLElement>) => void) | undefined
  onKeyDown?: ((event: KeyboardEvent<HTMLElement>) => void) | undefined
  ref?: Ref<HTMLElement> | undefined
}

export interface MenuTriggerProps {
  /**
   * The trigger: a single element, which must be (or render) a `<button>` and pass `id`, `style`,
   * `ref`, `onClick`, `onKeyDown` and the `aria-*` attributes to that button; `Button` and
   * `IconButton` do.
   */
  children: ReactElement<TriggerChildProps>
}

/**
 * Turns the child button into the menu's trigger, without adding elements: it adds
 * `aria-haspopup="menu"`, `aria-expanded`, `aria-controls`, an `id` (if it has none), the
 * `anchor-name` the menu uses to sit next to it and the events that open it. Its own `onClick`,
 * `onKeyDown`, `style` and `ref` are kept; an `onClick` that calls `preventDefault()` keeps the menu
 * from opening or closing.
 *
 * ```tsx
 * <MenuTrigger><Button variant="tonal">Sort</Button></MenuTrigger>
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

/** The kit's color scheme of a menu, the same names as `ToolbarColor`. */
export type MenuColor = 'standard' | 'vibrant'

export interface MenuContentProps extends Omit<HTMLAttributes<HTMLDivElement>, 'color'> {
  /**
   * The kit's color scheme: `standard` (`surface-container-low` container, selected items in
   * `tertiary-container`) or `vibrant` (`tertiary-container` container, selected in `tertiary`).
   * Defaults to `standard`.
   */
  color?: MenuColor | undefined
  /** Ref to the container (`role="menu"`, a popover). */
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * The menu: a popover (`popover="manual"`, in the top layer) with `role="menu"`, placed next to the
 * trigger with CSS anchor positioning: below and start-aligned; if it does not fit, above or
 * towards the other side. Its accessible name is the trigger's (`aria-labelledby`).
 *
 * It is always mounted, and hidden while the menu is closed. On close, it animates its exit and
 * only then hides. Native props, `className`, `style` and `ref` reach the container. Width between
 * 112 and 280 px depending on the content.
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
  const typeahead = useRef(createTypeahead())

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
    const menu = contentRef.current
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null
      if (!target) return
      // Con grupos, el contenedor solo recibe el puntero si tiene una barra clásica (abajo): un toque
      // en su borde transparente o entre dos grupos es afuera; en la barra, no.
      if (target === menu && isGroupedMenu(menu) && !onScrollbar(menu, e)) {
        requestClose('outside')
        return
      }
      if (menu?.contains(target) || triggerRef.current?.contains(target)) return
      requestClose('outside')
    }
    document.addEventListener('pointerdown', onPointerDown, true)
    const unfollow = followAnchor(place)
    // Barra de desplazamiento clásica (no superpuesta: Windows, o macOS con "mostrar siempre"): ocupa
    // ancho. Con grupos, el contenedor no toma el puntero (menu.css) y la barra, que es suya, no se
    // podría arrastrar; data-classic-scrollbar le devuelve el puntero. Se mide al abrir y cada vez que
    // el menú cambia de tamaño (la barra aparece cuando el contenido pasa el alto máximo).
    const measure = () => {
      if (menu) menu.toggleAttribute('data-classic-scrollbar', menu.offsetWidth - menu.clientWidth > 0)
    }
    const resize = new ResizeObserver(measure)
    if (menu) resize.observe(menu)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true)
      unfollow()
      resize.disconnect()
    }
  }, [open, contentRef, triggerRef, requestClose, place])

  // Con algún MenuGroup, un hijo directo que no es un grupo (un MenuItem, un MenuDivider) queda sin
  // superficie: el contenedor ya no pinta (menu.css, `:has(> .mk-menu-group)`). Se revisa en el DOM
  // después de cada render, como el ButtonGroup, para ver también lo que dibuja otro componente; el
  // contenido está montado aunque el menú esté cerrado. Solo en desarrollo, una vez por instancia.
  const warnedLoose = useRef({})
  useEffect(() => {
    const menu = contentRef.current
    if (!menu || !isDevelopment()) return
    const children = [...menu.children]
    if (!children.some(isGroup)) return
    const loose = children.filter((el) => !isGroup(el))
    if (loose.length === 0) return
    mkWarn(
      'MK_MENU_ITEM_OUTSIDE_GROUP',
      {
        component: 'MenuContent',
        problem: 'a menu with MenuGroup children also has a direct child outside any group, which sits on no surface (with groups, the menu paints no background or shadow; each group does)',
        fix: 'put every item, divider and label inside a <MenuGroup>; to separate groups, use another <MenuGroup> instead of a <MenuDivider> between them',
      },
      { elements: loose.map((el) => el.getAttribute('role') ?? el.tagName.toLowerCase()) },
      { once: warnedLoose.current },
    )
  })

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
    // Búsqueda por letra (src/internal/typeahead.ts).
    if (e.key.length !== 1 || e.key === ' ') return
    const texts = items.map(itemText)
    const match = typeaheadMatch(typeahead.current, e.key, texts, index)
    if (match >= 0) focusAt(match)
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
   * Disabled: announced (`aria-disabled`) and focusable with the arrows, as APG asks for menus, but
   * it does not activate.
   */
  disabled?: boolean | undefined
  /**
   * The item was chosen (click, Enter or Space). Then the menu closes and focus returns to the
   * trigger; `event.preventDefault()` keeps it open.
   */
  onSelect?: ((event: MouseEvent<HTMLButtonElement>) => void) | undefined
  /** Ref to the `<button>`. */
  ref?: Ref<HTMLButtonElement> | undefined
}

/** Regular item (`role="menuitem"`): an action. */
interface MenuItemActionProps extends MenuItemBaseProps {
  type?: 'item' | undefined
  selected?: undefined
}

/**
 * Selectable item: Material 3's "selected". `radio` is one option among several (`menuitemradio`,
 * like Compose's `SelectableDropdownMenuItem`, role RadioButton); `checkbox` toggles on its own
 * (`menuitemcheckbox`, like `CheckableDropdownMenuItem`, role Checkbox). `selected` is announced as
 * `aria-checked`.
 */
interface MenuItemSelectableProps extends MenuItemBaseProps {
  type: 'radio' | 'checkbox'
  selected: boolean
}

export type MenuItemProps = MenuItemActionProps | MenuItemSelectableProps

const ROLES = { item: 'menuitem', radio: 'menuitemradio', checkbox: 'menuitemcheckbox' } as const

/**
 * Menu item, on a `<button>` out of the Tab order (`tabindex="-1"`): focus moves with the arrows.
 * 44 px tall with 2 px above and below (48 px rows), state layer, ripple and focus ring.
 *
 * The text goes as a child; the leading icon, in `MenuItemLeading`, and the trailing content
 * (shortcut, icon), in `MenuItemTrailing`. If the text mixes elements (`Open <b>all</b>`), wrap it
 * in a `<span>`.
 *
 * ```tsx
 * <MenuItem type="radio" selected={sort === 'name'} onSelect={() => setSort('name')}>
 *   <MenuItemLeading>{sort === 'name' ? <CheckIcon /> : null}</MenuItemLeading>
 *   Name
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
  // El texto de apoyo (MenuItemSupporting) registra su id: es la descripción del elemento, salvo que
  // la app pase su propio aria-describedby.
  const generatedId = useId()
  const [supportingId, setSupportingId] = useState<string | undefined>(undefined)
  const itemCtx = useMemo<MenuItemContextValue>(
    () => ({ supportingId: `${generatedId}supporting`, setSupportingId }),
    [generatedId],
  )
  const describedBy = props['aria-describedby'] ?? supportingId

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
      aria-describedby={describedBy}
      tabIndex={-1}
      className={cx('mk-menu-item', className)}
      onClick={handleClick}
    >
      <StateLayer />
      <Ripple />
      <FocusRing />
      <MenuItemContext value={itemCtx}>{children}</MenuItemContext>
    </button>
  )
}

interface MenuItemContextValue {
  supportingId: string
  setSupportingId: (id: string | undefined) => void
}

const MenuItemContext = createContext<MenuItemContextValue | null>(null)

export interface MenuItemSupportingProps extends HTMLAttributes<HTMLSpanElement> {
  /** Ref to the text element. */
  ref?: Ref<HTMLSpanElement> | undefined
}

/**
 * Supporting text of a `MenuItem`, under its label (Body Medium, `on-surface-variant`; Compose's
 * `supportingText`). The item's accessible name stays its label: this text is its description
 * (`aria-describedby`), read after the name. The item grows from 44 to 64 px with 12 px above and
 * below. It goes under the label even if written before it.
 *
 * ```tsx
 * <MenuItem>
 *   <MenuItemLeading><EditIcon /></MenuItemLeading>
 *   Edit
 *   <MenuItemSupporting>Change the title and the cover</MenuItemSupporting>
 * </MenuItem>
 * ```
 */
export function MenuItemSupporting({ id, className, ...props }: MenuItemSupportingProps) {
  const ctx = use(MenuItemContext)
  if (!ctx) throw partOutsideParent('MenuItemSupporting', 'MenuItem')
  const ownId = useRegisteredId(id, ctx.supportingId, ctx.setSupportingId)
  // aria-hidden: fuera del nombre que el botón toma de su contenido; aria-describedby lo lee igual,
  // porque la descripción sigue la referencia aunque el elemento esté oculto (accname 1.2, paso 2A).
  return <span aria-hidden="true" {...props} id={ownId} className={cx(SUPPORTING_CLASS, className)} />
}

const MenuGroupContext = createContext<GroupLabelRegistry | null>(null)

export interface MenuGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'role'> {
  /** Ref to the group element. */
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * A group of items inside `MenuContent` (`role="group"`, named by its `MenuGroupLabel`), drawn as
 * its own surface, like Compose's `DropdownMenuGroup`: with groups, `MenuContent` paints no
 * background or shadow and each group does, 2 px apart, with large outer corners and small inner
 * ones by position (first, middle, last; one group alone keeps the menu's shape). Inside a group the
 * items keep the menu's look, and the keyboard moves through the items of all groups as one list.
 *
 * Put every item of the menu in a group: an item outside one would sit on no surface (development
 * builds warn with `MK_MENU_ITEM_OUTSIDE_GROUP`).
 *
 * ```tsx
 * <MenuContent>
 *   <MenuGroup>
 *     <MenuGroupLabel>Edit</MenuGroupLabel>
 *     <MenuItem>Cut</MenuItem>
 *     <MenuItem>Copy</MenuItem>
 *   </MenuGroup>
 *   <MenuGroup>
 *     <MenuItem>Settings</MenuItem>
 *   </MenuGroup>
 * </MenuContent>
 * ```
 */
export function MenuGroup({ className, ...props }: MenuGroupProps) {
  useMenu('MenuGroup')
  const { registry, labelledBy } = useGroupLabel(props['aria-labelledby'])
  return (
    <MenuGroupContext value={registry}>
      <div {...props} role="group" aria-labelledby={labelledBy} className={cx(GROUP_CLASS, className)} />
    </MenuGroupContext>
  )
}

export interface MenuGroupLabelProps extends HTMLAttributes<HTMLDivElement> {
  /** Ref to the label element. */
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * The heading of a `MenuGroup` (the kit's section label: 32 px, Label Large, `on-surface-variant`,
 * or `on-tertiary-container` in a `vibrant` menu). It names the group (`aria-labelledby`), without
 * passing ids. It is not focusable, and the arrows and the typeahead skip it.
 *
 * ```tsx
 * <MenuGroup><MenuGroupLabel>Sort by</MenuGroupLabel>…</MenuGroup>
 * ```
 */
export function MenuGroupLabel({ className, ...props }: MenuGroupLabelProps) {
  const registry = use(MenuGroupContext)
  if (!registry) throw partOutsideParent('MenuGroupLabel', 'MenuGroup')
  // La base (src/internal/group-label.tsx) pone el marcado, la clase común y el registro del id.
  return <GroupLabel {...props} registry={registry} className={cx('mk-menu-group-label', className)} />
}
