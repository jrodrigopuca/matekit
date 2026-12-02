// Molécula universal (ADR-0003): sin estado, efectos, contexto ni eventos propios; no lleva
// 'use client'. A diferencia del Checkbox, el Switch no tiene estado indeterminado (que solo
// existe como propiedad del DOM y exige JavaScript), así que todo lo demás se resuelve con el
// <input> nativo y CSS: activado con :checked, hover, foco y presionado con pseudo-clases.
// Contiene la onda (Ripple), que es un átomo cliente: un componente universal puede
// renderizar uno cliente, así que Switch sigue sirviendo desde un Server Component (como Button).

import type { InputHTMLAttributes, ReactNode, Ref } from 'react'
import { FocusRing } from '../../atoms/FocusRing/FocusRing.tsx'
import { Ripple } from '../../atoms/Ripple/Ripple.tsx'
import { StateLayer } from '../../atoms/StateLayer/StateLayer.tsx'
import { CheckIcon, CloseIcon } from '../../icons/icons.tsx'

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'role' | 'children'> {
  /** Text or content of the label; it is the accessible name. Clicking it also toggles the switch. */
  children?: ReactNode
  /** Shows a check mark on the handle when on and a cross when off. */
  icons?: boolean | undefined
  /** Ref to the native `<input>`. */
  ref?: Ref<HTMLInputElement> | undefined
}

/**
 * Material 3 switch, on a native `<input type="checkbox" role="switch">`: it works in forms, with
 * the keyboard (Space) and with screen readers, which announce it as a switch that is on or off.
 *
 * The input props (`checked`, `defaultChecked`, `onChange`, `name`, `value`, `disabled`,
 * `required`…) pass through as they are. `className`, `style` and `hidden` go to the container (`<label>`).
 *
 * ```tsx
 * <Switch defaultChecked>Wi-Fi</Switch>
 * <Switch checked={on} onChange={(e) => setOn(e.target.checked)} icons>Airplane mode</Switch>
 * ```
 */
export function Switch({ children, icons = false, className, style, hidden, ref, ...inputProps }: SwitchProps) {
  return (
    <label
      className={className ? `mk-switch ${className}` : 'mk-switch'}
      style={style}
      hidden={hidden}
      data-icons={icons || undefined}
    >
      <span className="mk-switch-control">
        <input {...inputProps} ref={ref} type="checkbox" role="switch" className="mk-switch-input" />
        <span className="mk-switch-track" aria-hidden="true">
          <FocusRing />
        </span>
        <StateLayer />
        <Ripple />
        <span className="mk-switch-handle" aria-hidden="true">
          {icons && (
            <>
              <CheckIcon className="mk-switch-icon-on" />
              <CloseIcon className="mk-switch-icon-off" />
            </>
          )}
        </span>
      </span>
      {children != null && children !== false && <span className="mk-switch-label">{children}</span>}
    </label>
  )
}
