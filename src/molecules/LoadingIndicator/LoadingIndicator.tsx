// Molécula universal (ADR-0003): sin estado, efectos, contexto ni eventos; no lleva 'use client'.
// La animación es SVG nativo (SMIL: <animate> y <animateTransform>), que corre sin JavaScript.
//
// Vive en molecules/ y no en atoms/: como Badge, tiene significado propio (es un progressbar con
// nombre) y no es una primitiva para armar otros componentes, aunque se pueda usar dentro de uno.
//
// Los contornos y los tiempos se calculan al compilar (pnpm shapes, ADR-0011) con la portación
// de Morph de scripts/lib/shapes/ y están en loading-indicator-data.ts. Cómo se reparte la
// animación (todo en un mismo reloj de SVG, así svg.setCurrentTime() la controla entera):
// - un grupo gira una vuelta lineal cada 4666 ms;
// - otro gira 90° en cada cambio de forma, con el resorte, sumándose (accumulate="sum");
// - un <path> por transición (las 7 tienen estructuras de comandos distintas): cada uno anima su
//   contorno y se hace visible solo durante su cambio y la espera previa.

import type { CSSProperties, HTMLAttributes, Ref } from 'react'
import type { AccessibleNameProps } from '../../internal/accessible-name.ts'
import { clampProgress, determinatePathData, determinateRotation } from './determinate.ts'
import {
  CYCLE_MS,
  GLOBAL_ROTATION_MS,
  MORPH_MS,
  MORPH_ROTATION,
  SHAPE_KEY_SPLINES,
  SHAPE_KEY_TIMES,
  STEPS,
  TRANSITIONS,
  VIEW_BOX,
  VISIBILITY_KEY_TIMES,
} from './loading-indicator-data.ts'

/**
 * The accessible name is required (ARIA requires it on a `progressbar` and the indicator has no
 * visible text): `label` (becomes `aria-label`), `aria-labelledby` (the id of a visible label) or
 * `aria-label`. TypeScript requires at least one (AccessibleNameProps).
 */
export type LoadingIndicatorProps = Omit<HTMLAttributes<HTMLSpanElement>, 'aria-label' | 'aria-labelledby' | 'role' | 'children'> &
  AccessibleNameProps & {
  /**
   * With a container: a `primary-container` circle with the shape in `on-primary-container`.
   * Defaults to `false`.
   */
  contained?: boolean | undefined
  /**
   * Progress from 0 to 1 (clamped outside that range). Without `value`, the indicator is
   * indeterminate: it spins and changes shape on its own. With `value`, it is determinate: it goes
   * from the circle to the SoftBurst shape and turns half a revolution as it advances.
   */
  value?: number | undefined
  /**
   * Size of the square, in px or any CSS length; the shape scales with it and keeps the kit's
   * proportion (38 of 48). It sets `--mk-loading-indicator-size` on the element; without it, the
   * variable inherited from a container, or 48 px.
   */
  size?: number | string | undefined
  /** Ref to the `<span>` with `role="progressbar"`. */
  ref?: Ref<HTMLSpanElement> | undefined
}

const repeat = { repeatCount: 'indefinite' } as const

/**
 * Material 3 Expressive loading indicator: a shape that spins and morphs through seven shapes
 * (indeterminate) or advances with `value` (determinate). It measures 48 × 48; `size` (or the
 * inherited `--mk-loading-indicator-size`) changes it and the shape scales, as `Modifier.size` does
 * in Compose (a 32 px one next to a 32 px avatar, for a typing indicator).
 *
 * With reduced motion (`prefers-reduced-motion: reduce`), the indeterminate one stays still on
 * the first shape, pulsing in opacity (the same activity signal as the indeterminate progress
 * indicators); the determinate one stays still.
 *
 * ```tsx
 * <LoadingIndicator label="Loading messages" />
 * <LoadingIndicator contained label="Refreshing" />
 * <LoadingIndicator value={0.4} label="Uploading photo" />
 * <LoadingIndicator size={32} label="Ana is typing" />
 * ```
 */
export function LoadingIndicator({
  label,
  'aria-label': ariaLabel,
  contained,
  value,
  size,
  className,
  style,
  ...props
}: LoadingIndicatorProps) {
  const progress = value === undefined ? undefined : clampProgress(value)
  const sized: CSSProperties | undefined =
    size === undefined
      ? style
      : ({ ...style, '--mk-loading-indicator-size': typeof size === 'number' ? `${size}px` : size } as CSSProperties)
  return (
    <span
      {...props}
      role="progressbar"
      aria-label={label ?? ariaLabel}
      // Indeterminado: sin aria-valuenow (WAI-ARIA, rol progressbar). Determinado: de 0 a 100,
      // que los lectores de pantalla anuncian como porcentaje.
      {...(progress === undefined
        ? {}
        : { 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.round(progress * 100) })}
      className={className ? `mk-loading-indicator ${className}` : 'mk-loading-indicator'}
      style={sized}
      data-contained={contained ? '' : undefined}
    >
      <svg className="mk-loading-indicator-svg" viewBox={VIEW_BOX} aria-hidden="true" focusable="false">
        {progress === undefined ? (
          <>
            <g className="mk-loading-indicator-motion">
              <animateTransform attributeName="transform" type="rotate" values="0;360" dur={`${GLOBAL_ROTATION_MS}ms`} {...repeat} />
              <g>
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  values={MORPH_ROTATION.values}
                  keyTimes={MORPH_ROTATION.keyTimes}
                  keySplines={MORPH_ROTATION.keySplines}
                  calcMode="spline"
                  accumulate="sum"
                  dur={`${MORPH_MS}ms`}
                  {...repeat}
                />
                {TRANSITIONS.map((t) => (
                  <path key={t.begin} className="mk-loading-indicator-shape">
                    <animate
                      attributeName="d"
                      values={t.values}
                      keyTimes={SHAPE_KEY_TIMES}
                      keySplines={SHAPE_KEY_SPLINES}
                      calcMode="spline"
                      begin={t.begin}
                      dur={`${CYCLE_MS}ms`}
                      {...repeat}
                    />
                    <animate
                      attributeName="visibility"
                      values="visible;hidden;visible"
                      keyTimes={VISIBILITY_KEY_TIMES}
                      calcMode="discrete"
                      begin={t.begin}
                      dur={`${CYCLE_MS}ms`}
                      {...repeat}
                    />
                  </path>
                ))}
              </g>
            </g>
            <path className="mk-loading-indicator-still" d={STEPS[0]} />
          </>
        ) : (
          <path d={determinatePathData(progress)} transform={`rotate(${determinateRotation(progress)})`} />
        )}
      </svg>
    </span>
  )
}
