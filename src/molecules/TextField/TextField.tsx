'use client'
// Molécula interactiva (ADR-0003): la etiqueta, el input y el texto de ayuda son partes
// separadas (ADR-0002) que tienen que compartir ids para la asociación accesible
// (<label htmlFor> ↔ input y aria-describedby ↔ texto de ayuda). Esos ids viajan por
// contexto de React, que solo existe en el cliente.
//
// Lo visual no depende de JavaScript: la etiqueta flotante, los estados (hover, foco, error,
// deshabilitado) y el corte del borde del outlined se resuelven en text-field.css. Las partes
// sin ids (TextFieldLeading, TextFieldTrailing) son universales y están en TextFieldSlots.tsx.

import {
  createContext,
  use,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type LabelHTMLAttributes,
  type ReactNode,
  type Ref,
  type TextareaHTMLAttributes,
} from 'react'
import { StateLayer } from '../../atoms/StateLayer/StateLayer.tsx'
import { mkWarn, partOutsideParent } from '../../internal/diagnostics.ts'
import { hasAccessibleName } from '../../internal/accessible-name.ts'
import { isDevelopment } from '../../internal/dev.ts'
import { mergeRefs } from '../../internal/merge-refs.ts'

export type TextFieldVariant = 'filled' | 'outlined'

interface TextFieldContextValue {
  variant: TextFieldVariant
  error: boolean
  disabled: boolean
  inputId: string
  supportingId: string | undefined
  setCustomInputId: (id: string | undefined) => void
  setSupportingId: (id: string | undefined) => void
}

const TextFieldContext = createContext<TextFieldContextValue | null>(null)

function useTextField(part: string): TextFieldContextValue {
  const ctx = use(TextFieldContext)
  if (!ctx) throw partOutsideParent(part, 'TextField')
  return ctx
}

const cx = (base: string, extra: string | undefined) => (extra ? `${base} ${extra}` : base)

export interface TextFieldProps extends HTMLAttributes<HTMLDivElement> {
  /** `filled` (with a background and a bottom indicator) or `outlined` (with a border). Defaults to `filled`. */
  variant?: TextFieldVariant | undefined
  /** Error state: error colors and `aria-invalid` on the input. */
  error?: boolean | undefined
  /** Disables the input. `disabled` can also be passed to the `TextFieldInput`. */
  disabled?: boolean | undefined
  /** Ref to the container. For the input, use `ref` on `TextFieldInput`. */
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * Material 3 text field, built by composition. The parts go as direct children (the container is
 * a grid that places them by class, in any order):
 *
 * ```tsx
 * <TextField variant="outlined" error={!!err}>
 *   <TextFieldLeading><SearchIcon /></TextFieldLeading>
 *   <TextFieldLabel>Search</TextFieldLabel>
 *   <TextFieldInput value={q} onChange={(e) => setQ(e.target.value)} />
 *   <TextFieldTrailing><IconButton label="Clear"><CancelIcon /></IconButton></TextFieldTrailing>
 *   <TextFieldSupporting>{err ?? 'At least 3 letters'}</TextFieldSupporting>
 * </TextField>
 * ```
 *
 * The label is associated with the input and the supporting text becomes its description without
 * passing ids; if you pass them (`id` on `TextFieldInput` or `TextFieldSupporting`), they are kept.
 * `className` and `style` go to the container; the default width is 280 px (the kit's), with
 * `max-width: 100%`. In a form it usually looks better full width (`width: 100%`). Inside a CSS
 * grid, the implicit column takes the minimum width of its content (the 280 px) even if the
 * container is narrower: use `grid-template-columns: minmax(0, 1fr)` on the grid so the field
 * shrinks.
 */
export function TextField({
  variant = 'filled',
  error = false,
  disabled = false,
  className,
  children,
  ref,
  ...props
}: TextFieldProps) {
  const generatedId = useId()
  const [customInputId, setCustomInputId] = useState<string | undefined>(undefined)
  const [supportingId, setSupportingId] = useState<string | undefined>(undefined)
  const inputId = customInputId ?? `${generatedId}input`

  const ctx = useMemo<TextFieldContextValue>(
    () => ({ variant, error, disabled, inputId, supportingId, setCustomInputId, setSupportingId }),
    [variant, error, disabled, inputId, supportingId],
  )

  return (
    <TextFieldContext value={ctx}>
      <div
        {...props}
        ref={ref}
        className={cx('mk-text-field', className)}
        data-variant={variant}
        data-error={error || undefined}
      >
        {/* Fondo, capa de estado e indicador (filled) o borde sin etiqueta (outlined). */}
        <span className="mk-text-field-container" aria-hidden="true">
          <StateLayer />
        </span>
        {children}
      </div>
    </TextFieldContext>
  )
}

export interface TextFieldLabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  /** The label text. In the outlined field it is repeated, hidden, to open the border's notch. */
  children?: ReactNode
}

/**
 * Label of the field: at rest it takes the place of the text (Body Large) and floats up (Body
 * Small) with focus or a value. It is a `<label>` associated with the input.
 *
 * In the outlined field it also draws the border (a `<fieldset>` with a `<legend>`, hidden from
 * screen readers): the `<legend>` holds an invisible copy of the text and the browser cuts the
 * border to its size. So the content should be text only.
 */
export function TextFieldLabel({ className, htmlFor, children, ...props }: TextFieldLabelProps) {
  const { inputId, variant } = useTextField('TextFieldLabel')
  return (
    <>
      <label {...props} htmlFor={htmlFor ?? inputId} className={cx('mk-text-field-label', className)}>
        {children}
      </label>
      {variant === 'outlined' && (
        <fieldset className="mk-text-field-outline" aria-hidden="true">
          <legend className="mk-text-field-notch">
            <span>{children}</span>
          </legend>
        </fieldset>
      )}
    </>
  )
}

// Registra un id propio del input para que la etiqueta lo use.
function useInputId(id: string | undefined, part: string) {
  const ctx = useTextField(part)
  const { setCustomInputId } = ctx
  useLayoutEffect(() => {
    if (id === undefined) return
    setCustomInputId(id)
    return () => setCustomInputId(undefined)
  }, [id, setCustomInputId])
  return ctx
}

// El `<input>` o `<textarea>` sin nombre accesible (MK_FIELD_UNNAMED): sin `TextFieldLabel`, un
// `<label>` propio, `aria-label` ni `aria-labelledby`, el lector anuncia solo "edit text". Se mide en
// el DOM un cuadro después de montar (la etiqueta apunta a un id que puede registrarse en un efecto),
// una vez por instancia. Devuelve la `ref` del campo combinada con la de la app.
function useFieldName<T extends HTMLInputElement | HTMLTextAreaElement>(part: string, ref: Ref<T> | undefined) {
  const own = useRef<T | null>(null)
  const setRef = useMemo(() => mergeRefs<T>(own, ref), [ref])
  const warned = useRef({})
  useEffect(() => {
    if (!isDevelopment()) return
    const frame = requestAnimationFrame(() => {
      const field = own.current
      if (!field?.isConnected || hasAccessibleName(field)) return
      mkWarn(
        'MK_FIELD_UNNAMED',
        {
          component: part,
          problem: 'the field has no accessible name, so a screen reader announces only its role; a placeholder is not a label',
          fix: `add a <TextFieldLabel> to the TextField (<TextFieldLabel>Email</TextFieldLabel>), or pass aria-label or aria-labelledby to the <${part}>`,
        },
        undefined,
        { once: warned.current },
      )
    })
    return () => cancelAnimationFrame(frame)
  }, [part])
  return setRef
}

const describedBy = (own: string | undefined, supporting: string | undefined) =>
  [own, supporting].filter(Boolean).join(' ') || undefined

export interface TextFieldInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'children'> {
  /** Ref to the native `<input>`. */
  ref?: Ref<HTMLInputElement> | undefined
}

/**
 * The field's native `<input>`. It accepts all its props (`type`, `value`, `defaultValue`,
 * `onChange`, `name`, `required`, `maxLength`, `autoComplete`…) and `ref`.
 *
 * Its accessible name comes from `TextFieldLabel`; without one, pass `aria-label` or
 * `aria-labelledby` (a `placeholder` is not a name). Development builds warn when it ends up
 * unnamed (`MK_FIELD_UNNAMED`).
 *
 * Without a `placeholder`, a one-space one is used: the floating label needs it to know, with
 * `:placeholder-shown`, whether the field is empty. Your own `placeholder` shows only once the
 * label has floated (with focus), as in Material 3.
 */
export function TextFieldInput({ id, className, placeholder, ref, ...props }: TextFieldInputProps) {
  const ctx = useInputId(id, 'TextFieldInput')
  const setRef = useFieldName('TextFieldInput', ref)
  return (
    <input
      {...props}
      ref={setRef}
      id={id ?? ctx.inputId}
      className={cx('mk-text-field-input', className)}
      placeholder={placeholder || ' '}
      disabled={ctx.disabled || props.disabled}
      aria-invalid={ctx.error || props['aria-invalid'] || undefined}
      aria-describedby={describedBy(props['aria-describedby'], ctx.supportingId)}
    />
  )
}

export interface TextFieldTextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'children'> {
  /**
   * Grows with its content from `rows` lines up to this many, then scrolls (CSS
   * `field-sizing: content`, no script: also right in the server HTML). In a browser without
   * `field-sizing`, it keeps the height of `rows` and scrolls.
   */
  maxRows?: number | undefined
  /** Ref to the native `<textarea>`. */
  ref?: Ref<HTMLTextAreaElement> | undefined
}

/**
 * Multi-line variant: a native `<textarea>` instead of the input. Its height is `rows` lines
 * (defaults to 2); with `maxRows` it grows with the text up to that many lines. Same label,
 * placeholder and accessible association rules as `TextFieldInput`.
 *
 * ```tsx
 * <TextField>
 *   <TextFieldTextarea aria-label="Message" placeholder="Message" rows={1} maxRows={5} />
 * </TextField>
 * ```
 */
export function TextFieldTextarea({ id, className, placeholder, maxRows, style, ref, ...props }: TextFieldTextareaProps) {
  const ctx = useInputId(id, 'TextFieldTextarea')
  const setRef = useFieldName('TextFieldTextarea', ref)
  return (
    <textarea
      {...props}
      ref={setRef}
      id={id ?? ctx.inputId}
      className={cx('mk-text-field-input mk-text-field-textarea', className)}
      data-max-rows={maxRows}
      style={
        maxRows === undefined
          ? style
          : ({ ...style, '--_min-rows': props.rows ?? 2, '--_max-rows': Math.max(maxRows, props.rows ?? 2) } as CSSProperties)
      }
      placeholder={placeholder || ' '}
      disabled={ctx.disabled || props.disabled}
      aria-invalid={ctx.error || props['aria-invalid'] || undefined}
      aria-describedby={describedBy(props['aria-describedby'], ctx.supportingId)}
    />
  )
}

export interface TextFieldSupportingProps extends HTMLAttributes<HTMLDivElement> {}

/**
 * Supporting text below the field (Body Small). It becomes the input's accessible description
 * (`aria-describedby`). In error it takes the error color: to show the error message, change its
 * content.
 */
export function TextFieldSupporting({ id, className, ...props }: TextFieldSupportingProps) {
  const { setSupportingId } = useTextField('TextFieldSupporting')
  const generatedId = useId()
  const ownId = id ?? generatedId
  useLayoutEffect(() => {
    setSupportingId(ownId)
    return () => setSupportingId(undefined)
  }, [ownId, setSupportingId])
  return <div {...props} id={ownId} className={cx('mk-text-field-supporting', className)} />
}
