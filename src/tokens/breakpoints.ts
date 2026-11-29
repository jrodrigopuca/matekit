// Generado por scripts/build-tokens.ts desde tokens/. No editar a mano.
// Fuente: tokens/breakpoints.json (ADR-0016).

/**
 * Width breakpoints of the Material 3 window size classes (Compose
 * `WindowSizeClass`, BREAKPOINTS_V2): the lower bound of each class, in px. Compact is whatever
 * is below `medium`. It is an "at least": the expanded class is `width >= expanded`.
 *
 * Only for page layout (how many panes, bar or rail): components adapt to the space of their
 * container with container queries, not to the window.
 *
 * `@media` and `@container` conditions do not accept `var()`, so in CSS they are written as
 * literals, in rem (base 16, like the rest of matekit): 37.5rem, 52.5rem, 75rem and 100rem.
 *
 * ```ts
 * const twoPanes = matchMedia(`(min-width: ${WINDOW_WIDTH.expanded / 16}rem)`) // 52.5rem
 * ```
 */
export const WINDOW_WIDTH = {
  medium: 600,
  expanded: 840,
  large: 1200,
  extraLarge: 1600,
} as const

/**
 * Height breakpoints of the window size classes (lower bound, in px): compact below 480 (a phone
 * in landscape: two panes do not fit) and expanded from 900. In CSS: 30rem and 56.25rem.
 */
export const WINDOW_HEIGHT = {
  medium: 480,
  expanded: 900,
} as const

/** A window width class with its own lower bound (compact is the one below). */
export type WindowWidthClass = keyof typeof WINDOW_WIDTH
/** A window height class with its own lower bound. */
export type WindowHeightClass = keyof typeof WINDOW_HEIGHT
