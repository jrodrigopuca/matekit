// Átomo universal (ADR-0003): sin estado, efectos, contexto ni eventos; no lleva 'use client'.
// La forma es CSS: la hoja opcional src/shapes.css (generada con pnpm shapes, ADR-0011) define
// la máscara de cada forma y shape.css la aplica. Hay que importarla además de styles.css:
// `import '@matekit/react/styles.css'` y `import '@matekit/react/shapes.css'`.

import type { HTMLAttributes, Ref } from 'react'
import type { ShapeName } from './shapes.ts'

export interface ShapeProps extends HTMLAttributes<HTMLDivElement> {
  /** One of the 35 decorative shapes of Material 3 Expressive (`SHAPES` lists them). */
  shape: ShapeName
  /** Ref to the `<div>`. */
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * Clips its content (an image, a color background, an icon) with one of the decorative shapes of
 * Material 3 Expressive. The shape stretches to the element's size, as in Compose: on a square
 * element it looks as in the kit.
 *
 * The clip is visual: the area that receives the pointer is still the element's rectangle. It is
 * decoration: for a meaningful image, the `alt` goes on the image.
 *
 * Requires the optional `@matekit/react/shapes.css` stylesheet in addition to `styles.css`.
 *
 * ```tsx
 * <Shape shape="cookie-9-sided" style={{ width: 96, height: 96 }}><img src="…" alt="Ana" /></Shape>
 * <Shape shape="sunny" className="icon-bg"><StarIcon /></Shape>
 * ```
 */
export function Shape({ shape, className, children, ...props }: ShapeProps) {
  return (
    <div {...props} className={className ? `mk-shape ${className}` : 'mk-shape'} data-shape={shape}>
      {children}
    </div>
  )
}
