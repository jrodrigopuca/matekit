'use client'
// Organismo interactivo (excepción al ADR-0003 registrada en el ADR-0023, como el RadioGroup del
// ADR-0012 y el ChipGroup del ADR-0019): las pestañas necesitan estado (la elegida), contexto (la
// reparten a Tab y TabPanel), efectos (el indicador y el desplazamiento) y teclado.
//
// Patrón APG "Tabs" (https://www.w3.org/WAI/ARIA/apg/patterns/tabs/):
// - `TabList` es el `role="tablist"`, `Tab` un `<button role="tab">` con `aria-selected` y
//   `aria-controls`, `TabPanel` el `role="tabpanel"` con `aria-labelledby`. Los `id` salen de
//   `useId` y el valor de cada pestaña.
// - Una sola parada de Tab en la lista (la pestaña elegida, también al volver con Mayús+Tab) y
//   flechas izquierda y derecha con vuelta, Inicio y Fin, RTL, sin pasar por las deshabilitadas:
//   el foco itinerante compartido con ChipGroup (src/internal/roving-focus.ts).
// - Activación automática por defecto (mover el foco con las flechas elige la pestaña; APG la
//   recomienda cuando mostrar el panel es inmediato) o manual (`activation="manual"`: las flechas
//   solo mueven el foco; Enter o Espacio, los del botón, eligen).
// - Los paneles que no están elegidos quedan montados y ocultos con `hidden` (conservan el estado
//   de un formulario, el desplazamiento y lo que cargaron); `unmount` en un TabPanel desmonta su
//   contenido mientras está oculto (para un panel pesado), pero deja el elemento del panel para que
//   `aria-controls` siga apuntando a algo.
// - `findable` en un TabPanel montado lo oculta con `hidden="until-found"` en lugar de `hidden`: la
//   búsqueda en la página del navegador encuentra su texto, y al revelarlo (`beforematch`) las Tabs
//   eligen esa pestaña con el evento nativo. React 19 escribe `hidden` como booleano (`hidden=""`,
//   también en el HTML del servidor), así que el valor `until-found` se pone en un efecto de layout,
//   después de cada commit en que el panel queda oculto. Actualización de 2026-11-29 del ADR-0023.
//
// Estado como el RadioGroup (ADR-0012): `value` (controlado) o `defaultValue` (no controlado), uno
// de los dos obligatorio (sin JavaScript tiene que haber una elegida y no hay de dónde sacarla), y
// `onValueChange(value, event)`.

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
  type ButtonHTMLAttributes,
  type FocusEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react'
import { cx } from '../../internal/interactive.tsx'
import { partOutsideParent } from '../../internal/diagnostics.ts'
import { mergeRefs } from '../../internal/merge-refs.ts'
import { useRovingFocus, type RovingFocusOptions } from '../../internal/roving-focus.ts'
import { tabContent, warnIfUnnamed } from './tab-content.tsx'
import { scrollTabIntoView, slideIndicator } from './tab-motion.ts'
import { useTruncatedLabelWarning } from './tab-fit.ts'

export type TabsActivation = 'automatic' | 'manual'
export type TabsVariant = 'primary' | 'secondary'
export type TabsLayout = 'fixed' | 'scrollable'
/**
 * The event that selected another tab: a click or a key on a tab (React events), or the browser's
 * native `beforematch` `Event` when find in page reveals a `findable` panel (`event.type ===
 * 'beforematch'`, `event.target` is the panel).
 */
export type TabsChangeEvent = MouseEvent<HTMLButtonElement> | KeyboardEvent<HTMLElement> | Event

interface TabsContextValue {
  value: string
  activation: TabsActivation
  tabId: (value: string) => string
  panelId: (value: string) => string
  select: (value: string, event: TabsChangeEvent) => void
}

const TabsContext = createContext<TabsContextValue | null>(null)

function useTabsContext(name: string): TabsContextValue {
  const ctx = use(TabsContext)
  if (!ctx) throw partOutsideParent(name, 'Tabs')
  return ctx
}

interface TabsBaseProps<T extends string> extends Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'> {
  /** `TabList` and the `TabPanel`s. */
  children?: ReactNode
  /**
   * `automatic`: moving focus with the arrow keys selects the tab. `manual`: the arrows only move
   * focus and Enter or Space select (for panels that are slow to show). Defaults to `automatic`.
   */
  activation?: TabsActivation | undefined
  /**
   * Called when another tab is selected, with its value and the event: a click or a key on a tab,
   * or `beforematch` when find in page reveals a `findable` panel. Controlled, leaving `value` as
   * it is vetoes the change, and a revealed panel is hidden again. The value is typed as `T`.
   */
  onValueChange?: ((value: T, event: TabsChangeEvent) => void) | undefined
  /** Ref to the `<div>` that contains the list and the panels. */
  ref?: Ref<HTMLDivElement> | undefined
}

interface ControlledTabs<T extends string> {
  /** Value of the selected tab (controlled). Its type sets `T`. */
  value: T
  defaultValue?: undefined
}
interface UncontrolledTabs<T extends string> {
  value?: undefined
  /** Value of the initially selected tab (uncontrolled). It does not set `T`: it has to be one of its values. */
  defaultValue: NoInfer<T>
}

/**
 * Props of `Tabs`. `T` is the type of the value: a union of strings of the app, or `string`. See `Tabs`.
 */
export type TabsProps<T extends string = string> = TabsBaseProps<T> & (ControlledTabs<T> | UncontrolledTabs<T>)

// Un `id` válido a partir del valor (sin espacios, que romperían las listas de `aria-controls`).
const idPart = (value: string) => encodeURIComponent(value)

/**
 * Content tabs (APG "Tabs" pattern): a list of tabs and one panel per tab, of which the selected
 * tab's panel is shown.
 *
 * ```tsx
 * <Tabs defaultValue="flights">
 *   <TabList aria-label="Trip">
 *     <Tab value="flights"><FlightIcon />Flights</Tab>
 *     <Tab value="hotels"><HotelIcon />Hotels</Tab>
 *   </TabList>
 *   <TabPanel value="flights">…</TabPanel>
 *   <TabPanel value="hotels">…</TabPanel>
 * </Tabs>
 * ```
 *
 * To navigate between pages (each tab is a URL), use `TabNav` with `TabLink`: they are links, not
 * tabs.
 *
 * Typed value: `Tabs` is generic in `T`, the type of the value, which comes from `value` (or from an
 * annotated `onValueChange`); with only `defaultValue` it is `string`. `onValueChange` then receives
 * your union, without a cast. The `value` of each `Tab` and `TabPanel` stays a `string` and has to be
 * one of the values of `T`:
 *
 * ```tsx
 * type Folder = 'inbox' | 'sent' | 'drafts'
 * const [folder, setFolder] = useState<Folder>('inbox')
 *
 * <Tabs value={folder} onValueChange={setFolder}>
 *   <TabList aria-label="Folders">
 *     <Tab value="inbox">Inbox</Tab>
 *     <Tab value="sent">Sent</Tab>
 *     <Tab value="drafts">Drafts</Tab>
 *   </TabList>
 *   …
 * </Tabs>
 * ```
 *
 * @typeParam T - The type of the value: a union of strings of your app (`'light' | 'dark'`), inferred from
 *   `value` or from an annotated `onValueChange` (never from `defaultValue`).
 */
export function Tabs<T extends string = string>(props: TabsProps<T>) {
  const { value: valueProp, defaultValue, onValueChange, activation = 'automatic', className, ...rest } = props
  const baseId = useId()
  const [uncontrolled, setUncontrolled] = useState<string>(defaultValue ?? '')
  const controlled = valueProp !== undefined
  const value = controlled ? valueProp : uncontrolled

  const select = useCallback(
    (next: string, event: TabsChangeEvent) => {
      if (next === value) return
      if (!controlled) setUncontrolled(next)
      // El contexto trabaja con texto; que el valor de cada Tab esté en `T` es el contrato documentado (ADR-0055).
      onValueChange?.(next as T, event)
    },
    [value, controlled, onValueChange],
  )
  const context = useMemo<TabsContextValue>(
    () => ({
      value,
      activation,
      tabId: (v) => `${baseId}tab-${idPart(v)}`,
      panelId: (v) => `${baseId}panel-${idPart(v)}`,
      select,
    }),
    [value, activation, baseId, select],
  )
  return (
    <TabsContext value={context}>
      <div {...rest} className={cx('mk-tabs', className)} />
    </TabsContext>
  )
}

/** Bar props, shared by `TabList` and `TabNav`. */
export interface TabBarProps {
  /**
   * `primary`: below the top app bar, for the main sections; the indicator is as wide as the
   * content. `secondary`: inside the content, to subdivide it; the indicator is as wide as the tab.
   * Defaults to `primary`.
   */
  variant?: TabsVariant | undefined
  /**
   * `fixed`: equal-width tabs that fill the bar; a label that does not fit is cut off with
   * an ellipsis, and development builds warn (`MK_TAB_LABEL_TRUNCATED`, measured after layout and on
   * resize). For more than four tabs or long labels, `scrollable`: each tab as wide as its content
   * (at least 90), the bar scrolls horizontally without a scrollbar and the selected tab is brought
   * into view. Defaults to `fixed`.
   */
  layout?: TabsLayout | undefined
}

export interface TabListProps extends TabBarProps, Omit<HTMLAttributes<HTMLDivElement>, 'role'> {
  /** The tabs (`Tab`). */
  children?: ReactNode
  /** Ref to the `<div role="tablist">`. */
  ref?: Ref<HTMLDivElement> | undefined
}

const ROVING: RovingFocusOptions = { stop: '[role="tab"]', scope: '[role="tablist"]' }

// Pestaña elegida de la lista (sin las de una lista anidada).
const selectedTab = (list: HTMLElement) =>
  [...list.querySelectorAll<HTMLElement>('[role="tab"][aria-selected="true"]')].find((el) => el.closest('[role="tablist"]') === list) ??
  null

/**
 * Tab list: a `<div role="tablist">` with a `surface` background and a 1 divider at the bottom. A
 * single Tab stop (the selected tab), Arrow Left and Arrow Right (reversed in RTL) with wrapping,
 * Home and End. Give it a name with `aria-label` or `aria-labelledby`.
 */
export function TabList(props: TabListProps) {
  const { variant = 'primary', layout = 'fixed', className, onKeyDown, onFocus, onBlur, ref, ...rest } = props
  const { value, activation, select } = useTabsContext('TabList')
  const listRef = useRef<HTMLDivElement>(null)
  const mergedRef = useMemo(() => mergeRefs<HTMLDivElement>(ref, listRef), [ref])

  useTruncatedLabelWarning(listRef, layout, 'TabList')

  const roving = useRovingFocus(listRef, {
    ...ROVING,
    preferred: (stops) => stops.find((el) => el.getAttribute('aria-selected') === 'true'),
    activate:
      activation === 'automatic'
        ? (tab, event) => {
            const next = tab.dataset['tabValue']
            if (next !== undefined) select(next, event)
          }
        : undefined,
  })

  // Al cambiar la elegida: el indicador se desliza desde la anterior, la nueva se trae a la vista y
  // pasa a ser la parada de Tab (si el foco no está en otra de la lista).
  const previous = useRef<HTMLElement | null>(null)
  const { update } = roving
  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    const tab = selectedTab(list)
    if (tab && previous.current && previous.current !== tab && previous.current.isConnected) slideIndicator(previous.current, tab)
    if (tab) scrollTabIntoView(list, tab, previous.current !== null)
    previous.current = tab
    update()
  }, [value, update])

  return (
    <div
      {...rest}
      ref={mergedRef}
      role="tablist"
      data-variant={variant}
      data-layout={layout}
      className={cx('mk-tab-list', className)}
      onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
        onKeyDown?.(event)
        roving.onKeyDown(event)
      }}
      onFocus={(event: FocusEvent<HTMLDivElement>) => {
        onFocus?.(event)
        roving.onFocus(event)
      }}
      onBlur={(event: FocusEvent<HTMLDivElement>) => {
        onBlur?.(event)
        roving.onBlur(event)
      }}
    />
  )
}

/** No `id` or `aria-controls`: the component generates them to relate the tab to its panel. */
export interface TabProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'value' | 'role' | 'type' | 'id' | 'aria-controls'> {
  /** The tab's value; the `TabPanel` with the same value is its panel. */
  value: string
  /**
   * Icon, label (text or `TabLabel`) and, if needed, a `Badge`. Icon only: `aria-label` is
   * required.
   */
  children?: ReactNode
  /** Ref to the `<button role="tab">`. */
  ref?: Ref<HTMLButtonElement> | undefined
}

/**
 * Tab: a `<button role="tab">` with `aria-selected` and `aria-controls` (its panel). The accessible
 * name comes from the label (and the badge's `label`); without a visible label, `aria-label`.
 * `disabled` disables it and the arrow keys skip it.
 */
export function Tab(props: TabProps) {
  const { value, children, className, onClick, ...rest } = props
  const ctx = useTabsContext('Tab')
  const selected = ctx.value === value
  const content = tabContent(children)
  warnIfUnnamed('Tab', content.hasLabel, rest)
  return (
    <button
      {...rest}
      id={ctx.tabId(value)}
      aria-controls={ctx.panelId(value)}
      type="button"
      role="tab"
      aria-selected={selected}
      data-tab-value={value}
      {...content.data}
      className={cx('mk-tab', className)}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) ctx.select(value, event)
      }}
    >
      {content.children}
    </button>
  )
}

/** No `id` or `aria-labelledby`: the component generates them from its tab. */
interface TabPanelBaseProps extends Omit<HTMLAttributes<HTMLDivElement>, 'id' | 'aria-labelledby'> {
  /** Value of this panel's tab. */
  value: string
  /** Ref to the `<div role="tabpanel">`. */
  ref?: Ref<HTMLDivElement> | undefined
}

interface MountedTabPanel {
  /**
   * Unmounts the content while the tab is not selected (the empty panel stays, hidden). By default
   * the content stays mounted and hidden with `hidden`: it keeps what was typed in a form and the
   * state of its components. For a heavy panel that doesn't need to be kept. Watch out: a
   * `required` field in a hidden, mounted panel blocks form submission without being able to show
   * itself; validate per tab or unmount what is not part of the form. Cannot be combined with
   * `findable`. Defaults to `false`.
   */
  unmount?: false | undefined
  /**
   * Lets the browser's find in page (Ctrl+F, ⌘F) and links to text fragments find the content while
   * the tab is not selected: the panel is hidden with `hidden="until-found"` instead of `hidden`, and
   * when the browser reveals a match the tab is selected through `onValueChange(value, event)` with
   * the native `beforematch` event. For reference content split into tabs (a long page of tables).
   * The hidden panel leaves the Tab order and is `aria-hidden`. In server-rendered HTML, before
   * hydration, and in browsers without `beforematch`, it falls back to `hidden`. Requires the content
   * to stay mounted, so it cannot be combined with `unmount`. Defaults to `false`.
   */
  findable?: boolean | undefined
}
interface UnmountedTabPanel {
  /** See `unmount` above: the content is unmounted while the tab is not selected. */
  unmount: true
  /** An unmounted panel has nothing to find: `findable` requires `unmount` to be `false`. */
  findable?: false | undefined
}

export type TabPanelProps = TabPanelBaseProps & (MountedTabPanel | UnmountedTabPanel)

// `hidden="until-found"` sirve solo si el navegador avisa la revelación (`beforematch`): sin el
// evento, la pestaña no se elegiría y el panel quedaría visible sin estar elegido.
const supportsUntilFound = () => typeof HTMLElement !== 'undefined' && 'onbeforematch' in HTMLElement.prototype

/**
 * A tab's panel: a `<div role="tabpanel">` named by its tab (`aria-labelledby`), hidden with
 * `hidden` (or `hidden="until-found"` with `findable`) while the tab is not selected. It is in the
 * Tab order (`tabIndex={0}`, as APG recommends when the panel doesn't start with a focusable element;
 * `tabIndex` changes it).
 */
export function TabPanel(props: TabPanelProps) {
  const { value, unmount = false, findable = false, children, className, tabIndex = 0, ref, ...rest } = props
  const ctx = useTabsContext('TabPanel')
  const selected = ctx.value === value
  // Un panel desmontado no tiene nada que encontrar (los tipos ya lo impiden; desde JavaScript,
  // `unmount` gana).
  const untilFound = findable && !unmount
  const panelRef = useRef<HTMLDivElement>(null)
  const mergedRef = useMemo(() => mergeRefs<HTMLDivElement>(ref, panelRef), [ref])

  // React escribe `hidden=""` cuando la prop pasa a verdadera; acá se cambia por `until-found` en
  // el mismo commit, antes de pintar. Si el panel sigue oculto y React no lo toca, el atributo queda.
  // La limpieza vuelve a `hidden=""` solo si el atributo sigue en `until-found` (dejar `findable`
  // con el panel oculto); si React o el navegador ya lo sacaron (elegido o revelado), no hace nada.
  useLayoutEffect(() => {
    const el = panelRef.current
    if (!el || !untilFound || selected || !supportsUntilFound()) return
    el.setAttribute('hidden', 'until-found')
    return () => {
      if (el.getAttribute('hidden') === 'until-found') el.setAttribute('hidden', '')
    }
  }, [untilFound, selected])

  // El último estado para el oyente nativo, que se registra una vez por panel.
  const latest = useRef({ select: ctx.select, selected })
  useLayoutEffect(() => {
    latest.current = { select: ctx.select, selected }
  })

  // El navegador avisa con `beforematch` (que burbujea) antes de sacar el atributo: se elige la
  // pestaña por el camino normal. Si después de la tarea la pestaña no quedó elegida (controlada y
  // vetada), el panel vuelve a ocultarse: React no lo haría, su prop `hidden` no cambió.
  useEffect(() => {
    const el = panelRef.current
    if (!el || !untilFound) return
    let timer: ReturnType<typeof setTimeout> | undefined
    const onBeforeMatch = (event: Event) => {
      if (event.target !== el) return // el de un panel anidado
      latest.current.select(value, event)
      clearTimeout(timer)
      timer = setTimeout(() => {
        if (!latest.current.selected && el.isConnected && !el.hasAttribute('hidden')) el.setAttribute('hidden', 'until-found')
      })
    }
    el.addEventListener('beforematch', onBeforeMatch)
    return () => {
      el.removeEventListener('beforematch', onBeforeMatch)
      clearTimeout(timer)
    }
  }, [untilFound, value])

  const hiddenFindable = untilFound && !selected
  return (
    <div
      {...rest}
      ref={mergedRef}
      // Con `until-found` el panel conserva su caja (`content-visibility: hidden` oculta solo el
      // contenido): sin esto quedaría en el orden de Tab y en el árbol de accesibilidad, vacío.
      tabIndex={hiddenFindable ? -1 : tabIndex}
      aria-hidden={hiddenFindable ? true : rest['aria-hidden']}
      id={ctx.panelId(value)}
      aria-labelledby={ctx.tabId(value)}
      role="tabpanel"
      hidden={!selected}
      className={cx('mk-tab-panel', className)}
    >
      {unmount && !selected ? null : children}
    </div>
  )
}
