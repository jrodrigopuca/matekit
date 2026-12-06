'use client'
// Molécula interactiva (ADR-0003): la etiqueta, el input y el texto de ayuda son partes
// separadas (ADR-0002) que tienen que compartir ids para la asociación accesible
// (<label htmlFor> ↔ input y aria-describedby ↔ texto de ayuda). Esos ids viajan por
// contexto de React, que solo existe en el cliente.
//
// Lo visual no depende de JavaScript: la etiqueta flotante, los estados (hover, foco, error,
// deshabilitado) y el corte del borde del outlined se resuelven en text-field.css. Las partes
// sin ids (TextFieldLeading, TextFieldTrailing) son universales y están en TextFieldSlots.tsx.
//
// Errores de validación del navegador (ADR-0054): el input o el textarea reciben el `invalid`
// (src/internal/native-validation.ts) y guardan el `validationMessage` en el contenedor, que pinta el error
// y lo pone en TextFieldSupporting o, sin ella, en una línea de ayuda propia. El `error` de la app gana.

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
  type FormEvent,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type LabelHTMLAttributes,
  type ChangeEvent,
  type ReactNode,
  type Ref,
  type RefObject,
  type TextareaHTMLAttributes,
} from 'react'
import { StateLayer } from '../../atoms/StateLayer/StateLayer.tsx'
import { mkWarn, partOutsideParent } from '../../internal/diagnostics.ts'
import { hasAccessibleName } from '../../internal/accessible-name.ts'
import { isDevelopment } from '../../internal/dev.ts'
import { mergeRefs } from '../../internal/merge-refs.ts'
import { useNativeValidation } from '../../internal/native-validation.ts'

export type TextFieldVariant = 'filled' | 'outlined'

interface TextFieldContextValue {
  variant: TextFieldVariant
  // En error: el de la app o el del navegador.
  error: boolean
  disabled: boolean
  inputId: string
  supportingId: string | undefined
  setCustomInputId: (id: string | undefined) => void
  setSupportingId: (id: string | undefined) => void
  // El error del navegador (ADR-0054): `nativeError` es el estado que guarda el control; `nativeMessage`, el
  // texto que muestra la ayuda (null con el `error` de la app, que gana).
  nativeError: string | null
  setNativeError: (message: string | null) => void
  nativeMessage: string | null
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
  /**
   * Error state set by the app: error colors and `aria-invalid` on the input, with your message in
   * `TextFieldSupporting`. It wins over the browser's validation message, which the field shows on its own
   * after a failed form submission.
   */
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
 *
 * **Validation:** the input's native constraints (`required`, `type="email"`, `pattern`, `minLength`,
 * `setCustomValidity`…) are shown in the field, not in the browser's bubble, as in material-web. When the form
 * is submitted (or `reportValidity()` is called) and the input is invalid, the field takes the error colors and
 * `aria-invalid`, its supporting text shows the browser's `validationMessage` (in a supporting line of its own
 * if there is no `TextFieldSupporting`), and the first invalid field of the form gets focus. From then on the
 * input is checked again as it changes: once valid, the error goes away. `form.reset()` clears it, and
 * nothing is marked before the first submission. Your own `error` wins, with your supporting text.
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
  const [nativeError, setNativeError] = useState<string | null>(null)
  const inputId = customInputId ?? `${generatedId}input`
  const nativeMessage = error ? null : nativeError
  // Sin TextFieldSupporting, el mensaje del navegador va en una línea de ayuda propia.
  const errorLineId = nativeMessage !== null && supportingId === undefined ? `${generatedId}error` : undefined
  const inError = error || nativeError !== null

  const ctx = useMemo<TextFieldContextValue>(
    () => ({
      variant,
      error: inError,
      disabled,
      inputId,
      supportingId: supportingId ?? errorLineId,
      setCustomInputId,
      setSupportingId,
      nativeError,
      setNativeError,
      nativeMessage,
    }),
    [variant, inError, disabled, inputId, supportingId, errorLineId, nativeError, nativeMessage],
  )

  return (
    <TextFieldContext value={ctx}>
      <div
        {...props}
        ref={ref}
        className={cx('mk-text-field', className)}
        data-variant={variant}
        data-error={inError || undefined}
      >
        {/* Fondo, capa de estado e indicador (filled) o borde sin etiqueta (outlined). */}
        <span className="mk-text-field-container" aria-hidden="true">
          <StateLayer />
        </span>
        {children}
        {errorLineId !== undefined && (
          <div id={errorLineId} className="mk-text-field-supporting">
            {nativeMessage}
          </div>
        )}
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
  return [setRef, own] as const
}

// El error del navegador del input o el textarea (ADR-0054), guardado en el contenedor. Devuelve los
// manejadores del control: `onInvalid` y `onChange` (que vuelve a validar después del de la app).
function useFieldValidation<T extends HTMLInputElement | HTMLTextAreaElement>(
  ctx: TextFieldContextValue,
  own: RefObject<T | null>,
  props: { onInvalid?: ((event: FormEvent<T>) => void) | undefined; onChange?: ((event: ChangeEvent<T>) => void) | undefined; form?: string | undefined },
) {
  const { handleInvalid, revalidate } = useNativeValidation(own, {
    onInvalid: props.onInvalid,
    form: props.form,
    state: [ctx.nativeError, ctx.setNativeError],
  })
  const { onChange } = props
  return {
    onInvalid: handleInvalid,
    onChange: (event: ChangeEvent<T>) => {
      onChange?.(event)
      revalidate()
    },
  }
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
 *
 * Its native validation is shown in the field instead of the browser's bubble (see `TextField`); your
 * `onInvalid` still receives the `invalid` event.
 */
export function TextFieldInput({ id, className, placeholder, ref, ...props }: TextFieldInputProps) {
  const ctx = useInputId(id, 'TextFieldInput')
  const [setRef, own] = useFieldName('TextFieldInput', ref)
  const validation = useFieldValidation(ctx, own, props)
  return (
    <input
      {...props}
      {...validation}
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
 * placeholder, accessible association and validation rules as `TextFieldInput`.
 *
 * ```tsx
 * <TextField>
 *   <TextFieldTextarea aria-label="Message" placeholder="Message" rows={1} maxRows={5} />
 * </TextField>
 * ```
 */
export function TextFieldTextarea({ id, className, placeholder, maxRows, style, ref, ...props }: TextFieldTextareaProps) {
  const ctx = useInputId(id, 'TextFieldTextarea')
  const [setRef, own] = useFieldName('TextFieldTextarea', ref)
  const validation = useFieldValidation(ctx, own, props)
  return (
    <textarea
      {...props}
      {...validation}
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
 * (`aria-describedby`). In error it takes the error color: to show your error message (with `error` on
 * the `TextField`), change its content. After a failed form submission it shows the browser's
 * `validationMessage` instead, until the input is valid again (unless the `TextField` has `error`).
 */
export function TextFieldSupporting({ id, className, children, ...props }: TextFieldSupportingProps) {
  const { setSupportingId, nativeMessage } = useTextField('TextFieldSupporting')
  const generatedId = useId()
  const ownId = id ?? generatedId
  useLayoutEffect(() => {
    setSupportingId(ownId)
    return () => setSupportingId(undefined)
  }, [ownId, setSupportingId])
  return (
    <div {...props} id={ownId} className={cx('mk-text-field-supporting', className)}>
      {nativeMessage ?? children}
    </div>
  )
}
