'use client'
// Organismo interactivo (ADR-0003). Menu guarda el estado abierto/cerrado (controlado o no) y lo
// comparte por contexto; MenuTrigger agrega al botón del usuario los atributos ARIA y los
// eventos que lo abren; MenuContent muestra el popover, mueve el foco, escucha el teclado y el
// clic afuera, y espera el fin de la animación de salida; MenuItem avisa la elección y cierra.
// Todo eso necesita estado, efectos, contexto o eventos, así que estas cuatro partes son cliente.
// Los submenús (ADR-0040) repiten la forma: MenuSub guarda el estado del submenú, MenuSubTrigger es el
// elemento que lo abre (clic, teclado o puntero con demora) y MenuSubContent es otra capa del mismo
// MenuSurface interno que dibuja MenuContent, al costado del elemento.
// MenuGroup, MenuGroupLabel y MenuItemSupporting también son cliente: comparten por contexto el id
// de la etiqueta del grupo (con la base de src/internal/group-label.tsx, común con SelectGroupLabel)
// y el del texto de apoyo del elemento (ADR-0039). MenuDivider,
// MenuItemLeading y MenuItemTrailing no necesitan nada de eso y son universales: están en
// MenuSlots.tsx.
//
// Posicionamiento: CSS anchor positioning, con un respaldo en JavaScript para navegadores que
// no lo tienen (ADR-0007), compartido con Tooltip en src/internal/anchor-position.ts. El submenú se
// ubica siempre con placeBeside, del mismo módulo, sin anchor positioning (ADR-0040).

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
  type PointerEvent as ReactPointerEvent,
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
import { resolveLazy } from '../../internal/lazy-element.ts'
import { settleAnimations } from '../../internal/settle-animations.ts'
import { followAnchor, placeBeside, placeNextTo, supportsAnchorPositioning } from '../../internal/anchor-position.ts'
import { useOpenState } from '../../internal/open-state.ts'
import { createTypeahead, typeaheadMatch } from '../../internal/typeahead.ts'
import { useRegisteredId } from '../../internal/modal-dialog.ts'
import { GroupLabel, useGroupLabel, type GroupLabelRegistry } from '../../internal/group-label.tsx'
import { isDevelopment } from '../../internal/dev.ts'
import { ArrowRightIcon } from '../../icons/icons.tsx'

// Elemento que recibe el foco al abrir (`none`: el submenú abierto con el puntero no mueve el foco).
type FocusTarget = 'first' | 'last' | 'none'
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

/**
 * Why a submenu asked to open or close (`MenuSub`'s `onOpenChange(open, reason)`):
 * - `trigger`: its `MenuSubTrigger` opened it (click, Enter, Space, or Right Arrow; Left Arrow in
 *   right-to-left);
 * - `hover`: the pointer rested on the trigger (opens after a short delay), or moved on to another
 *   item of the same menu, or left the trigger and did not reach the submenu (closes);
 * - `escape`: Escape inside the submenu (only that submenu closes; focus returns to its trigger);
 * - `arrow`: Left Arrow inside the submenu (Right Arrow in right-to-left), like `escape`;
 * - `replaced`: another submenu of the same menu opened;
 * - `select`, `tab`, `outside`: an item was chosen, Tab left, or a click landed outside: the whole menu
 *   closes, with the same reason in the `Menu`'s `onOpenChange`;
 * - `parent`: the menu it opens from closed for another reason.
 */
export type MenuSubOpenChangeReason =
  | 'trigger'
  | 'hover'
  | 'escape'
  | 'arrow'
  | 'replaced'
  | 'select'
  | 'tab'
  | 'outside'
  | 'parent'

// Lo que una parte puede pedirle al nivel en el que está (el menú o un submenú). En la raíz, `arrow`,
// `hover` y `replaced` no llegan nunca: solo los piden los submenús sobre sí mismos.
type CloseRequest = MenuOpenChangeReason | 'arrow' | 'hover' | 'replaced'
type OpenRequest = 'trigger' | 'hover'

// Cierres que cierran todo el árbol de menús (el submenú los pasa hacia arriba, hasta el Menu).
const closesTree = (reason: CloseRequest): reason is 'select' | 'tab' | 'outside' =>
  reason === 'select' || reason === 'tab' || reason === 'outside'

interface MenuContextValue {
  // Abierto de verdad: en un submenú, abierto y con el menú que lo contiene abierto.
  open: boolean
  // Abre (o, si ya está abierto, enfoca) y lleva el foco al primer o al último elemento.
  requestOpen: (focus: FocusTarget, reason?: OpenRequest) => void
  requestClose: (reason: CloseRequest) => void
  // Por qué se cerró este nivel o el más cercano de arriba que se cerró (para el motivo en cascada).
  closedBecause: () => CloseRequest | null
  // El disparador del Menu (la raíz): Tab desde cualquier nivel lo enfoca antes de seguir.
  rootTriggerRef: RefObject<HTMLElement | null>
  // Solo en un submenú: si el menú que lo contiene está abierto (undefined en la raíz).
  parentOpen: boolean | undefined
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
const MENU_SELECTOR = '[role="menu"]'

// Elementos del menú en orden, incluidos los deshabilitados (APG: se enfocan, no se activan). Solo los
// de este nivel: un submenú está dentro del menú en el DOM (ADR-0040), y sus elementos son de él.
function menuItems(menu: HTMLElement): HTMLElement[] {
  return [...menu.querySelectorAll<HTMLElement>(ITEM_SELECTOR)].filter(
    (el) => el.closest(MENU_SELECTOR) === menu && el.checkVisibility(),
  )
}

// Lo que el puntero descansa en un MenuSubTrigger antes de abrir su submenú, y lo que el submenú espera
// al puntero después de que sale del disparador: 400 ms, `hoverOpenDelay` y `hoverCloseDelay` del
// `md-sub-menu` de Material Web (menu/internal/submenu/sub-menu.ts, commit 58ce7b620c). Exportado para
// las pruebas; no está en el índice público.
export const MENU_SUB_HOVER_DELAY = 400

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
  const closeReason = useRef<CloseRequest | null>(null)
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
    (reason: CloseRequest) => {
      // Solo los submenús se cierran por las flechas, el puntero o al abrirse otro (CloseRequest).
      if (reason === 'arrow' || reason === 'hover' || reason === 'replaced') return
      closeReason.current = reason
      returnFocus.current = reason !== 'outside'
      setOpen(false, reason)
    },
    [setOpen],
  )
  const closedBecause = useCallback(() => closeReason.current, [])
  // Un motivo viejo no tiene que llegar a los submenús si después la app cierra el menú controlado.
  useLayoutEffect(() => {
    if (isOpen) closeReason.current = null
  }, [isOpen])

  const ctx = useMemo<MenuContextValue>(() => {
    return {
      open: isOpen,
      requestOpen,
      requestClose,
      closedBecause,
      rootTriggerRef: triggerRef,
      parentOpen: undefined,
      focusRequest,
      focusTarget,
      returnFocus,
      triggerRef,
      contentRef,
      triggerId,
      setTriggerId,
      generatedTriggerId: `${id}trigger`,
      contentId: `${id}menu`,
      anchorName: anchorNameOf(id),
    }
  }, [id, isOpen, requestOpen, requestClose, closedBecause, focusRequest, triggerId])

  return <MenuContext value={ctx}>{children}</MenuContext>
}

// anchor-name tiene que ser un <dashed-ident>: sin los caracteres que pone useId.
const anchorNameOf = (id: string) => `--mk-menu-${id.replace(/[^a-zA-Z0-9_-]/g, '')}`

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
  const child = resolveLazy(children)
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

// El submenú abierto de un nivel, para cerrarlo cuando se abre otro y para la gracia del puntero.
interface SubHandle {
  close: (reason: 'hover' | 'replaced') => void
  triggerRef: RefObject<HTMLElement | null>
  contentRef: RefObject<HTMLDivElement | null>
}

// Gracia del puntero: al salir del disparador de un submenú abierto, el triángulo entre el punto de
// salida y el borde cercano del submenú no lo cierra (ir en diagonal pasa por otros elementos), y un
// reloj lo cierra si el puntero no llega al submenú ni vuelve al disparador.
interface Grace {
  sub: SubHandle
  x: number
  y: number
  timer: ReturnType<typeof setTimeout>
}

// Un nivel del árbol (MenuContent o MenuSubContent): su color, para el submenú que no elige otro, y su
// submenú abierto (uno por nivel).
interface MenuLevel {
  color: MenuColor
  openSub: RefObject<SubHandle | null>
  startGrace: (sub: SubHandle, x: number, y: number) => void
  cancelGrace: () => void
}

const MenuLevelContext = createContext<MenuLevel | null>(null)

const SUB_CLASS = 'mk-menu-sub'

// La superficie visible de una capa: con grupos, el contenedor se agranda 16 px por la sombra
// (menu.css) y lo que se ve es la unión de los grupos.
function surfaceRect(menu: HTMLElement): DOMRect {
  const groups = [...menu.children].filter(isGroup)
  if (groups.length === 0) return menu.getBoundingClientRect()
  const rects = groups.map((g) => g.getBoundingClientRect())
  const left = Math.min(...rects.map((r) => r.left))
  const top = Math.min(...rects.map((r) => r.top))
  const right = Math.max(...rects.map((r) => r.right))
  const bottom = Math.max(...rects.map((r) => r.bottom))
  return new DOMRect(left, top, right - left, bottom - top)
}

// El punto está en el triángulo entre la salida del disparador (corrida 4 px hacia atrás, así el
// primer movimiento después de salir también cuenta) y las dos esquinas del borde cercano del submenú.
function inGrace(grace: Grace, x: number, y: number): boolean {
  const content = grace.sub.contentRef.current
  if (!content) return false
  const r = surfaceRect(content)
  const toRight = r.left >= grace.x - 1
  const edge = toRight ? r.left : r.right
  const ax = grace.x + (toRight ? -4 : 4)
  const ay = grace.y
  const cross = (x1: number, y1: number, x2: number, y2: number) => (x2 - x1) * (y - y1) - (y2 - y1) * (x - x1)
  const d1 = cross(ax, ay, edge, r.top)
  const d2 = cross(edge, r.top, edge, r.bottom)
  const d3 = cross(edge, r.bottom, ax, ay)
  const negative = d1 < 0 || d2 < 0 || d3 < 0
  const positive = d1 > 0 || d2 > 0 || d3 > 0
  return !(negative && positive)
}

interface MenuSurfaceProps extends MenuContentProps {
  ctx: MenuContextValue
  // Nombre de la parte en los avisos.
  part: 'MenuContent' | 'MenuSubContent'
  color: MenuColor
}

// La capa de un nivel: MenuContent (la raíz) y MenuSubContent la dibujan igual. Cambia la posición
// (debajo del disparador o al costado del elemento), quién escucha el clic afuera (la raíz, por todo
// el árbol) y las teclas para volver (solo el submenú).
function MenuSurface({
  ctx,
  part,
  color,
  className,
  style,
  children,
  ref,
  onKeyDown,
  onPointerMove,
  ...props
}: MenuSurfaceProps) {
  const { open, focusRequest, focusTarget, returnFocus, triggerRef, contentRef, requestClose, parentOpen } = ctx
  const isSub = parentOpen !== undefined
  const mergedRef = useMemo(() => mergeRefs<HTMLDivElement>(ref, contentRef), [ref, contentRef])
  // Salida en curso: identifica el cierre pendiente para anularlo si se vuelve a abrir.
  const closing = useRef<object | null>(null)
  const typeahead = useRef(createTypeahead())

  // El submenú abierto de este nivel y la gracia del puntero (ADR-0040).
  const openSub = useRef<SubHandle | null>(null)
  const grace = useRef<Grace | null>(null)
  const level = useMemo<MenuLevel>(() => {
    const cancelGrace = () => {
      if (grace.current) clearTimeout(grace.current.timer)
      grace.current = null
    }
    const startGrace = (sub: SubHandle, x: number, y: number) => {
      cancelGrace()
      const timer = setTimeout(() => {
        if (grace.current?.timer !== timer) return
        grace.current = null
        if (openSub.current === sub) sub.close('hover')
      }, MENU_SUB_HOVER_DELAY)
      grace.current = { sub, x, y, timer }
    }
    return { color, openSub, startGrace, cancelGrace }
  }, [color])
  useEffect(() => () => level.cancelGrace(), [level])

  // Ubicar el menú: con anchor positioning solo se anota de qué lado quedó (para el origen de
  // la animación); sin él, se calcula la posición (respaldo, ADR-0007).
  const place = useCallback(() => {
    const menu = contentRef.current
    const trigger = triggerRef.current
    if (!menu || !trigger) return
    if (isSub) placeBeside(menu, trigger)
    else placeNextTo(menu, trigger)
  }, [contentRef, triggerRef, isSub])

  useLayoutEffect(() => {
    const menu = contentRef.current
    if (!menu) return
    if (open) {
      let cancelled = false
      const show = () => {
        if (cancelled) return
        closing.current = null
        menu.removeAttribute('data-closing')
        if (!matchesOpen(menu)) {
          menu.showPopover()
          place()
          // Un submenú que se abre mientras su menú todavía entra (con la escala de la entrada) se mide
          // contra un disparador escalado: se vuelve a ubicar cuando la entrada del menú termina.
          const parent = isSub ? menu.parentElement?.closest<HTMLElement>(MENU_SELECTOR) : null
          const entering = parent?.getAnimations() ?? []
          if (entering.length > 0) {
            void Promise.allSettled(entering.map((a) => a.finished)).then(() => {
              if (!cancelled && matchesOpen(menu)) place()
            })
          }
        }
        const target = focusTarget.current
        focusTarget.current = 'first'
        if (target === 'none') return
        const items = menuItems(menu)
        ;((target === 'last' ? items.at(-1) : items[0]) ?? menu).focus()
      }
      // Un submenú que se abre junto con su menú (defaultOpen o controlado) corre este efecto antes que
      // el del menú (los efectos van de los hijos a los padres): mostrado primero, quedaría debajo del
      // menú en la capa superior y se mediría contra un disparador sin dibujar. Se espera a que termine
      // el commit, cuando el menú ya se mostró.
      const parentMenu = isSub ? menu.parentElement?.closest<HTMLElement>(MENU_SELECTOR) : null
      if (parentMenu && !matchesOpen(parentMenu)) {
        queueMicrotask(show)
        return () => {
          cancelled = true
        }
      }
      show()
      return
    }
    if (!matchesOpen(menu) || closing.current) return
    // Devolver el foco al disparador si estaba en el menú (o se perdió), salvo tras un clic
    // afuera: ahí el usuario eligió otro lugar. Un submenú que se cierra porque se cerró el menú
    // que lo contiene no lo devuelve: de eso se ocupa ese menú.
    const active = document.activeElement
    if (
      returnFocus.current &&
      parentOpen !== false &&
      (!active || active === document.body || menu.contains(active))
    ) {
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
  }, [open, focusRequest, contentRef, triggerRef, focusTarget, returnFocus, place, parentOpen])

  useLayoutEffect(
    () => () => {
      closing.current = null
    },
    [],
  )

  // Mientras está abierto: clic afuera cierra (lo escucha la raíz, por todo el árbol: los submenús
  // están dentro de ella en el DOM); sin anchor positioning, seguir al disparador cuando la página se
  // desplaza o cambia de tamaño.
  useEffect(() => {
    if (!open) return
    const menu = contentRef.current
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null
      if (!target) return
      // Con grupos, el contenedor solo recibe el puntero si tiene una barra clásica (abajo): un toque
      // en su borde transparente o entre dos grupos es afuera; en la barra, no. Vale para cada capa del
      // árbol (la del menú o la de un submenú).
      const hit = target instanceof HTMLElement && target.matches(MENU_SELECTOR) ? target : null
      if (hit && isGroupedMenu(hit) && !onScrollbar(hit, e)) {
        requestClose('outside')
        return
      }
      if (menu?.contains(target) || triggerRef.current?.contains(target)) return
      requestClose('outside')
    }
    if (!isSub) document.addEventListener('pointerdown', onPointerDown, true)
    // El submenú se ubica siempre con JavaScript (placeBeside, ADR-0040): se vuelve a ubicar con el
    // desplazamiento y el cambio de tamaño, como el respaldo del menú. El menú, anclado por el navegador,
    // recién se corre en el cuadro siguiente al evento de desplazamiento (Chrome y Firefox, comprobado el
    // 2026-11-29 con un contenedor que se desplaza): se repite en los dos cuadros que siguen.
    let frame = 0
    const follow = isSub
      ? () => {
          place()
          cancelAnimationFrame(frame)
          frame = requestAnimationFrame(() => {
            place()
            frame = requestAnimationFrame(place)
          })
        }
      : place
    const unfollow = followAnchor(follow, !isSub && supportsAnchorPositioning())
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
      cancelAnimationFrame(frame)
      resize.disconnect()
    }
  }, [open, contentRef, triggerRef, requestClose, place, isSub])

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
        component: part,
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
    // Las teclas de un submenú (dentro de este menú en el DOM y en React) son de ese submenú.
    if ((e.target as Element).closest(MENU_SELECTOR) !== e.currentTarget) return
    const items = menuItems(e.currentTarget)
    const index = items.indexOf(document.activeElement as HTMLElement)
    const focusAt = (i: number) => {
      e.preventDefault()
      items[(i + items.length) % items.length]?.focus()
    }
    // APG: en un submenú, la flecha hacia el disparador (izquierda; derecha en RTL) lo cierra y
    // vuelve a él, como Escape.
    const back = getComputedStyle(e.currentTarget).direction === 'rtl' ? 'ArrowRight' : 'ArrowLeft'
    if (isSub && e.key === back) {
      e.preventDefault()
      e.stopPropagation()
      requestClose('arrow')
      return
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
        // stopPropagation: si el menú está dentro de un Dialog, Escape cierra solo el menú (y en un
        // submenú, solo el submenú).
        e.preventDefault()
        e.stopPropagation()
        requestClose('escape')
        return
      case 'Tab':
        // APG: Tab cierra el menú (desde un submenú, todo el árbol) y sigue al próximo enfocable. El
        // foco pasa primero al disparador del Menu y el Tab del navegador (sin preventDefault) avanza
        // desde ahí.
        ctx.rootTriggerRef.current?.focus()
        requestClose('tab')
        return
    }
    // Búsqueda por letra (src/internal/typeahead.ts).
    if (e.key.length !== 1 || e.key === ' ') return
    const texts = items.map(itemText)
    const match = typeaheadMatch(typeahead.current, e.key, texts, index)
    if (match >= 0) focusAt(match)
  }

  // El puntero en este nivel cierra su submenú abierto si pasa a otro elemento, salvo dentro del
  // triángulo de gracia (ADR-0040). Lo que pasa dentro del submenú (también dentro de este menú en el
  // DOM) o en su disparador lo mantiene.
  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    onPointerMove?.(e)
    if (e.pointerType === 'touch') return
    const sub = openSub.current
    if (!sub) return
    const target = e.target as Node
    if (sub.triggerRef.current?.contains(target) || sub.contentRef.current?.contains(target)) {
      level.cancelGrace()
      return
    }
    const g = grace.current
    if (g && g.sub === sub && inGrace(g, e.clientX, e.clientY)) return
    level.cancelGrace()
    sub.close('hover')
  }

  return (
    <div
      role="menu"
      aria-labelledby={ctx.triggerId}
      {...props}
      ref={mergedRef}
      id={ctx.contentId}
      popover="manual"
      className={cx(isSub ? `mk-menu ${SUB_CLASS}` : 'mk-menu', className)}
      data-color={color}
      style={isSub ? style : ({ ...style, '--_anchor': ctx.anchorName } as CSSProperties)}
      onKeyDown={handleKeyDown}
      onPointerMove={handlePointerMove}
    >
      <MenuLevelContext value={level}>{children}</MenuLevelContext>
    </div>
  )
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
export function MenuContent({ color = 'standard', ...props }: MenuContentProps) {
  const ctx = useMenu('MenuContent')
  return <MenuSurface {...props} ctx={ctx} part="MenuContent" color={color} />
}

// --- Submenús (ADR-0040) ---

interface MenuSubContextValue {
  ctx: MenuContextValue
  handle: SubHandle
}

// El submenú más cercano. MenuSubContent lo vacía para sus hijos: un MenuSubTrigger dentro de un
// submenú tiene que estar en su propio MenuSub.
const MenuSubContext = createContext<MenuSubContextValue | null>(null)

function useMenuSub(part: string): MenuSubContextValue {
  const sub = use(MenuSubContext)
  if (!sub) throw partOutsideParent(part, 'MenuSub')
  return sub
}

export interface MenuSubProps {
  /** Open or closed, controlled. Without it, the submenu keeps its own state from `defaultOpen`. */
  open?: boolean | undefined
  /** Initial state when uncontrolled. Defaults to `false`. */
  defaultOpen?: boolean | undefined
  /**
   * The user asked to open or close the submenu, with the reason (`MenuSubOpenChangeReason`): its
   * trigger, the pointer, Escape or Left Arrow, another submenu opening, or the whole menu closing.
   * Controlled, the submenu only changes when `open` does; it shows only while the menu it opens
   * from is open.
   */
  onOpenChange?: ((open: boolean, reason: MenuSubOpenChangeReason) => void) | undefined
  children?: ReactNode
}

/**
 * A submenu inside `MenuContent` (or inside another submenu, or a `MenuGroup`), with the WAI-ARIA APG
 * "Menu and Menubar" keyboard. It renders no element: it groups the item that opens it
 * (`MenuSubTrigger`) and the submenu (`MenuSubContent`).
 *
 * ```tsx
 * <MenuContent>
 *   <MenuItem>Bold</MenuItem>
 *   <MenuSub>
 *     <MenuSubTrigger><MenuItemLeading><FormatAlignLeftIcon /></MenuItemLeading>Align</MenuSubTrigger>
 *     <MenuSubContent>
 *       <MenuItem onSelect={() => align('start')}>Start</MenuItem>
 *       <MenuItem onSelect={() => align('center')}>Center</MenuItem>
 *     </MenuSubContent>
 *   </MenuSub>
 * </MenuContent>
 * ```
 *
 * - **Opening:** a click, Enter, Space or Right Arrow (Left Arrow in right-to-left) on the trigger
 *   opens the submenu and focuses its first item; the pointer resting on the trigger opens it after
 *   400 ms, without moving focus. One submenu per menu is open at a time.
 * - **Going back:** Escape or Left Arrow (Right Arrow in right-to-left) closes only the submenu and
 *   returns focus to its trigger. Moving the pointer on to another item closes it; moving diagonally
 *   towards the submenu does not.
 * - **Choosing** an item, Tab or a click outside closes the whole menu, with that reason in the
 *   `Menu`'s `onOpenChange` too.
 */
export function MenuSub({ open, defaultOpen, onOpenChange, children }: MenuSubProps) {
  const parent = useMenu('MenuSub')
  if (!use(MenuLevelContext)) throw partOutsideParent('MenuSub', 'MenuContent')
  const { isOpen, setOpen, isOpenNow } = useOpenState<MenuSubOpenChangeReason>({ open, defaultOpen, onOpenChange })
  // Se muestra solo si el menú que lo contiene está abierto, también controlado.
  const shown = isOpen && parent.open
  const [focusRequest, setFocusRequest] = useState(0)
  const [triggerId, setTriggerId] = useState<string | undefined>(undefined)
  const focusTarget = useRef<FocusTarget>('first')
  const returnFocus = useRef(true)
  const triggerRef = useRef<HTMLElement | null>(null)
  const contentRef = useRef<HTMLDivElement | null>(null)
  const closeReason = useRef<CloseRequest | null>(null)
  const id = useId()
  const level = use(MenuLevelContext)!

  const requestOpen = useCallback(
    (focus: FocusTarget, reason: OpenRequest = 'trigger') => {
      focusTarget.current = focus
      setFocusRequest((n) => n + 1)
      setOpen(true, reason)
    },
    [setOpen],
  )

  const parentRequestClose = parent.requestClose
  const requestClose = useCallback(
    (reason: CloseRequest) => {
      // Elegir, Tab y el clic afuera cierran todo el árbol: el pedido sube hasta el Menu y la cascada
      // (abajo) cierra este submenú con el mismo motivo.
      if (closesTree(reason)) {
        parentRequestClose(reason)
        return
      }
      // El disparador de un submenú solo abre.
      if (reason === 'trigger') return
      closeReason.current = reason
      returnFocus.current = true
      setOpen(false, reason)
    },
    [parentRequestClose, setOpen],
  )

  const parentClosedBecause = parent.closedBecause
  const closedBecause = useCallback(
    () => (isOpenNow() ? parentClosedBecause() : closeReason.current),
    [isOpenNow, parentClosedBecause],
  )

  // Cascada: si el menú que lo contiene se cerró, este también, con el motivo de arriba (el de todo el
  // árbol) o `parent`.
  const parentOpen = parent.open
  useEffect(() => {
    if (parentOpen || !isOpenNow()) return
    const reason = parentClosedBecause()
    closeReason.current = reason
    setOpen(false, reason && closesTree(reason) ? reason : 'parent')
  }, [parentOpen, isOpenNow, parentClosedBecause, setOpen])

  // Un submenú abierto por nivel: al mostrarse, cierra el que estaba abierto.
  const handle = useMemo<SubHandle>(
    () => ({
      close: (reason) => {
        closeReason.current = reason
        returnFocus.current = true
        setOpen(false, reason)
      },
      triggerRef,
      contentRef,
    }),
    [setOpen],
  )
  useLayoutEffect(() => {
    const slot = level.openSub
    if (!shown) {
      if (slot.current === handle) slot.current = null
      return
    }
    const previous = slot.current
    slot.current = handle
    if (previous && previous !== handle) previous.close('replaced')
  }, [shown, handle, level])
  useLayoutEffect(
    () => () => {
      if (level.openSub.current === handle) level.openSub.current = null
    },
    [level, handle],
  )

  const value = useMemo<MenuSubContextValue>(
    () => ({
      handle,
      ctx: {
        open: shown,
        requestOpen,
        requestClose,
        closedBecause,
        rootTriggerRef: parent.rootTriggerRef,
        parentOpen,
        focusRequest,
        focusTarget,
        returnFocus,
        triggerRef,
        contentRef,
        triggerId,
        setTriggerId,
        generatedTriggerId: `${id}trigger`,
        contentId: `${id}menu`,
        anchorName: anchorNameOf(id),
      },
    }),
    [handle, shown, requestOpen, requestClose, closedBecause, parent.rootTriggerRef, parentOpen, focusRequest, triggerId, id],
  )

  // Las partes de adentro (los elementos del submenú) leen este nivel como su Menu: elegir pide
  // cerrar acá y el pedido sube.
  return (
    <MenuSubContext value={value}>
      <MenuContext value={value.ctx}>{children}</MenuContext>
    </MenuSubContext>
  )
}

export interface MenuSubTriggerProps extends Omit<MenuItemBaseProps, 'onSelect'> {}

/**
 * The item that opens a submenu: a `menuitem` with `aria-haspopup="menu"`, `aria-expanded` and
 * `aria-controls`, the look of a `MenuItem` and the kit's `arrow_right` icon as its trailing content
 * (mirrored in right-to-left). While its submenu is open it shows the kit's "Active" state (the
 * state layer at 8 %). It does not choose anything: a click opens the submenu.
 *
 * Its children are the item's content, as in `MenuItem` (`MenuItemLeading`, the text,
 * `MenuItemSupporting`). A disabled trigger is focusable and does not open.
 *
 * ```tsx
 * <MenuSubTrigger><MenuItemLeading><ShareIcon /></MenuItemLeading>Share</MenuSubTrigger>
 * ```
 */
export function MenuSubTrigger({
  disabled = false,
  onClick,
  onKeyDown,
  onPointerEnter,
  onPointerLeave,
  className,
  style,
  children,
  ref,
  ...props
}: MenuSubTriggerProps) {
  const { ctx, handle } = useMenuSub('MenuSubTrigger')
  const level = use(MenuLevelContext)
  const { itemCtx, describedBy } = useItemDescription(props['aria-describedby'])
  const id = props.id ?? ctx.generatedTriggerId
  const { setTriggerId, requestOpen } = ctx
  useLayoutEffect(() => {
    setTriggerId(id)
    return () => setTriggerId(undefined)
  }, [id, setTriggerId])
  const triggerRef = ctx.triggerRef
  const mergedRef = useMemo(
    () =>
      mergeRefs<HTMLButtonElement>(ref, (node) => {
        triggerRef.current = node
      }),
    [ref, triggerRef],
  )

  // Demora del puntero antes de abrir (MENU_SUB_HOVER_DELAY).
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(hoverTimer.current), [])

  return (
    <button
      {...props}
      ref={mergedRef}
      id={id}
      type="button"
      role="menuitem"
      aria-haspopup="menu"
      aria-expanded={ctx.open}
      aria-controls={ctx.contentId}
      aria-disabled={disabled || undefined}
      aria-describedby={describedBy}
      tabIndex={-1}
      className={cx('mk-menu-item mk-menu-sub-trigger', className)}
      style={style}
      onClick={(e) => {
        if (disabled) {
          e.preventDefault()
          return
        }
        onClick?.(e)
        if (e.defaultPrevented) return
        // Enter y Espacio en un <button> también llegan acá, como clic. Abierto, vuelve a enfocar.
        clearTimeout(hoverTimer.current)
        requestOpen('first', 'trigger')
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (e.defaultPrevented || disabled) return
        const forward = getComputedStyle(e.currentTarget).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
        if (e.key === forward) {
          e.preventDefault()
          clearTimeout(hoverTimer.current)
          requestOpen('first', 'trigger')
        }
      }}
      onPointerEnter={(e) => {
        onPointerEnter?.(e)
        // Con el dedo no hay "pasar por encima": abre el toque (clic), como en md-sub-menu.
        // La gracia de otro submenú abierto no se toca: pasar por este disparador en diagonal hacia aquel
        // no lo cierra (el movimiento en el menú decide, en MenuSurface).
        if (disabled || e.pointerType === 'touch') return
        clearTimeout(hoverTimer.current)
        if (ctx.open) return
        hoverTimer.current = setTimeout(() => requestOpen('none', 'hover'), MENU_SUB_HOVER_DELAY)
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e)
        clearTimeout(hoverTimer.current)
        if (e.pointerType === 'touch' || !ctx.open) return
        level?.startGrace(handle, e.clientX, e.clientY)
      }}
    >
      <StateLayer />
      <Ripple />
      <FocusRing />
      <MenuItemContext value={itemCtx}>{children}</MenuItemContext>
      <span className="mk-menu-item-trailing mk-menu-sub-trigger-arrow">
        <ArrowRightIcon />
      </span>
    </button>
  )
}

export interface MenuSubContentProps extends MenuContentProps {
  /**
   * The kit's color scheme, as in `MenuContent`. Defaults to the color of the menu the submenu opens
   * from.
   */
  color?: MenuColor | undefined
}

/**
 * The submenu: a popover like `MenuContent` (`role="menu"`, named by its trigger, with the same look,
 * groups included), placed next to its `MenuSubTrigger` with CSS anchor positioning: at the trigger's
 * end side with their tops aligned; if it does not fit, towards the start side, or upwards with
 * their bottoms aligned. Arrows, Home, End and typeahead stay inside the submenu.
 */
export function MenuSubContent({ color, ...props }: MenuSubContentProps) {
  const { ctx } = useMenuSub('MenuSubContent')
  const parentLevel = use(MenuLevelContext)
  return (
    <MenuSubContext value={null}>
      <MenuSurface {...props} ctx={ctx} part="MenuSubContent" color={color ?? parentLevel?.color ?? 'standard'} />
    </MenuSubContext>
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
  const { itemCtx, describedBy } = useItemDescription(props['aria-describedby'])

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

// El texto de apoyo (MenuItemSupporting) registra su id: es la descripción del elemento (MenuItem o
// MenuSubTrigger), salvo que la app pase su propio aria-describedby.
function useItemDescription(own: string | undefined) {
  const generatedId = useId()
  const [supportingId, setSupportingId] = useState<string | undefined>(undefined)
  const itemCtx = useMemo<MenuItemContextValue>(
    () => ({ supportingId: `${generatedId}supporting`, setSupportingId }),
    [generatedId],
  )
  return { itemCtx, describedBy: own ?? supportingId }
}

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
