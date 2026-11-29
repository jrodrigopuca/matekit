// Molécula universal (ADR-0003): sin estado, efectos, contexto ni eventos; no lleva 'use client'.
// SVG de tamaño fijo (40, 44, 48 o 52) animado con CSS:
// - la pista y el indicador son guiones (stroke-dasharray) de un círculo, o de los contornos de
//   Compose con onda (circular-wavy-data.ts, pnpm shapes), con pathLength para medir en dp o en
//   fracciones del trazo;
// - el valor, el barrido del indeterminado y los giros son propiedades CSS animadas;
// - con onda, el cambio de amplitud (círculo ↔ estrella) interpola la propiedad CSS `d` donde
//   existe (Chrome y Firefox); WebKit no tiene esa propiedad y cambia el contorno sin transición.
// Detalle y fuentes en circular-progress-indicator.css y progress.ts.

import type { CSSProperties, HTMLAttributes, Ref } from 'react'
import type { AccessibleNameProps } from '../../internal/accessible-name.ts'
import { FLAT_PATH, TRACK_LENGTH, TRACK_PATH, WAVE_PATH } from './circular-wavy-data.ts'
import {
  CIRCULAR_FLAT_LENGTH,
  CIRCULAR_FLAT_PATH,
  circularSize,
  clampProgress,
  hasWave,
  progressAria,
  type ProgressIndicatorThickness,
} from './progress.ts'

/**
 * The accessible name is required (ARIA requires it on a `progressbar` and the indicator has no
 * visible text): `label` (becomes `aria-label`), `aria-labelledby` (the id of a visible label) or
 * `aria-label`. TypeScript requires at least one (AccessibleNameProps).
 */
export type CircularProgressIndicatorProps = Omit<HTMLAttributes<HTMLSpanElement>, 'aria-label' | 'aria-labelledby' | 'role' | 'children'> &
  AccessibleNameProps & {
  /**
   * Progress from 0 to 1 (clamped outside that range). Without `value`, the indicator is
   * indeterminate. Changes animate (500 ms linear), except with reduced motion.
   */
  value?: number | undefined
  /** Material 3 Expressive wave (when determinate, between 10 % and 95 %). Defaults to `false`. */
  wavy?: boolean | undefined
  /** Thickness of the indicator and the track, in px: 4 or 8. Defaults to `4`. */
  thickness?: ProgressIndicatorThickness | undefined
  /** Ref to the `<span>` with `role="progressbar"`. */
  ref?: Ref<HTMLSpanElement> | undefined
}

/**
 * Material 3 (Expressive) circular progress indicator: `secondary-container` track and `primary`
 * indicator with round ends, 4 apart, advancing clockwise from 12 o'clock. It measures 40 × 40 (44
 * with thickness 8), or 48 × 48 (52) with the wave.
 *
 * With reduced motion, it does not spin, the wave does not move and value changes do not animate;
 * the indeterminate indicator stays still at a quarter turn, pulsing (opacity).
 *
 * ```tsx
 * <CircularProgressIndicator label="Refreshing" />
 * <CircularProgressIndicator label="Downloading" value={0.6} wavy />
 * ```
 */
export function CircularProgressIndicator({
  label,
  'aria-label': ariaLabel,
  value,
  wavy,
  thickness,
  className,
  style,
  ...props
}: CircularProgressIndicatorProps) {
  const progress = value === undefined ? undefined : clampProgress(value)
  const indeterminate = progress === undefined
  const wave = !!wavy && (indeterminate || hasWave(progress))
  const size = circularSize(!!wavy, thickness ?? 4)
  const trackPath = wavy ? TRACK_PATH : CIRCULAR_FLAT_PATH
  const trackLength = wavy ? TRACK_LENGTH : CIRCULAR_FLAT_LENGTH
  const activePath = wavy ? (wave ? WAVE_PATH : FLAT_PATH) : CIRCULAR_FLAT_PATH
  const vars = { '--_cpi-track-length': trackLength, ...(indeterminate ? {} : { '--_cpi-value': progress }) }
  return (
    <span
      {...props}
      role="progressbar"
      aria-label={label ?? ariaLabel}
      {...progressAria(progress)}
      className={className ? `mk-circular-progress-indicator ${className}` : 'mk-circular-progress-indicator'}
      data-wavy={wavy ? '' : undefined}
      data-thickness={thickness === 8 ? '8' : undefined}
      data-indeterminate={indeterminate ? '' : undefined}
      data-wave={wave ? '' : undefined}
      style={{ ...style, ...vars } as CSSProperties}
    >
      <svg
        className="mk-circular-progress-indicator-svg"
        viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`}
        aria-hidden="true"
        focusable="false"
      >
        <g className="mk-circular-progress-indicator-rotor">
          <g className="mk-circular-progress-indicator-step">
            <path className="mk-circular-progress-indicator-track" d={trackPath} pathLength={trackLength} />
            {/* Solo en alto contraste: vacía la pista para que se distinga del indicador. */}
            <path
              className="mk-circular-progress-indicator-track mk-circular-progress-indicator-track-inner"
              d={trackPath}
              pathLength={trackLength}
            />
            <path
              className="mk-circular-progress-indicator-active"
              d={activePath}
              pathLength={100}
              // La propiedad CSS `d` (Chrome y Firefox) permite la transición entre los dos contornos
              // del Morph; donde no existe, manda el atributo.
              style={wavy ? ({ d: `path("${activePath}")` } as CSSProperties) : undefined}
            />
          </g>
        </g>
      </svg>
    </span>
  )
}
