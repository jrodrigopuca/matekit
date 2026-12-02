// Molécula universal (ADR-0003): sin estado, efectos, contexto ni eventos; no lleva 'use client'.
// Todo el dibujo y la animación es CSS sobre un SVG y tres tramos de pista:
// - el ancho no se mide con JavaScript: el lienzo es un contenedor de consultas
//   (container-type: inline-size) y las posiciones se calculan en CSS con 100cqw, así la onda
//   conserva su longitud de onda en px con cualquier ancho;
// - cada tramo del indicador es un guion (stroke-dasharray) de un trazado largo precalculado, con
//   extremos redondos de verdad, como el getSegment de Compose;
// - la amplitud se anima con scaleY sobre el trazado y vector-effect: non-scaling-stroke, que
//   conserva el grosor (la propiedad CSS `d` no existe en WebKit);
// - los indeterminados y el desplazamiento de la onda son @keyframes sobre propiedades
//   registradas con @property.
// Detalle y fuentes en linear-progress-indicator.css y progress.ts.
//
// `timeline="scroll"` (M37, actualización del ADR-0013): el valor lo anima CSS con una línea de tiempo de
// desplazamiento (scroll(nearest block)), sin JavaScript ni un render por evento. Así el valor no está en
// el DOM y aria-valuenow no puede seguirlo: el indicador es decorativo (aria-hidden, sin rol ni nombre).
// La posición de lectura ya la expone el contenedor que se desplaza; un progressbar sin valor se
// anunciaría como indeterminado ("ocupado"), que es falso.

import type { CSSProperties, HTMLAttributes, Ref } from 'react'
import type { AccessibleNameProps } from '../../internal/accessible-name.ts'
import {
  LINEAR_FLAT_PATH,
  LINEAR_WAVELENGTH,
  clampProgress,
  hasWave,
  linearWavePath,
  progressAria,
  type ProgressIndicatorThickness,
} from './progress.ts'

/** What a decorative indicator follows instead of `value`: `scroll`, the nearest scrolling ancestor. */
export type LinearProgressIndicatorTimeline = 'scroll'

type LinearProgressIndicatorBaseProps = Omit<HTMLAttributes<HTMLDivElement>, 'aria-label' | 'aria-labelledby' | 'role' | 'children'> & {
  /**
   * Material 3 Expressive wave. In the determinate indicator it shows between 10 % and 95 %
   * (outside that range the indicator flattens) and moves one wavelength per second. Defaults
   * to `false`.
   */
  wavy?: boolean | undefined
  /** Thickness of the indicator and the track, in px: 4 or 8. Defaults to `4`. */
  thickness?: ProgressIndicatorThickness | undefined
  /** Ref to the `<div>` (with `role="progressbar"`, unless `timeline` makes it decorative). */
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * The accessible name is required (ARIA requires it on a `progressbar` and the indicator has no
 * visible text): `label` (becomes `aria-label`), `aria-labelledby` (the id of a visible label) or
 * `aria-label`. TypeScript requires at least one (AccessibleNameProps). With `timeline` the indicator
 * is decorative and takes no name.
 */
export type LinearProgressIndicatorProps = LinearProgressIndicatorBaseProps &
  (
    | (AccessibleNameProps & {
        /**
         * Progress from 0 to 1 (clamped outside that range). Without `value`, the indicator is
         * indeterminate. Changes animate (500 ms linear, Compose's recommendation for the Expressive
         * indicators), except with reduced motion.
         */
        value?: number | undefined
        timeline?: undefined
      })
    | {
        /**
         * Follows the scroll of the nearest scrolling ancestor (the page if there is none) with CSS
         * only (`animation-timeline: scroll()`), from 0 at the top to 1 at the end, with no JavaScript
         * and no render per scroll event: a reading progress. The indicator is then **decorative**:
         * `aria-hidden`, without the `progressbar` role or a name, because its value is not in the DOM
         * (the scrolling container already exposes the position). It keeps following the scroll with
         * reduced motion (the person scrolling moves it); the wave stays still. `value` is then only the
         * fallback for browsers without scroll-driven animations; without it, the indicator is hidden there.
         */
        timeline: LinearProgressIndicatorTimeline
        /**
         * With `timeline`: the value shown where the browser has no scroll-driven animations (pass the
         * one your own scroll listener computes). Without it, the indicator is hidden there
         * (`visibility: hidden`, it keeps its height).
         */
        value?: number | undefined
        label?: undefined
        'aria-label'?: undefined
        'aria-labelledby'?: undefined
      }
  )

const WAVE_PATHS = {
  determinate: linearWavePath(LINEAR_WAVELENGTH.determinate),
  indeterminate: linearWavePath(LINEAR_WAVELENGTH.indeterminate),
}

/**
 * Material 3 (Expressive) linear progress indicator: `secondary-container` track, `primary`
 * indicator with round ends, a gap of 4 between them and, when determinate, a stop dot at the end
 * of the track. It takes the width of its container (in a flex row, give it `flex: 1` or a
 * width); the height comes from the thickness (4 or 8, and 10 or 14 with the wave). It follows the
 * text direction (in RTL it advances from right to left).
 *
 * With reduced motion, the wave does not move, value changes do not animate and the indeterminate
 * indicator stays still, pulsing (opacity).
 *
 * ```tsx
 * <LinearProgressIndicator label="Uploading photo" value={0.4} />
 * <LinearProgressIndicator label="Loading" wavy />
 * <LinearProgressIndicator label="Copying" value={progress} wavy thickness={8} />
 * ```
 *
 * A reading progress that follows the scroll with CSS only, stuck under a `TopAppBar` (decorative):
 *
 * ```tsx
 * <div style={{ position: 'sticky', insetBlockStart: 'var(--mk-top-app-bar-collapsed-height, 0px)', zIndex: 1 }}>
 *   <LinearProgressIndicator timeline="scroll" />
 * </div>
 * ```
 */
export function LinearProgressIndicator({
  label,
  'aria-label': ariaLabel,
  value,
  timeline,
  wavy,
  thickness,
  className,
  style,
  ...props
}: LinearProgressIndicatorProps) {
  // Con timeline siempre es determinado: el valor lo pone CSS (y `value`, solo de respaldo).
  const progress = value === undefined ? (timeline ? 0 : undefined) : clampProgress(value)
  const indeterminate = progress === undefined
  const path = wavy ? WAVE_PATHS[indeterminate ? 'indeterminate' : 'determinate'] : LINEAR_FLAT_PATH
  return (
    <div
      {...props}
      {...(timeline
        ? { 'aria-hidden': true }
        : { role: 'progressbar', 'aria-label': label ?? ariaLabel, ...progressAria(progress) })}
      className={className ? `mk-linear-progress-indicator ${className}` : 'mk-linear-progress-indicator'}
      data-timeline={timeline}
      data-fallback={timeline && value !== undefined ? '' : undefined}
      data-wavy={wavy ? '' : undefined}
      data-thickness={thickness === 8 ? '8' : undefined}
      data-indeterminate={indeterminate ? '' : undefined}
      // Con onda, el determinado se aplana cerca de 0 % y 100 % (WavyProgressIndicatorDefaults).
      data-wave={wavy && (indeterminate || hasWave(progress)) ? '' : undefined}
      style={indeterminate ? style : ({ ...style, '--_lpi-value': progress } as CSSProperties)}
    >
      <div className="mk-linear-progress-indicator-canvas">
        <span className="mk-linear-progress-indicator-track" data-segment="end" />
        {indeterminate && (
          <>
            <span className="mk-linear-progress-indicator-track" data-segment="middle" />
            <span className="mk-linear-progress-indicator-track" data-segment="start" />
          </>
        )}
        <svg className="mk-linear-progress-indicator-svg" aria-hidden="true" focusable="false">
          <path className="mk-linear-progress-indicator-active" data-line="1" d={path} />
          {indeterminate && <path className="mk-linear-progress-indicator-active" data-line="2" d={path} />}
        </svg>
        {!indeterminate && <span className="mk-linear-progress-indicator-stop" />}
      </div>
    </div>
  )
}
