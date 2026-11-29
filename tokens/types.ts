// Forma de los archivos tokens/*.json. Los usan el generador y las pruebas.

import type { ContrastValues, PaletteOptions } from '../scripts/lib/color-schemes.ts'

export type { ContrastLevel, PaletteVariant } from '../scripts/lib/color-schemes.ts'

export interface ColorTokens {
  $source: string
  $notes?: Record<string, string>
  light: Record<string, string>
  dark: Record<string, string>
  /** Fuente de los niveles medio y alto (valores oficiales de m3.material.io). */
  $contrastSource: string
  /** Niveles de contraste medio y alto del esquema base (ADR-0008). */
  contrast: Record<'medium' | 'high', { light: Record<string, string>; dark: Record<string, string> }>
}

export interface TypeStyle {
  typeface: 'brand' | 'plain'
  size: number
  lineHeight: number
  tracking: number
  weight: number
  weightEmphasized: number
}

export interface TypescaleTokens {
  $source: string
  $typefaceSource: string
  // Familias en orden de preferencia; el generador las entrecomilla y suma system-ui, sans-serif.
  typeface: { brand: string[]; plain: string[] }
  weight: { regular: number; medium: number; semibold: number }
  styles: Record<string, TypeStyle>
}

export interface ShapeTokens {
  $source: string
  corner: Record<string, number>
}

/** [x, y, desenfoque, expansión, color] */
export type Shadow = readonly [number, number, number, number, string]

export type ElevationTokens = { $source: string } & Record<`level${number}`, Shadow[]>

export interface Spring {
  /** Razón de amortiguación: menor que 1 rebota, 1 no rebota. */
  damping: number
  /** Rigidez con masa 1. */
  stiffness: number
}

export type SpringName =
  | 'fast-spatial'
  | 'default-spatial'
  | 'slow-spatial'
  | 'fast-effects'
  | 'default-effects'
  | 'slow-effects'

export interface MotionTokens {
  $source: string
  $notes: Record<string, string>
  springs: Record<'standard' | 'expressive', Record<SpringName, Spring>>
  duration: Record<string, number>
  /** Curvas de Bézier cúbicas: [x1, y1, x2, y2]. */
  easing: Record<string, readonly [number, number, number, number]>
}

export type StateTokens = {
  $source: string
  $notes: Record<string, string>
} & Record<string, number>


export interface PaletteTokens {
  $source: string
  /** Valor de contrastLevel de material-color-utilities para cada nivel (de -1 a 1). */
  contrast: ContrastValues
  /** Paletas opcionales, generadas desde un color semilla. La clave es el valor de data-palette. */
  palettes: Record<string, PaletteOptions & { label: string }>
}

export interface SpaceTokens {
  $source: string
  /** Paso de la escala (centésimas de 8: "25" = 2, "100" = 8) → dp. */
  space: Record<string, number>
}

export interface BreakpointTokens {
  $source: string
  /** Límite inferior de cada clase de ancho de ventana, en dp. */
  width: Record<'medium' | 'expanded' | 'large' | 'extraLarge', number>
  /** Límite inferior de cada clase de alto de ventana, en dp. */
  height: Record<'medium' | 'expanded', number>
}
