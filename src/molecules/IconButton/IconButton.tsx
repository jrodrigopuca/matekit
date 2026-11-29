// Molécula universal (ADR-0003): sin estado, efectos ni contexto; no lleva 'use client'.
// Forma, tamaños, anchos, colores y estados (incluido el cambio de forma al presionar) son CSS.
// Contiene la onda (Ripple), que es un átomo cliente: un componente universal puede
// renderizar uno cliente, así que IconButton sigue sirviendo desde un Server Component.
//
// Enlaces y enrutadores (ADR-0010), como Button: con `href`, un `<a>`; con
// `render={<Link href="/" />}`, el elemento que se pase; sin ninguno, un `<button type="button">`
// (el átomo Interactive). En modo enlace los tipos rechazan `selected`, `disabled` y
// `aria-disabled` (ver LinkModeExclusions y el comentario de Button.tsx).

import type { ReactNode } from 'react'
import { FocusRing } from '../../atoms/FocusRing/FocusRing.tsx'
import { Ripple } from '../../atoms/Ripple/Ripple.tsx'
import { StateLayer } from '../../atoms/StateLayer/StateLayer.tsx'
import { Interactive } from '../../atoms/Interactive/Interactive.tsx'
import { assertRenderElement, cx, type ToggleButtonOrLinkProps } from '../../internal/interactive.tsx'

export type IconButtonVariant = 'standard' | 'filled' | 'tonal' | 'outlined'
export type IconButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export type IconButtonWidth = 'narrow' | 'default' | 'wide'
export type IconButtonShape = 'round' | 'square'

interface IconButtonOwnProps {
  /** Accessible name (becomes `aria-label`). Required: the button has no visible text. */
  label: string
  'aria-label'?: never
  /** Color style. Defaults to `standard` (no container). */
  variant?: IconButtonVariant | undefined
  /** Material 3 Expressive size: 32, 40, 56, 96 or 136 px tall. Defaults to `sm`. */
  size?: IconButtonSize | undefined
  /** Container width: narrower, equal to the height, or wider. Defaults to `default` (equal to the height). */
  width?: IconButtonWidth | undefined
  /**
   * Resting shape. When pressed it becomes squarer; when a toggle is selected, round becomes
   * square and square becomes round. Defaults to `round`.
   */
  shape?: IconButtonShape | undefined
  /** The icon. */
  children?: ReactNode
}

/**
 * IconButton props: its own plus one of three forms (ADR-0010), like `ButtonProps`.
 * - Without `href` or `render`: a `<button type="button">` with `ref` to the `<button>`, `disabled`
 *   and `selected`, which makes it a toggle (`aria-pressed`; when undefined, a plain button).
 * - With `href`: an `<a>` (`ref` to the `<a>`). With `render`: the router's `Link`.
 * The two link forms do not accept `selected`, `disabled` or `aria-disabled`.
 */
export type IconButtonProps = ToggleButtonOrLinkProps<IconButtonOwnProps>

/**
 * Material 3 Expressive icon button.
 *
 * The icon is the child; the component sizes it with `--mk-icon-size` (20 to 40 px depending on
 * the size). `label` is the name screen readers announce. With `href` or `render` it is a link
 * that looks the same (an icon that opens another page).
 *
 * Customization with CSS variables:
 * - `--mk-icon-button-color`: icon color of the unselected `standard` style (defaults to
 *   `on-surface-variant`). Inherited: set on a container, it affects the buttons inside.
 *   Selected and disabled keep their colors.
 * - `--mk-icon-button-selected-container` and `--mk-icon-button-selected-color`: background
 *   (defaults to none) and icon color (`primary`) of the selected `standard` toggle. Also
 *   inherited; the Toolbar sets them for its buttons.
 * - `--mk-icon-button-selected-round`: `1` keeps the selected toggle round (by default it turns
 *   square); the Toolbar uses it, as in the kit.
 *
 * ```tsx
 * <IconButton label="Search"><SearchIcon /></IconButton>
 * <IconButton variant="filled" width="wide" label="Favorite" selected={fav} onClick={() => setFav(!fav)}>
 *   <StarIcon filled={fav} />
 * </IconButton>
 * <IconButton label="Settings" render={<Link href="/settings" />}><SettingsIcon /></IconButton>
 * ```
 */
export function IconButton(props: IconButtonProps) {
  const {
    label,
    variant = 'standard',
    size = 'sm',
    width = 'default',
    shape = 'round',
    selected,
    className,
    children,
    ...rest
  } = props
  assertRenderElement('IconButton', rest.render)
  return (
    <Interactive
      {...(selected === undefined ? {} : { 'aria-pressed': selected })}
      {...rest}
      aria-label={label}
      data-variant={variant}
      data-size={size}
      data-width={width}
      data-shape={shape}
      className={cx('mk-icon-button', className)}
    >
      <StateLayer />
      <Ripple />
      <FocusRing />
      {children}
    </Interactive>
  )
}
