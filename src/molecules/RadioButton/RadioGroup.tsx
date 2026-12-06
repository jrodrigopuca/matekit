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
//
// Error y ayuda (M29, actualización del ADR-0012 y del ADR-0048): como CheckboxGroup, el grupo
// reparte `error` por contexto (los radios toman el aspecto de error) y recibe de
// RadioGroupSupporting el id de su descripción. `aria-invalid` va en el fieldset y no en cada radio:
// ARIA 1.2 lo admite en `radiogroup` y no en `radio` (en CheckboxGroup va en las casillas porque el
// rol `group` no lo admite).

import {
  createContext,
  use,
  useId,
  useLayoutEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FieldsetHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react'
import { partOutsideParent } from '../../internal/diagnostics.ts'

/** What `useRadioGroup()` exposes about a group. */
export interface RadioGroupState {
  /** `name` shared by the radios (the prop's or a generated one). */
  name: string
  /** Selected value, or `null` if there is none. */
  value: string | null
  /** Whether the group is disabled. */
  disabled: boolean
  /** Whether the group is in the error state (`error` on the `RadioGroup`). */
  error: boolean
}

interface RadioGroupContextValue extends RadioGroupState {
  required: boolean
  setSupportingId: (id: string | undefined) => void
  onRadioChange: (event: ChangeEvent<HTMLInputElement>) => void
}

const RadioGroupContext = createContext<RadioGroupContextValue | null>(null)

// Contexto completo del grupo, para RadioButton (no se exporta desde el índice).
export const useRadioGroupContext = (): RadioGroupContextValue | null => use(RadioGroupContext)

/**
 * State of the `RadioGroup` that contains the component: `{ name, value, disabled, error }`, or `null`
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
  const error = ctx?.error
  return useMemo(
    () => (name === undefined ? null : { name, value: value ?? null, disabled: disabled ?? false, error: error ?? false }),
    [name, value, disabled, error],
  )
}

export type RadioGroupOrientation = 'vertical' | 'horizontal'

/**
 * Props of `RadioGroup`. `T` is the type of the value: a union of strings of the app (`'light' | 'dark'`), or
 * `string`. See `RadioGroup`.
 */
export interface RadioGroupProps<T extends string = string>
  extends Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, 'role' | 'name' | 'defaultValue'> {
  /**
   * `RadioGroupLabel` (optional, if `aria-label` or `aria-labelledby` is used), the `RadioButton`s
   * and, last, an optional `RadioGroupSupporting`.
   */
  children?: ReactNode
  /** `name` of the radios, for the form. If missing, one is generated. */
  name?: string | undefined
  /** Selected value (controlled). `null`: none. Its type sets `T`. */
  value?: T | null | undefined
  /** Initially selected value (uncontrolled). It does not set `T`: it has to be one of its values. */
  defaultValue?: NoInfer<T> | undefined
  /** Called when the user picks an option, with its `value` (typed as `T`) and the radio's event. */
  onValueChange?: ((value: T, event: ChangeEvent<HTMLInputElement>) => void) | undefined
  /** Disables all the options. */
  disabled?: boolean | undefined
  /** Requires picking an option to submit the form. */
  required?: boolean | undefined
  /**
   * Error state: `aria-invalid` on the group, the error look on every `RadioButton` inside and the
   * error color on `RadioGroupSupporting`. Put the message in the supporting text. Defaults to `false`.
   */
  error?: boolean | undefined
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
 *
 * Typed value: the group is generic in `T`, the type of the value, which comes from `value` (or from
 * an annotated `onValueChange`); without them it is `string`. `onValueChange` then receives your union,
 * without a cast. The `value` of each `RadioButton` stays a `string` and has to be one of the values of `T`:
 *
 * ```tsx
 * type Theme = 'system' | 'light' | 'dark'
 * const [theme, setTheme] = useState<Theme>('system')
 *
 * <RadioGroup value={theme} onValueChange={setTheme}>
 *   <RadioGroupLabel>Theme</RadioGroupLabel>
 *   <RadioButton value="system">System</RadioButton>
 *   <RadioButton value="light">Light</RadioButton>
 *   <RadioButton value="dark">Dark</RadioButton>
 * </RadioGroup>
 * ```
 *
 * Supporting or error text goes last, in `RadioGroupSupporting`, which describes the group:
 *
 * ```tsx
 * <RadioGroup name="notify" error={!value}>
 *   <RadioGroupLabel>Notifications</RadioGroupLabel>
 *   <RadioButton value="all">Every post</RadioButton>
 *   <RadioButton value="none">Off</RadioButton>
 *   <RadioGroupSupporting>{value ? 'How often we write to you' : 'Pick an option'}</RadioGroupSupporting>
 * </RadioGroup>
 * ```
 *
 * @typeParam T - The type of the value: a union of strings of your app (`'light' | 'dark'`), inferred from
 *   `value` or from an annotated `onValueChange` (never from `defaultValue`).
 */
export function RadioGroup<T extends string = string>({
  children,
  className,
  name: nameProp,
  value: valueProp,
  defaultValue,
  onValueChange,
  disabled = false,
  required = false,
  error = false,
  orientation = 'vertical',
  ref,
  ...props
}: RadioGroupProps<T>) {
  const [supportingId, setSupportingId] = useState<string | undefined>(undefined)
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
      error,
      required,
      setSupportingId,
      onRadioChange(event) {
        if (!controlled) setUncontrolled(event.target.value)
        // El DOM da texto; que el valor de cada radio esté en `T` es el contrato documentado (ADR-0055).
        onValueChange?.(event.target.value as T, event)
      },
    }),
    [name, value, disabled, error, required, controlled, onValueChange],
  )
  const describedBy = [props['aria-describedby'], supportingId].filter(Boolean).join(' ') || undefined

  return (
    <RadioGroupContext value={context}>
      <fieldset
        {...props}
        ref={ref}
        role="radiogroup"
        disabled={disabled}
        aria-orientation={orientation}
        aria-describedby={describedBy}
        aria-invalid={error || props['aria-invalid'] || undefined}
        data-orientation={orientation}
        data-error={error || undefined}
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

export interface RadioGroupSupportingProps extends HTMLAttributes<HTMLDivElement> {
  /** Ref to the `<div>`. */
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * Supporting text below the radios (Body Small). It becomes the group's accessible description
 * (`aria-describedby` on the `<fieldset>`). With `error` on the group it takes the error color: to
 * show the error message, change its content. Goes last.
 */
export function RadioGroupSupporting({ id, className, ...props }: RadioGroupSupportingProps) {
  const ctx = use(RadioGroupContext)
  if (!ctx) throw partOutsideParent('RadioGroupSupporting', 'RadioGroup')
  const { setSupportingId } = ctx
  const generatedId = useId()
  const ownId = id ?? generatedId
  useLayoutEffect(() => {
    setSupportingId(ownId)
    return () => setSupportingId(undefined)
  }, [ownId, setSupportingId])
  return (
    <div {...props} id={ownId} className={className ? `mk-radio-group-supporting ${className}` : 'mk-radio-group-supporting'} />
  )
}
