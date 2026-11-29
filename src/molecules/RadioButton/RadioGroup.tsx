'use client'
// Molécula interactiva (excepción al ADR-0003 registrada en el ADR-0012): el grupo guarda el
// valor elegido y lo reparte por contexto a sus radios junto con `name`, `disabled` y
// `required`, así que necesita estado y contexto de React, que solo existen en el cliente.
// Así lo esperan quienes usan React (MUI, React Aria, Radix y Base UI ponen el valor en el
// grupo; ver docs/research/10-radio-group-en-librerias.md): `name` automático, controlado desde
// un solo lugar y `useRadioGroup()` para componer radios propios.
//
// El grupo es un <fieldset role="radiogroup"> y no un <div role="radiogroup"> porque el
// fieldset trae resuelto en HTML:
// - `disabled` deshabilita todos los radios de adentro (:disabled en CSS y en el árbol de
//   accesibilidad), incluidos los que no leen el contexto.
// - El nombre accesible sale del <legend> (`RadioGroupLabel`).
// El rol radiogroup (permitido en <fieldset> por ARIA in HTML) es el del patrón APG "Radio
// Group" y el que pide @material/web (docs/components/radio.md). El teclado sigue siendo el del
// navegador: los radios son <input type="radio"> nativos con el mismo `name`.
//
// El aviso de cambio es `onValueChange(value, event)` y no `onChange`: el `onChange` del
// fieldset queda como el del elemento (recibe los change que suben de cualquier control).

import {
  createContext,
  use,
  useId,
  useMemo,
  useState,
  type ChangeEvent,
  type FieldsetHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react'

/** What `useRadioGroup()` exposes about a group. */
export interface RadioGroupState {
  /** `name` shared by the radios (the prop's or a generated one). */
  name: string
  /** Selected value, or `null` if there is none. */
  value: string | null
  /** Whether the group is disabled. */
  disabled: boolean
}

interface RadioGroupContextValue extends RadioGroupState {
  required: boolean
  onRadioChange: (event: ChangeEvent<HTMLInputElement>) => void
}

const RadioGroupContext = createContext<RadioGroupContextValue | null>(null)

// Contexto completo del grupo, para RadioButton (no se exporta desde el índice).
export const useRadioGroupContext = (): RadioGroupContextValue | null => use(RadioGroupContext)

/**
 * State of the `RadioGroup` that contains the component: `{ name, value, disabled }`, or `null`
 * outside a group. Useful to compose custom radios, for example a list item that highlights when
 * its option is selected:
 *
 * ```tsx
 * function Option({ value, children }: { value: string; children: ReactNode }) {
 *   const group = useRadioGroup()
 *   return <div data-selected={group?.value === value || undefined}><RadioButton value={value}>{children}</RadioButton></div>
 * }
 * ```
 */
export function useRadioGroup(): RadioGroupState | null {
  const ctx = use(RadioGroupContext)
  const name = ctx?.name
  const value = ctx?.value
  const disabled = ctx?.disabled
  return useMemo(
    () => (name === undefined ? null : { name, value: value ?? null, disabled: disabled ?? false }),
    [name, value, disabled],
  )
}

export type RadioGroupOrientation = 'vertical' | 'horizontal'

export interface RadioGroupProps
  extends Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, 'role' | 'name' | 'defaultValue'> {
  /** `RadioGroupLabel` (optional, if `aria-label` or `aria-labelledby` is used) and the `RadioButton`s. */
  children?: ReactNode
  /** `name` of the radios, for the form. If missing, one is generated. */
  name?: string | undefined
  /** Selected value (controlled). `null`: none. */
  value?: string | null | undefined
  /** Initially selected value (uncontrolled). */
  defaultValue?: string | undefined
  /** Called when the user picks an option, with its `value` and the radio's event. */
  onValueChange?: ((value: string, event: ChangeEvent<HTMLInputElement>) => void) | undefined
  /** Disables all the options. */
  disabled?: boolean | undefined
  /** Requires picking an option to submit the form. */
  required?: boolean | undefined
  /** Layout of the options: a column or a row; the arrows work the same. Defaults to `vertical`. */
  orientation?: RadioGroupOrientation | undefined
  /** Ref to the `<fieldset>`. */
  ref?: Ref<HTMLFieldSetElement> | undefined
}

/**
 * Group of radio buttons: a `<fieldset role="radiogroup">` that hands its `RadioButton`s the
 * `name`, the selected value and the disabled state. It needs an accessible name:
 * `RadioGroupLabel` as the first child, or `aria-label` / `aria-labelledby`.
 *
 * ```tsx
 * <RadioGroup value={delivery} onValueChange={setDelivery}>
 *   <RadioGroupLabel>Delivery</RadioGroupLabel>
 *   <RadioButton value="pickup">Pick up in store</RadioButton>
 *   <RadioButton value="home">Home delivery</RadioButton>
 * </RadioGroup>
 * ```
 *
 * Uncontrolled: `defaultValue="pickup"`. A radio with its own `checked`, `defaultChecked` or `name`
 * does not take that data from the group.
 */
export function RadioGroup({
  children,
  className,
  name: nameProp,
  value: valueProp,
  defaultValue,
  onValueChange,
  disabled = false,
  required = false,
  orientation = 'vertical',
  ref,
  ...props
}: RadioGroupProps) {
  const generatedName = useId()
  const name = nameProp ?? generatedName
  const [uncontrolled, setUncontrolled] = useState<string | null>(defaultValue ?? null)
  const controlled = valueProp !== undefined
  const value = controlled ? valueProp : uncontrolled

  const context = useMemo<RadioGroupContextValue>(
    () => ({
      name,
      value,
      disabled,
      required,
      onRadioChange(event) {
        if (!controlled) setUncontrolled(event.target.value)
        onValueChange?.(event.target.value, event)
      },
    }),
    [name, value, disabled, required, controlled, onValueChange],
  )

  return (
    <RadioGroupContext value={context}>
      <fieldset
        {...props}
        ref={ref}
        role="radiogroup"
        disabled={disabled}
        aria-orientation={orientation}
        data-orientation={orientation}
        className={className ? `mk-radio-group ${className}` : 'mk-radio-group'}
      >
        {children}
      </fieldset>
    </RadioGroupContext>
  )
}

export interface RadioGroupLabelProps extends HTMLAttributes<HTMLLegendElement> {
  /** Ref to the `<legend>`. */
  ref?: Ref<HTMLLegendElement> | undefined
}

/** Visible title of the group: a `<legend>`, which gives the `RadioGroup` its accessible name. Goes first. */
export function RadioGroupLabel({ className, ...props }: RadioGroupLabelProps) {
  return <legend {...props} className={className ? `mk-radio-group-label ${className}` : 'mk-radio-group-label'} />
}
