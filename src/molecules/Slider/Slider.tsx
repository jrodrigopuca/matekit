'use client'
// Molécula interactiva (excepción al ADR-0003, registrada en el ADR-0014). La pista activa depende
// del valor, y con el <input type="range"> nativo no hay forma de reflejarlo en CSS en los tres
// motores: Firefox tiene ::-moz-range-progress, Chrome y WebKit no (comprobado el 2026-11-25). El
// componente guarda el valor (o lo recibe, controlado) y lo pasa al CSS como fracción (--_v2), y
// con él escribe el indicador de valor.
//
// El control se dibuja con elementos propios y el input nativo, invisible, lo cubre entero: el
// teclado (flechas, Re Pág, Av Pág, Inicio y Fin), el arrastre, el clic en la pista, el envío en
// formularios y la accesibilidad (rol slider, valores) son del navegador. Las únicas ayudas: las
// flechas izquierda y derecha en vertical y en RTL, donde los motores no coinciden
// (slider-shared.tsx), y reenfocar el input al soltar el puntero, porque WebKit no lo enfoca con
// un clic (como hace @material/web).

import {
  createContext,
  use,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type InputHTMLAttributes,
  type LabelHTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react'
import type { AccessibleNameProps } from '../../internal/accessible-name.ts'
import { partOutsideParent } from '../../internal/diagnostics.ts'
import { mergeRefs } from '../../internal/merge-refs.ts'
import {
  formatValue,
  handleArrowKeys,
  markPressed,
  markFractions,
  normalizeValue,
  SliderHandle,
  SliderTrack,
  toFraction,
  type SliderFormat,
  type SliderOrientation,
  type SliderSize,
} from './slider-shared.tsx'

type NativeInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'value' | 'defaultValue' | 'min' | 'max' | 'step' | 'size' | 'children' | 'aria-label' | 'aria-labelledby'
>

export interface SliderOwnProps {
  /** Value (controlled). */
  value?: number | undefined
  /** Initial value (uncontrolled). Without it, the midpoint, like the native input. */
  defaultValue?: number | undefined
  /** Called with the new value and the input's event on every change. */
  onValueChange?: ((value: number, event: ChangeEvent<HTMLInputElement>) => void) | undefined
  /** Minimum. Defaults to `0`. */
  min?: number | undefined
  /** Maximum. Defaults to `100`. */
  max?: number | undefined
  /** Step. Defaults to `1`. */
  step?: number | undefined
  /** Material 3 Expressive size: track of 16, 24, 40, 56 or 96. Defaults to `xs`. */
  size?: SliderSize | undefined
  /** `vertical`: the minimum at the bottom. Defaults to `horizontal`. */
  orientation?: SliderOrientation | undefined
  /** The active track goes from the center to the value, with stop dots at both ends. */
  centered?: boolean | undefined
  /** A dot at every step. Meant for few steps (one per item). */
  ticks?: boolean | undefined
  /** Value indicator while pressing, dragging and with keyboard focus. Defaults to `true`. */
  valueIndicator?: boolean | undefined
  /**
   * Text of the value in the indicator and in `aria-valuetext`: a function or an
   * `Intl.NumberFormat`. Without it, the plain number (and no `aria-valuetext`: the screen reader
   * announces the number).
   */
  format?: SliderFormat | undefined
  /**
   * A `SliderLabel`: the visible label above the control, which names it. With it, `className`,
   * `style` and `hidden` go to the outer element that holds the label and the control.
   */
  children?: ReactNode
  /** Ref to the native `<input type="range">`. */
  ref?: Ref<HTMLInputElement> | undefined
}

/** Name of a slider: `label`, `aria-labelledby` or `aria-label`, or a `SliderLabel` child. */
export type SliderNameProps =
  | AccessibleNameProps
  | {
      label?: undefined
      'aria-labelledby'?: string | undefined
      'aria-label'?: string | undefined
      /** A `SliderLabel`, which names the slider. */
      children: ReactNode
    }

export type SliderProps = NativeInputProps & SliderOwnProps & SliderNameProps

// El id del input, para el `<label htmlFor>` de SliderLabel.
const SliderContext = createContext<{ inputId: string } | null>(null)

/**
 * Material 3 Expressive slider on a native, invisible `<input type="range">` that covers the drawn
 * control: keyboard, dragging, forms and screen readers are the browser's.
 *
 * It needs an accessible name: a visible `SliderLabel` child, or `label`, `aria-labelledby` or
 * `aria-label`. The input props (`name`, `disabled`, `onChange`, `onInput`, `id`, `form`…) pass
 * through as they are; `className`, `style` and `hidden` go to the container (with a `SliderLabel`,
 * to the element that holds the label and the control).
 *
 * ```tsx
 * <Slider label="Volume" defaultValue={40} />
 * <Slider defaultValue={40}><SliderLabel>Volume</SliderLabel></Slider>
 * <Slider label="Brightness" value={v} onValueChange={setV} size="md" />
 * <Slider label="Balance" min={-50} max={50} defaultValue={0} centered />
 * <Slider label="Price" step={10} ticks format={new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })} />
 * ```
 */
export function Slider({
  value,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  size = 'xs',
  orientation = 'horizontal',
  centered = false,
  ticks = false,
  valueIndicator = true,
  format,
  label,
  className,
  style,
  hidden,
  children,
  ref,
  onChange,
  onKeyDown,
  onPointerDown,
  disabled,
  ...inputProps
}: SliderProps) {
  const controlled = value !== undefined
  const [inner, setInner] = useState(() => normalizeValue(defaultValue, min, max, step))
  const current = controlled ? normalizeValue(value, min, max, step) : inner
  const inputRef = useRef<HTMLInputElement | null>(null)
  const setInputRef = useMemo(() => mergeRefs(inputRef, ref), [ref])
  const vertical = orientation === 'vertical'
  const generatedId = useId()
  const inputId = inputProps.id ?? generatedId
  const labelled = children !== undefined && children !== null && children !== false

  // No controlado: el input es el dueño del valor. Se lee al montar (por si el saneamiento del
  // navegador difiere del calculado) y después de reiniciar el formulario, que no dispara `input`.
  useEffect(() => {
    const input = inputRef.current
    if (controlled || !input) return
    setInner(input.valueAsNumber)
    const form = input.form
    if (!form) return
    const onReset = () => setTimeout(() => setInner(input.valueAsNumber))
    form.addEventListener('reset', onReset)
    return () => form.removeEventListener('reset', onReset)
  }, [controlled])

  const text = formatValue(current, format)
  const ariaValueText = inputProps['aria-valuetext'] ?? (format ? text : undefined)

  const outer = className ? `${labelled ? 'mk-slider-field' : 'mk-slider'} ${className}` : undefined
  const control = (
    <div
      className={labelled ? 'mk-slider' : (outer ?? 'mk-slider')}
      style={{ ...(labelled ? undefined : style), '--_v2': toFraction(current, min, max) } as CSSProperties}
      hidden={labelled ? undefined : hidden}
      data-size={size}
      data-orientation={orientation}
      data-variant={centered ? 'centered' : 'standard'}
    >
      <SliderTrack
        startSegment={centered}
        marks={markFractions({ min, max, step, ticks, startStop: centered, skipCenter: centered })}
      />
      <input
        {...inputProps}
        id={labelled ? inputId : inputProps.id}
        ref={setInputRef}
        type="range"
        className="mk-slider-input"
        data-thumb="end"
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        aria-label={label ?? inputProps['aria-label']}
        aria-valuetext={ariaValueText}
        aria-orientation={vertical ? 'vertical' : undefined}
        {...(controlled ? { value: String(current) } : { defaultValue: defaultValue === undefined ? undefined : String(defaultValue) })}
        onChange={(event) => {
          onChange?.(event)
          const next = event.currentTarget.valueAsNumber
          if (!controlled) setInner(next)
          onValueChange?.(next, event)
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          handleArrowKeys(event, vertical)
        }}
        onPointerDown={(event) => {
          onPointerDown?.(event)
          markPressed(event)
          const input = event.currentTarget
          // WebKit no enfoca un range con el clic: se enfoca al soltar, como @material/web.
          addEventListener('pointerup', () => input.focus({ preventScroll: true }), { once: true })
        }}
      />
      <SliderHandle label={text} indicator={valueIndicator} />
    </div>
  )
  if (!labelled) return control
  // Con etiqueta, un elemento de afuera la apila sobre el control: dentro del control la cubriría
  // el input invisible (inset: 0) y correría el centro de la pista y el handle.
  return (
    <SliderContext value={{ inputId }}>
      <div className={outer ?? 'mk-slider-field'} style={style} hidden={hidden} data-orientation={orientation}>
        {children}
        {control}
      </div>
    </SliderContext>
  )
}

export interface SliderLabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  /** Ref to the `<label>`. */
  ref?: Ref<HTMLLabelElement> | undefined
}

/**
 * Visible label of a `Slider`, above the control (Body Medium, `on-surface-variant`, like
 * `RadioGroupLabel`): a `<label>` associated with the native input, so it names the slider (and a
 * click on it focuses the slider, except in Safari, which does not focus a range on click). Goes as the
 * child of `Slider`.
 */
export function SliderLabel({ className, htmlFor, ...props }: SliderLabelProps) {
  const ctx = use(SliderContext)
  if (!ctx) throw partOutsideParent('SliderLabel', 'Slider')
  return (
    <label {...props} htmlFor={htmlFor ?? ctx.inputId} className={className ? `mk-slider-label ${className}` : 'mk-slider-label'} />
  )
}
