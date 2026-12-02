'use client'
// Organismo interactivo (excepción al ADR-0003, ADR-0027, como el ChipGroup del ADR-0019): el foco
// itinerante necesita efectos (un MutationObserver que cuenta las paradas) y manejadores de teclado
// en la raíz. Aislarlo en una hija oculta, como TopAppBarScroll, obligaría a escuchar el teclado con
// addEventListener sobre la barra, que corre antes que los manejadores de React de los hijos: la
// flecha abajo de un MenuTrigger (que abre el menú y cancela el evento) llegaría tarde. Los hijos
// (IconButton, Button, Menu) siguen siendo lo que son y pueden venir de un Server Component.
//
// - Teclado: patrón APG "Toolbar". Una sola parada de Tab para los botones y enlaces de la barra y
//   flechas en su eje (izquierda y derecha, invertidas en RTL; arriba y abajo en la vertical), con
//   vuelta en los extremos, Inicio y Fin (src/internal/roving-focus.ts, ADR-0023). Un campo de
//   texto u otro control que usa las flechas no es parada: conserva su propio Tab y corta la barra
//   en tramos, cada uno con su parada de Tab (M15); las flechas saltean el campo.
// - Deshabilitados: `disabled` los saltea (no se pueden enfocar); `aria-disabled` los deja como
//   parada (APG lo recomienda en una toolbar para que se descubran) y el uso ignora sus clics.
// - Colores de los hijos: la barra define las variables públicas que leen IconButton y Button
//   (`--mk-icon-button-*`, `--mk-button-*`), con los colores Standard o Vibrant del kit.
// - Posición: `position: sticky` en el contenedor que se desplaza (como TopAppBar, ADR-0024): la
//   docked abajo a todo el ancho, la floating abajo y centrada o, vertical, a un costado (`side`).
//   Ocultarse al desplazar (`exit-always`), contraerse hacia el FAB al desplazar (`collapse`) y el
//   alto máximo de la vertical (lo visible del contenedor) son la parte cliente ToolbarScroll.
// - Dentro de un ToolbarLayout contraído, la barra queda `inert` (lee el estado por contexto).

import { use, useMemo, useRef, type FocusEvent, type HTMLAttributes, type KeyboardEvent, type ReactNode, type Ref } from 'react'
import type { AccessibleNameProps } from '../../internal/accessible-name.ts'
import { cx } from '../../internal/interactive.tsx'
import { mergeRefs } from '../../internal/merge-refs.ts'
import { useRovingFocus } from '../../internal/roving-focus.ts'
import { ToolbarLayoutContext } from './ToolbarLayout.tsx'
import { ToolbarScroll } from './ToolbarScroll.tsx'

/** `docked`: at the bottom, full width (replaces the Bottom app bar). `floating`: a floating pill. */
export type ToolbarVariant = 'docked' | 'floating'
/** Kit colors: `standard` (Surface Container) or `vibrant` (Primary Container). */
export type ToolbarColor = 'standard' | 'vibrant'
export type ToolbarOrientation = 'horizontal' | 'vertical'
/** Side of the vertical floating toolbar: the start or the end of the line (left or right in LTR). */
export type ToolbarSide = 'start' | 'end'
/**
 * What the toolbar does when its container scrolls:
 * - `none` (the default): it always stays in view.
 * - `exit-always`: it leaves when scrolling down and comes back as soon as you scroll up, like
 *   Compose's `exitAlwaysScrollBehavior` (`FloatingToolbarDefaults` and `BottomAppBarDefaults`). It
 *   also comes back when focus enters the toolbar. Needs JavaScript (the scroll direction).
 * - `collapse`: inside a `ToolbarLayout`, the toolbar collapses into its FAB after scrolling down
 *   40 px and expands after scrolling up 40 px, like Compose's `floatingToolbarVerticalNestedScroll`
 *   (`ScrollDistanceThreshold`). It requests the change from the `ToolbarLayout`
 *   (`onExpandedChange` with `'scroll'`). Outside a `ToolbarLayout` it does nothing.
 */
export type ToolbarScrollBehavior = 'none' | 'exit-always' | 'collapse'

interface ToolbarBaseProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'role' | 'color' | 'aria-label' | 'aria-labelledby' | 'aria-orientation'> {
  /** Colors. Defaults to `standard`. */
  color?: ToolbarColor | undefined
  /** Hiding on scroll. Defaults to `none`. */
  scrollBehavior?: ToolbarScrollBehavior | undefined
  /** IconButton, Button (toggles too), a MenuTrigger for more actions, Tooltip… */
  children?: ReactNode
  /** Ref to the `<div role="toolbar">`. */
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * Vertical exists only in the floating toolbar (neither the kit nor Compose has a vertical docked
 * one), and `side` only in the vertical one. The docked toolbar has no companion FAB (neither the kit
 * nor Compose's `FlexibleBottomAppBar` defines one; see `ToolbarLayout`).
 */
type ToolbarShapeProps =
  | {
      /** Defaults to `floating`. */
      variant?: ToolbarVariant | undefined
      /**
       * `horizontal`: at the bottom, centered. `vertical` (floating only): on one side. Defaults to
       * `horizontal`.
       */
      orientation?: 'horizontal' | undefined
      side?: undefined
    }
  | {
      variant?: 'floating' | undefined
      orientation: 'vertical'
      /** Side: `end` (on the right in LTR) or `start`. Defaults to `end`. */
      side?: ToolbarSide | undefined
    }

export type ToolbarProps = ToolbarBaseProps & ToolbarShapeProps & AccessibleNameProps

// Paradas: botones y enlaces de la barra. No lo son los de un menú, un tooltip o un diálogo que
// vivan dentro del árbol de la barra (su ancestro más cercano del `scope` no es la raíz), ni los
// campos de texto, que usan las flechas y conservan su parada de Tab (APG, "Toolbar"), ni los botones
// que son parte de un campo (el de borrar de un TextFieldTrailing, el combobox del Select, los de una
// SearchBar): van con el campo y conservan su Tab.
const FIELD = '.mk-text-field, .mk-search-bar'
const STOP = `:is(button, a[href]):not(:is(${FIELD}) *)`
const SCOPE = '.mk-toolbar, [role="toolbar"], [role="menu"], [popover], dialog'
// Límites (M15, actualización del ADR-0027): un control que usa las flechas y tiene su propia parada de
// Tab corta la barra en tramos, cada uno con su parada, así Tab llega a los botones de los dos lados
// del campo (APG solo admite uno, y último; un composer de chat los tiene a los dos lados).
const BOUNDARY = [
  'input:not([type="hidden"], [type="button"], [type="submit"], [type="reset"], [type="image"])',
  'textarea',
  'select',
  '[contenteditable]:not([contenteditable="false"])',
  '[role="textbox"]',
  '[role="combobox"]',
  '[role="spinbutton"]',
  '[role="slider"]',
]
  .map((s) => `${s}:not([tabindex="-1"], [aria-hidden="true"])`)
  .join(', ')

/**
 * Material 3 Expressive toolbar: a `<div role="toolbar">` with a required accessible name
 * (`label`, `aria-label` or `aria-labelledby`), a single Tab stop and arrow keys.
 *
 * A text field (or another control that uses the arrow keys: a `Select`, a slider) keeps its own Tab
 * stop and splits the toolbar into runs: the buttons before it and the buttons after it get one Tab
 * stop each, so Tab reaches every action of a chat composer (attach, the field, send). The arrow keys
 * move among all the buttons and skip the field, which keeps them for its caret. Buttons inside the
 * field (a `TextFieldTrailing`) belong to the field. In a horizontal toolbar, a `TextField` takes the
 * free space of the row (it grows from its 280 px and shrinks before overflowing), so the docked
 * composer has no gaps around it.
 *
 * It goes as the last child of the scrolling container (the window or a pane), except the vertical
 * one, which goes as the first child: `position: sticky` keeps it at the bottom (or on the side)
 * while scrolling. Content right above a docked toolbar (suggested replies, "New messages") goes with
 * it inside `ToolbarDock`, which sticks instead.
 *
 * Safe areas (with `viewport-fit=cover`): the docked toolbar adds the device's bottom inset, and the
 * floating one keeps its 16 px above it. Over the bar of a `NavigationSuite` they don't (the bar
 * already does, as in Compose), and beside its rail the start inset belongs to the rail.
 *
 * ```tsx
 * <Toolbar label="Formatting" color="vibrant">
 *   <IconButton label="Bold" selected={bold} onClick={() => setBold(!bold)}><BoldIcon filled={bold} /></IconButton>
 *   <IconButton label="Italic"><ItalicIcon /></IconButton>
 *   <Menu>
 *     <MenuTrigger><IconButton label="More options"><MoreVertIcon /></IconButton></MenuTrigger>
 *     <MenuContent>…</MenuContent>
 *   </Menu>
 * </Toolbar>
 * ```
 *
 * With a FAB next to it, both pieces go inside `ToolbarLayout` (floating only).
 */
export function Toolbar(props: ToolbarProps) {
  const {
    variant = 'floating',
    color = 'standard',
    orientation = 'horizontal',
    side = 'end',
    scrollBehavior = 'none',
    label,
    'aria-label': ariaLabel,
    className,
    children,
    onKeyDown,
    onKeyDownCapture,
    onFocus,
    ref,
    ...rest
  } = props
  const rootRef = useRef<HTMLDivElement>(null)
  const mergedRef = useMemo(() => mergeRefs<HTMLDivElement>(ref, rootRef), [ref])
  const vertical = variant === 'floating' && orientation === 'vertical'
  // Dentro de un ToolbarLayout contraído, la barra no se ve: inerte (sin paradas de Tab ni lectura);
  // el FAB sigue accesible.
  const layout = use(ToolbarLayoutContext)
  const collapsed = layout !== null && !layout.expanded
  const roving = useRovingFocus(rootRef, {
    stop: STOP,
    scope: SCOPE,
    boundary: BOUNDARY,
    orientation: vertical ? 'vertical' : 'horizontal',
  })

  const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
    onFocus?.(event)
    roving.onFocus(event)
  }
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    roving.onKeyDown(event)
  }
  // En la vertical, arriba y abajo sobre el disparador de un menú mueven el foco en vez de abrirlo
  // (APG, "Menu Button": abrir con las flechas es opcional; Enter y Espacio lo siguen abriendo). Se
  // resuelve en la captura, antes que el MenuTrigger, que cancela esas flechas para abrir.
  const handleKeyDownCapture = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDownCapture?.(event)
    const target = event.target as HTMLElement
    if (vertical && (event.key === 'ArrowUp' || event.key === 'ArrowDown') && target.hasAttribute('aria-haspopup')) {
      roving.onKeyDown(event)
    }
  }

  return (
    <div
      {...rest}
      ref={mergedRef}
      role="toolbar"
      aria-label={label ?? ariaLabel}
      aria-orientation={vertical ? 'vertical' : 'horizontal'}
      data-variant={variant}
      data-color={color}
      data-side={vertical ? side : undefined}
      inert={collapsed || undefined}
      className={cx('mk-toolbar', className)}
      onKeyDown={handleKeyDown}
      onKeyDownCapture={handleKeyDownCapture}
      onFocus={handleFocus}
    >
      {children}
      {(scrollBehavior !== 'none' || vertical) && (
        <ToolbarScroll
          hide={scrollBehavior === 'exit-always'}
          collapse={scrollBehavior === 'collapse' ? layout : null}
          measure={vertical}
        />
      )}
    </div>
  )
}
