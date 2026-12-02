'use client'
// Molécula interactiva (ADR-0003): el estado indeterminado de un <input type="checkbox"> solo
// existe como propiedad del DOM (input.indeterminate), no como atributo, así que hace falta
// JavaScript en el cliente para aplicarlo.

import { useCallback, useLayoutEffect, useRef, type InputHTMLAttributes, type ReactNode, type Ref } from 'react'
import { FocusRing } from '../../atoms/FocusRing/FocusRing.tsx'
import { Ripple } from '../../atoms/Ripple/Ripple.tsx'
import { StateLayer } from '../../atoms/StateLayer/StateLayer.tsx'
import { useCheckboxGroupContext } from './CheckboxGroup.tsx'

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'children'> {
  /** Label text or content. Clicking it also toggles the checkbox. */
  children?: ReactNode
  /** "Partially checked" state (for example, when only some items of a group are checked). */
  indeterminate?: boolean | undefined
  /**
   * Error state: error colors and `aria-invalid` on the input. Inside a `CheckboxGroup`, it defaults
   * to the group's `error`.
   */
  error?: boolean | undefined
  /** Ref to the native `<input>`. */
  ref?: Ref<HTMLInputElement> | undefined
}

/**
 * Material 3 checkbox, on a native `<input type="checkbox">`: it works in forms, with the
 * keyboard (Space) and with screen readers with no extra code.
 *
 * The input's props (`checked`, `defaultChecked`, `onChange`, `name`, `value`, `disabled`,
 * `required`…) are passed through. `className`, `style` and `hidden` go to the container (`<label>`).
 *
 * ```tsx
 * <Checkbox defaultChecked>Remember me</Checkbox>
 * <Checkbox checked={all} indeterminate={some} onChange={(e) => setAll(e.target.checked)}>
 *   Select all
 * </Checkbox>
 * ```
 */
export function Checkbox({
  children,
  indeterminate = false,
  error: errorProp,
  className,
  style,
  hidden,
  ref,
  ...inputProps
}: CheckboxProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const group = useCheckboxGroupContext()
  const error = errorProp ?? group?.error ?? false

  // Se aplica en cada render: el navegador quita el estado indeterminado al hacer clic, y
  // así la casilla vuelve a reflejar la prop si el componente padre no la cambió.
  useLayoutEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate
  })

  const setRefs = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node
      if (typeof ref === 'function') return ref(node)
      if (ref) ref.current = node
    },
    [ref],
  )

  return (
    <label
      className={className ? `mk-checkbox ${className}` : 'mk-checkbox'}
      style={style}
      hidden={hidden}
      data-error={error || undefined}
    >
      <span className="mk-checkbox-control">
        <input
          {...inputProps}
          ref={setRefs}
          type="checkbox"
          className="mk-checkbox-input"
          aria-invalid={error || inputProps['aria-invalid'] || undefined}
        />
        <StateLayer />
        <Ripple />
        <FocusRing />
        <span className="mk-checkbox-box" aria-hidden="true">
          <svg className="mk-checkbox-icon" viewBox="0 0 18 18" focusable="false">
            <path className="mk-checkbox-check" d="M3.5 9.2 7.2 12.9 14.5 5.4" />
            <path className="mk-checkbox-dash" d="M3 9h12" />
          </svg>
        </span>
      </span>
      {children != null && children !== false && <span className="mk-checkbox-label">{children}</span>}
    </label>
  )
}
