// Molécula universal (ADR-0003): sin estado, efectos ni contexto; no lleva 'use client'.
// Forma, tamaños, colores y estados (incluido el cambio de forma al presionar) son CSS.
// Contiene la onda (Ripple), que es un átomo cliente: un componente universal puede
// renderizar uno cliente, así que Button sigue sirviendo desde un Server Component.
//
// Enlaces y enrutadores (ADR-0010): con `href`, un `<a>`; con `render={<Link href="/" />}`, el
// elemento que se pase; sin ninguno de los dos, un `<button type="button">`. La elección es la de
// del átomo Interactive (la misma que los FAB y la navegación). Un botón que navega ("Ver
// detalle") es un enlace: abre en otra pestaña, se copia, lo anuncia como enlace el lector.
// En modo enlace los tipos rechazan `selected` (un enlace no es un toggle) y `disabled` /
// `aria-disabled` (ARIA in HTML indica quitar el `href` para un enlace no disponible: acá,
// pasar a la forma `<button disabled>`). Ver LinkModeExclusions.

import type { ReactNode } from 'react'
import { FocusRing } from '../../atoms/FocusRing/FocusRing.tsx'
import { Ripple } from '../../atoms/Ripple/Ripple.tsx'
import { StateLayer } from '../../atoms/StateLayer/StateLayer.tsx'
import { Interactive } from '../../atoms/Interactive/Interactive.tsx'
import { assertRenderElement, cx, type ToggleButtonOrLinkProps } from '../../internal/interactive.tsx'

export type ButtonVariant = 'filled' | 'tonal' | 'outlined' | 'elevated' | 'text'
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export type ButtonShape = 'round' | 'square'
/**
 * Color role of a plain button or link. `default` keeps each style's roles; `error` swaps them for the
 * error roles, for a destructive action ("Delete", "Sign out"): `filled` takes `error`/`on-error`,
 * `tonal` `error-container`/`on-error-container`, and `outlined`, `elevated` and `text` take `error`
 * content (and the `outlined` border). Material 3 has no destructive button: this is matekit's,
 * built only from the scheme's error pairs. Toggles keep their colors.
 */
export type ButtonColor = 'default' | 'error'

interface ButtonOwnProps {
  /** Color style. Defaults to `filled`. */
  variant?: ButtonVariant | undefined
  /** Material 3 Expressive size: 32, 40, 56, 96 or 136 px tall. Defaults to `sm`. */
  size?: ButtonSize | undefined
  /** Resting shape. When pressed, and when a toggle is selected, it turns square. */
  shape?: ButtonShape | undefined
  /**
   * Color role (`ButtonColor`): `error` for a destructive action. It applies to plain buttons and
   * links; a toggle (`selected`) keeps its colors, and disabled looks like any disabled button.
   * Defaults to `default`.
   */
  color?: ButtonColor | undefined
  /** Icons and text. */
  children?: ReactNode
}

/**
 * Button props: its own plus one of three forms (ADR-0010).
 * - Without `href` or `render`: a `<button type="button">` with its native attributes, `ref` to
 *   the `<button>`, `disabled` and `selected`, which makes it a toggle (`aria-pressed`; when
 *   undefined, it is a plain button; the `text` style has no toggle version in Material 3). Keep a
 *   toggle's text fixed: the pressed state already says the rest. If it must change (Join → Joined),
 *   the name should still start with the visible text (WCAG 2.5.3), with any context after it in a
 *   `VisuallyHidden`, not in `aria-label`.
 * - With `href`: an `<a>` with its attributes (`target`, `download`…) and `ref` to the `<a>`.
 * - With `render`: the router's `Link`.
 * The two link forms don't accept `selected`, `disabled` or `aria-disabled`.
 */
export type ButtonProps = ToggleButtonOrLinkProps<ButtonOwnProps>

/**
 * Material 3 Expressive button.
 *
 * Icons are passed as children, with no special props: the CSS gives them the button's size and
 * spacing. With `href` or `render` it is a link that looks the same.
 *
 * Customization with CSS variables (inherited; the Toolbar sets them for its buttons):
 * `--mk-button-unselected-container`, `--mk-button-unselected-color`,
 * `--mk-button-selected-container` and `--mk-button-selected-color` change the toggle colors of
 * the `filled` style (the default) when unselected and selected. Disabled keeps its own.
 * `--mk-button-selected-round: 1` keeps the selected toggle round (in any style; by default it
 * turns square).
 *
 * ```tsx
 * <Button>Save</Button>
 * <Button variant="tonal" size="md"><svg …/>Create</Button>
 * <Button variant="outlined" selected={on} onClick={() => setOn(!on)}>Favorite</Button>
 * <Button variant="text" href="/orders/42">View details</Button>
 * <Button render={<Link href="/orders/42" />}>View details</Button>
 * <Button variant="text" color="error">Delete</Button>
 * ```
 */
export function Button(props: ButtonProps) {
  const { variant = 'filled', size = 'sm', shape = 'round', color, selected, className, children, ...rest } = props
  assertRenderElement('Button', rest.render)
  return (
    <Interactive
      // Antes de las props del uso: un aria-pressed propio gana, como antes.
      {...(selected === undefined ? {} : { 'aria-pressed': selected })}
      {...rest}
      data-variant={variant}
      data-size={size}
      data-shape={shape}
      data-color={color}
      className={cx('mk-button', className)}
    >
      <StateLayer />
      <Ripple />
      <FocusRing />
      {children}
    </Interactive>
  )
}
