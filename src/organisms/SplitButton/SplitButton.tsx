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

/** Estilos del split button (los del Button, sin `text`: el kit y Compose no lo tienen). */
export type SplitButtonVariant = 'filled' | 'tonal' | 'elevated' | 'outlined'
/** Tamaños de Material 3 Expressive: 32, 40, 56, 96 o 136 px de alto, como el Button. */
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
  /** Estilo de color de las dos partes. Por defecto `filled`. */
  variant?: SplitButtonVariant | undefined
  /** Tamaño de las dos partes. Por defecto `sm`. */
  size?: SplitButtonSize | undefined
  /** Deshabilita las dos partes (cada una también acepta su propio `disabled`). */
  disabled?: boolean | undefined
  /** Referencia al `<div>` que las agrupa. */
  ref?: Ref<HTMLDivElement> | undefined
  /** `SplitButtonAction` y un `Menu` con `SplitButtonTrigger` y `MenuContent`. */
  children?: ReactNode
}

/**
 * Split button de Material 3 Expressive: una acción principal y, unido a ella, un botón con una
 * flecha que abre un menú de acciones relacionadas. Son dos botones (dos paradas de Tab); el menú
 * es el `Menu` de matekit, que se escribe alrededor del disparador.
 *
 * Dibuja un `<div>` sin rol (las props nativas, `className`, `style` y `ref` llegan ahí); para
 * agruparlos para un lector de pantalla, pasar `role="group"` y un nombre.
 *
 * ```tsx
 * <SplitButton variant="tonal">
 *   <SplitButtonAction onClick={send}><ShareIcon />Enviar</SplitButtonAction>
 *   <Menu>
 *     <SplitButtonTrigger label="Más opciones de envío" />
 *     <MenuContent>
 *       <MenuItem onSelect={schedule}>Programar envío</MenuItem>
 *       <MenuItem onSelect={saveDraft}>Guardar borrador</MenuItem>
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

/** La forma `<button>` del Button (sin enlaces: el split button es una acción y su menú). */
type ButtonForm = Extract<ButtonProps, { href?: undefined; render?: undefined }>
/** Lo que pone el split button y no la parte. */
type SetByParent = 'variant' | 'size' | 'shape' | 'selected' | 'aria-pressed'

/** Props de `SplitButtonAction`: las de un Button `<button>` sin estilo, tamaño, forma ni toggle. */
export type SplitButtonActionProps = Omit<ButtonForm, SetByParent>

/**
 * La acción principal (leading): un Button `<button>` con el estilo y el tamaño del split button,
 * etiqueta e icono opcional como hijos. Props nativas y `ref` llegan al `<button>`.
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
   * Nombre accesible (se vuelve `aria-label`): el botón solo muestra la flecha. Por defecto
   * `"More options"`; con varios split buttons en la pantalla, uno que nombre las opciones.
   */
  label?: string | undefined
  /** Otro icono en lugar de la flecha (gira igual al abrir). */
  children?: ReactNode
}

/**
 * El botón del menú (trailing), dentro de un `Menu`: un Button con una flecha que abre el menú, con
 * `aria-haspopup="menu"`, `aria-expanded` y los eventos de `MenuTrigger` (Enter, Espacio y flecha
 * abajo abren y enfocan el primer elemento; flecha arriba, el último; Escape y elegir devuelven el
 * foco acá). Abierto queda redondo entero y la flecha gira 180°. Props nativas, `onClick`,
 * `onKeyDown` y `ref` llegan al `<button>` (un `onClick` con `preventDefault()` no abre el menú).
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
