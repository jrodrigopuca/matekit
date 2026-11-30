'use client'
// Molécula interactiva (ADR-0003, ADR-0048): el grupo reparte por contexto el error a sus casillas y
// recibe de CheckboxGroupSupporting el id de su descripción (aria-describedby), como TextField; el
// contexto solo existe en el cliente. Es un <fieldset> como RadioGroup (ADR-0012): `disabled`
// deshabilita todas las casillas de adentro en HTML (también las que no leen el contexto) y el
// <legend> (CheckboxGroupLabel) le da el nombre. El rol es el implícito de <fieldset>, `group`.
//
// El grupo no guarda los valores elegidos: cada Checkbox sigue siendo dueño de su `checked` (como
// en un formulario HTML con casillas del mismo `name`). Lo que hallaba mk-mail era el título, la
// ayuda y el error del conjunto.

import {
  createContext,
  use,
  useId,
  useLayoutEffect,
  useMemo,
  useState,
  type FieldsetHTMLAttributes,
  type HTMLAttributes,
  type Ref,
} from 'react'
import { partOutsideParent } from '../../internal/diagnostics.ts'

export type CheckboxGroupOrientation = 'vertical' | 'horizontal'

interface CheckboxGroupContextValue {
  error: boolean
  setSupportingId: (id: string | undefined) => void
}

const CheckboxGroupContext = createContext<CheckboxGroupContextValue | null>(null)

// Contexto del grupo para Checkbox (no se exporta desde el índice).
export const useCheckboxGroupContext = (): CheckboxGroupContextValue | null => use(CheckboxGroupContext)

export interface CheckboxGroupProps extends FieldsetHTMLAttributes<HTMLFieldSetElement> {
  /**
   * Error state: every `Checkbox` inside takes the error look and `aria-invalid` (unless it sets its
   * own `error`), and `CheckboxGroupSupporting` the error color. Put the message in the supporting
   * text.
   */
  error?: boolean | undefined
  /** Disables every checkbox inside (the native `disabled` of the `<fieldset>`). */
  disabled?: boolean | undefined
  /** Layout of the checkboxes: a column or a row that wraps. Defaults to `vertical`. */
  orientation?: CheckboxGroupOrientation | undefined
  /** Ref to the `<fieldset>`. */
  ref?: Ref<HTMLFieldSetElement> | undefined
}

/**
 * A titled group of checkboxes with supporting or error text: a `<fieldset>` (role `group`) named by
 * its `CheckboxGroupLabel` and described by its `CheckboxGroupSupporting`. Each `Checkbox` keeps its
 * own `checked`, `name` and `value`; the group adds the title, the description, `error` and
 * `disabled`.
 *
 * ```tsx
 * <CheckboxGroup error={none}>
 *   <CheckboxGroupLabel>Accounts that notify</CheckboxGroupLabel>
 *   <Checkbox name="accounts" value="work" defaultChecked>Work</Checkbox>
 *   <Checkbox name="accounts" value="home">Home</Checkbox>
 *   <CheckboxGroupSupporting>{none ? 'Pick at least one account' : 'Where new mail alerts come from'}</CheckboxGroupSupporting>
 * </CheckboxGroup>
 * ```
 *
 * It needs a name: `CheckboxGroupLabel` as the first child, or `aria-label` / `aria-labelledby`.
 */
export function CheckboxGroup({
  error = false,
  disabled,
  orientation = 'vertical',
  className,
  children,
  ref,
  ...props
}: CheckboxGroupProps) {
  const [supportingId, setSupportingId] = useState<string | undefined>(undefined)
  const ctx = useMemo<CheckboxGroupContextValue>(() => ({ error, setSupportingId }), [error])
  const describedBy = [props['aria-describedby'], supportingId].filter(Boolean).join(' ') || undefined
  return (
    <CheckboxGroupContext value={ctx}>
      <fieldset
        {...props}
        ref={ref}
        disabled={disabled}
        aria-describedby={describedBy}
        data-orientation={orientation}
        data-error={error || undefined}
        className={className ? `mk-checkbox-group ${className}` : 'mk-checkbox-group'}
      >
        {children}
      </fieldset>
    </CheckboxGroupContext>
  )
}

export interface CheckboxGroupLabelProps extends HTMLAttributes<HTMLLegendElement> {
  /** Ref to the `<legend>`. */
  ref?: Ref<HTMLLegendElement> | undefined
}

/** Visible title of the group: a `<legend>`, which gives the `CheckboxGroup` its accessible name. Goes first. */
export function CheckboxGroupLabel({ className, ...props }: CheckboxGroupLabelProps) {
  return <legend {...props} className={className ? `mk-checkbox-group-label ${className}` : 'mk-checkbox-group-label'} />
}

export interface CheckboxGroupSupportingProps extends HTMLAttributes<HTMLDivElement> {
  /** Ref to the `<div>`. */
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * Supporting text below the checkboxes (Body Small). It becomes the group's accessible description
 * (`aria-describedby` on the `<fieldset>`). With `error` on the group it takes the error color: to
 * show the error message, change its content. Goes last.
 */
export function CheckboxGroupSupporting({ id, className, ...props }: CheckboxGroupSupportingProps) {
  const ctx = use(CheckboxGroupContext)
  if (!ctx) throw partOutsideParent('CheckboxGroupSupporting', 'CheckboxGroup')
  const { setSupportingId } = ctx
  const generatedId = useId()
  const ownId = id ?? generatedId
  useLayoutEffect(() => {
    setSupportingId(ownId)
    return () => setSupportingId(undefined)
  }, [ownId, setSupportingId])
  return (
    <div {...props} id={ownId} className={className ? `mk-checkbox-group-supporting ${className}` : 'mk-checkbox-group-supporting'} />
  )
}
