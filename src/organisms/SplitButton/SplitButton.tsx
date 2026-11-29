'use client'
// Organismo cliente (ADR-0032): el estilo, el tamaño y el deshabilitado de todo el split button se
// reparten por contexto a sus dos partes, que dibujan un Button común (universal) con esos valores.
// Es lo único cliente propio: el estado abierto, el teclado y el foco son del Menu, que ya es
// cliente y que el uso escribe alrededor del disparador. Un split button sin menú no tiene sentido,
// así que el árbol es cliente de todos modos; la forma, los estados y la flecha son CSS
// (split-button.css), sin estado ni efectos.
//
// - Dos paradas de Tab (dos botones), no una barra con flechas: la acción es un botón y el del
//   menú es un "menu button" de WAI-ARIA APG (`aria-haspopup="menu"`, `aria-expanded`; Enter,
//   Espacio y flecha abajo abren en el primero, flecha arriba en el último), como Compose (dos
//   botones independientes en SplitButtonLayout) y labs de @material/web (dos `<button>`).
// - Forma sobre Group (ADR-0017): exteriores redondas e interiores por tamaño que crecen con hover y
//   presionado, y el del menú redondo entero mientras está abierto (`aria-expanded`, que pone
//   MenuTrigger). Ver split-button.css.

import { createContext, use, useMemo, type HTMLAttributes, type ReactNode, type Ref } from 'react'
import { Group } from '../../atoms/Group/Group.tsx'
import { ExpandMoreIcon } from '../../icons/icons.tsx'
import { partOutsideParent } from '../../internal/diagnostics.ts'
import { cx } from '../../internal/interactive.tsx'
import { Button, type ButtonProps } from '../../molecules/Button/Button.tsx'
import { MenuTrigger, useMenu } from '../Menu/Menu.tsx'
import { splitButtonStrings } from './strings.ts'

/** Split button styles (the Button ones, without `text`: neither the kit nor Compose has it). */
export type SplitButtonVariant = 'filled' | 'tonal' | 'elevated' | 'outlined'
/** Material 3 Expressive sizes: 32, 40, 56, 96 or 136 px tall, like the Button. */
export type SplitButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

interface SplitButtonContextValue {
  variant: SplitButtonVariant
  size: SplitButtonSize
  disabled: boolean
}

const SplitButtonContext = createContext<SplitButtonContextValue | null>(null)

function useSplitButton(part: string): SplitButtonContextValue {
  const ctx = use(SplitButtonContext)
  if (!ctx) throw partOutsideParent(part, 'SplitButton')
  return ctx
}

export interface SplitButtonProps extends HTMLAttributes<HTMLDivElement> {
  /** Color style of both parts. Defaults to `filled`. */
  variant?: SplitButtonVariant | undefined
  /** Size of both parts. Defaults to `sm`. */
  size?: SplitButtonSize | undefined
  /** Disables both parts (each one also accepts its own `disabled`). */
  disabled?: boolean | undefined
  /** Ref to the `<div>` that groups them. */
  ref?: Ref<HTMLDivElement> | undefined
  /** `SplitButtonAction` and a `Menu` with `SplitButtonTrigger` and `MenuContent`. */
  children?: ReactNode
}

/**
 * Material 3 Expressive split button: a main action and, joined to it, a button with an arrow that
 * opens a menu of related actions. They are two buttons (two Tab stops); the menu is matekit's
 * `Menu`, written around the trigger.
 *
 * Renders a `<div>` with no role (native props, `className`, `style` and `ref` go there); to group
 * them for a screen reader, pass `role="group"` and a name.
 *
 * ```tsx
 * <SplitButton variant="tonal">
 *   <SplitButtonAction onClick={send}><ShareIcon />Send</SplitButtonAction>
 *   <Menu>
 *     <SplitButtonTrigger label="More send options" />
 *     <MenuContent>
 *       <MenuItem onSelect={schedule}>Schedule send</MenuItem>
 *       <MenuItem onSelect={saveDraft}>Save draft</MenuItem>
 *     </MenuContent>
 *   </Menu>
 * </SplitButton>
 * ```
 */
export function SplitButton({
  variant = 'filled',
  size = 'sm',
  disabled = false,
  className,
  children,
  ...props
}: SplitButtonProps) {
  const ctx = useMemo(() => ({ variant, size, disabled }), [variant, size, disabled])
  return (
    <SplitButtonContext value={ctx}>
      <Group {...props} className={cx('mk-split-button', className)} data-variant={variant} data-size={size}>
        {children}
      </Group>
    </SplitButtonContext>
  )
}

/** The `<button>` form of the Button (no links: the split button is an action and its menu). */
type ButtonForm = Extract<ButtonProps, { href?: undefined; render?: undefined }>
/** What the split button sets, not the part. */
type SetByParent = 'variant' | 'size' | 'shape' | 'selected' | 'aria-pressed'

/** `SplitButtonAction` props: those of a `<button>` Button without style, size, shape or toggle. */
export type SplitButtonActionProps = Omit<ButtonForm, SetByParent>

/**
 * The main (leading) action: a `<button>` Button with the split button's style and size, with a
 * label and an optional icon as children. Native props and `ref` go to the `<button>`.
 */
export function SplitButtonAction({ className, disabled, ...props }: SplitButtonActionProps) {
  const ctx = useSplitButton('SplitButtonAction')
  return (
    <Button
      {...props}
      variant={ctx.variant}
      size={ctx.size}
      disabled={ctx.disabled || disabled}
      className={cx('mk-split-button-action', className)}
    />
  )
}

export interface SplitButtonTriggerProps extends Omit<ButtonForm, SetByParent | 'aria-label' | 'children'> {
  /**
   * Accessible name (becomes `aria-label`): the button only shows the arrow. Defaults to
   * "More options"; with several split buttons on the screen, use one that names the options.
   */
  label?: string | undefined
  /** Another icon instead of the arrow (it still rotates when opening). */
  children?: ReactNode
}

/**
 * The menu (trailing) button, inside a `Menu`: a Button with an arrow that opens the menu, with
 * `aria-haspopup="menu"`, `aria-expanded` and the `MenuTrigger` events (Enter, Space and Arrow Down
 * open it and focus the first item; Arrow Up, the last one; Escape and choosing an item return
 * focus here). While open it becomes fully round and the arrow rotates 180°. Native props,
 * `onClick`, `onKeyDown` and `ref` go to the `<button>` (an `onClick` that calls
 * `preventDefault()` doesn't open the menu).
 */
export function SplitButtonTrigger({
  label = splitButtonStrings.label,
  className,
  disabled,
  children,
  ...props
}: SplitButtonTriggerProps) {
  const ctx = useSplitButton('SplitButtonTrigger')
  useMenu('SplitButtonTrigger')
  return (
    <MenuTrigger>
      <Button
        {...props}
        variant={ctx.variant}
        size={ctx.size}
        disabled={ctx.disabled || disabled}
        aria-label={label}
        className={cx('mk-split-button-trigger', className)}
      >
        {children ?? <ExpandMoreIcon />}
      </Button>
    </MenuTrigger>
  )
}
