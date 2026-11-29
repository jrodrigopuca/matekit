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
//
// Estado como el RadioGroup (ADR-0012): `value` (controlado) o `defaultValue` (no controlado), uno
// de los dos obligatorio (sin JavaScript tiene que haber una elegida y no hay de dónde sacarla), y
// `onValueChange(value, event)`.

import {
  createContext,
  use,
  useCallback,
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
export type TabsChangeEvent = MouseEvent<HTMLButtonElement> | KeyboardEvent<HTMLElement>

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

interface TabsBaseProps extends Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'> {
  /** `TabList` and the `TabPanel`s. */
  children?: ReactNode
  /**
   * `automatic`: moving focus with the arrow keys selects the tab. `manual`: the arrows only move
   * focus and Enter or Space select (for panels that are slow to show). Defaults to `automatic`.
   */
  activation?: TabsActivation | undefined
  /** Called when another tab is selected, with its value and the event (click or key). */
  onValueChange?: ((value: string, event: TabsChangeEvent) => void) | undefined
  /** Ref to the `<div>` that contains the list and the panels. */
  ref?: Ref<HTMLDivElement> | undefined
}

interface ControlledTabs {
  /** Value of the selected tab (controlled). */
  value: string
  defaultValue?: undefined
}
interface UncontrolledTabs {
  value?: undefined
  /** Value of the initially selected tab (uncontrolled). */
  defaultValue: string
}

export type TabsProps = TabsBaseProps & (ControlledTabs | UncontrolledTabs)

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
 */
export function Tabs(props: TabsProps) {
  const { value: valueProp, defaultValue, onValueChange, activation = 'automatic', className, ...rest } = props
  const baseId = useId()
  const [uncontrolled, setUncontrolled] = useState(defaultValue ?? '')
  const controlled = valueProp !== undefined
  const value = controlled ? valueProp : uncontrolled

  const select = useCallback(
    (next: string, event: TabsChangeEvent) => {
      if (next === value) return
      if (!controlled) setUncontrolled(next)
      onValueChange?.(next, event)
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
export interface TabPanelProps extends Omit<HTMLAttributes<HTMLDivElement>, 'id' | 'aria-labelledby'> {
  /** Value of this panel's tab. */
  value: string
  /**
   * Unmounts the content while the tab is not selected (the empty panel stays, hidden). By default
   * the content stays mounted and hidden with `hidden`: it keeps what was typed in a form and the
   * state of its components. For a heavy panel that doesn't need to be kept. Watch out: a
   * `required` field in a hidden, mounted panel blocks form submission without being able to show
   * itself; validate per tab or unmount what is not part of the form. Defaults to `false`.
   */
  unmount?: boolean | undefined
  /** Ref to the `<div role="tabpanel">`. */
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * A tab's panel: a `<div role="tabpanel">` named by its tab (`aria-labelledby`), hidden with
 * `hidden` while the tab is not selected. It is in the Tab order (`tabIndex={0}`, as APG recommends
 * when the panel doesn't start with a focusable element; `tabIndex` changes it).
 */
export function TabPanel(props: TabPanelProps) {
  const { value, unmount = false, children, className, ...rest } = props
  const ctx = useTabsContext('TabPanel')
  const selected = ctx.value === value
  return (
    <div
      tabIndex={0}
      {...rest}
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
