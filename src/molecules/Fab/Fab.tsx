// Molécula universal (ADR-0003): sin estado, efectos, contexto ni eventos; no lleva 'use client'.
// Tamaños, colores, elevación por estado y el paso de extendido a contraído son CSS (la
// animación de ancho usa una grilla de 0fr a 1fr; ver fab.css). Contiene la onda (Ripple), que
// es un átomo cliente: un componente universal puede renderizar uno cliente, así que los FAB
// siguen sirviendo desde un Server Component (como Button).
//
// Dos componentes y no uno con `extended` (ADR-0002, nombres planos):
// - El FAB solo tiene icono y necesita `label` obligatorio como nombre accesible (como
//   IconButton). El extendido muestra su texto, que ya es el nombre, así que no lo pide.
//   Con un solo componente, que `label` sea obligatorio o no dependería de otra prop.
// - El extendido tiene `expanded`, que en el FAB no significa nada.
// Comparten CSS (fab.css), tipos de tamaño y color, y la elección del elemento.
//
// Enlaces y enrutadores (ADR-0010): con `href`, un `<a>`; sin `href`, un `<button>`; con
// `render={<Link href="/nuevo" />}`, el elemento que se pase. Un FAB suele abrir una pantalla
// ("Redactar", "Nuevo"), que en una aplicación con enrutador es un enlace. La lógica es la de
// NavigationBarItem, en el átomo Interactive.
//
// Sin `disabled`: ni el kit ni Compose definen un FAB deshabilitado (FloatingActionButton no
// tiene parámetro `enabled`). La guía de Material es ocultarlo cuando la acción no está
// disponible, no atenuarlo. Por eso la prop no está en los tipos.

import type { ReactNode } from 'react'
import { FocusRing } from '../../atoms/FocusRing/FocusRing.tsx'
import { Ripple } from '../../atoms/Ripple/Ripple.tsx'
import { StateLayer } from '../../atoms/StateLayer/StateLayer.tsx'
import {
  Interactive,
  type ButtonElementProps,
  type LinkElementProps,
  type RenderElementProps,
} from '../../atoms/Interactive/Interactive.tsx'
import { assertRenderElement, cx } from '../../internal/interactive.tsx'

/**
 * Color role: an `X` container with `on-X` icon and text. The three `*-container` are the classic
 * ones; `primary`, `secondary` and `tertiary` are the stronger tones Expressive adds. A color, not
 * a style, so the prop is `color` (ADR-0034).
 */
export type FabColor =
  | 'primary-container'
  | 'secondary-container'
  | 'tertiary-container'
  | 'primary'
  | 'secondary'
  | 'tertiary'

/**
 * Material 3 Expressive size: `sm` 56, `md` 80 and `lg` 96 px tall. In the kit, the 56 FAB is
 * called "Default" and the 56 extended FAB "Small"; here both are `sm`, because a collapsed
 * extended FAB looks the same as the FAB of its size. The small 40 px FAB is obsolete in
 * Expressive and not included.
 */
export type FabSize = 'sm' | 'md' | 'lg'

interface FabOwnProps {
  /** Color role (`FabColor`). Defaults to `primary-container`. */
  color?: FabColor | undefined
  /** Size: 56, 80 or 96 px. Defaults to `sm` (56). */
  size?: FabSize | undefined
  /**
   * Lower elevation (level 1 at rest and 2 on hover, instead of 3 and 4), for when the FAB sits on
   * a surface that is already elevated. Comes from Compose (`loweredElevation`); the kit does not
   * have it.
   */
  lowered?: boolean | undefined
  disabled?: never
}

type WithElement<Own> =
  | (Own & Omit<LinkElementProps, keyof Own>)
  | (Own & Omit<ButtonElementProps, keyof Own | 'disabled'>)
  | (Own & Omit<RenderElementProps, keyof Own>)

interface FabContentProps extends FabOwnProps {
  /** Accessible name (becomes `aria-label`). Required: the FAB has no visible text. */
  label: string
  'aria-label'?: never
  /** The icon. */
  children?: ReactNode
}

export type FabProps = WithElement<FabContentProps>

interface ExtendedFabContentProps extends FabOwnProps {
  /**
   * With `false`, collapses to an icon-only FAB; the text hides with an animation but is still the
   * accessible name. Defaults to `true`.
   */
  expanded?: boolean | undefined
  /** The icon, first, and the text: `<AddIcon />Create`. */
  children?: ReactNode
}

export type ExtendedFabProps = WithElement<ExtendedFabContentProps>

// Atributos que lee fab.css.
const dataAttributes = (color: FabColor, size: FabSize, lowered?: boolean, expanded?: boolean) => ({
  'data-color': color,
  'data-size': size,
  'data-lowered': lowered ? '' : undefined,
  'data-expanded': expanded === undefined ? undefined : String(expanded),
})

const atoms = (
  <>
    <StateLayer />
    <Ripple />
    <FocusRing />
  </>
)

/**
 * Material 3 Expressive floating action button (FAB): the screen's primary action, icon only. A
 * `<button type="button">`, an `<a>` with `href`, or the `render` element.
 *
 * **It does not position itself.** The app places it (for example, `position: fixed` in the
 * bottom-right corner, 16 px from the edges, plus the system safe area); the playground shows it
 * floating in the corner of a frame. That way it also works inside a NavigationRail or any
 * container.
 *
 * ```tsx
 * <Fab label="Write"><EditIcon /></Fab>
 * <Fab label="New" size="lg" color="tertiary" render={<Link href="/new" />}><AddIcon /></Fab>
 * ```
 */
export function Fab(props: FabProps) {
  const { label, color = 'primary-container', size = 'sm', lowered, className, children, ...rest } = props
  assertRenderElement('Fab', rest.render)
  return (
    <Interactive {...rest} aria-label={label} {...dataAttributes(color, size, lowered)} className={cx('mk-fab', className)}>
      {atoms}
      {children}
    </Interactive>
  )
}

/**
 * Material 3 Expressive extended FAB: icon and text, like a Button. The text is the accessible
 * name, also when collapsed. The icon goes first (it is the one left visible when collapsing).
 *
 * With `expanded={false}` it collapses to a FAB of the same size, with the spatial spring and the
 * text fading out; with `prefers-reduced-motion`, the width changes without animating.
 *
 * **It does not position itself**, like `Fab`: the app places it.
 *
 * ```tsx
 * <ExtendedFab><EditIcon />Write</ExtendedFab>
 * <ExtendedFab expanded={!scrolled} size="md" href="/new"><AddIcon />New</ExtendedFab>
 * ```
 */
export function ExtendedFab(props: ExtendedFabProps) {
  const { expanded = true, color = 'primary-container', size = 'sm', lowered, className, children, ...rest } = props
  assertRenderElement('ExtendedFab', rest.render)
  return (
    <Interactive {...rest} {...dataAttributes(color, size, lowered, expanded)} className={cx('mk-extended-fab', className)}>
      {atoms}
      {/* La grilla anima el ancho del texto entre 0fr y 1fr; el recorte va en la etiqueta. */}
      <span className="mk-extended-fab-content">
        <span className="mk-extended-fab-label">{children}</span>
      </span>
    </Interactive>
  )
}
