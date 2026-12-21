// Átomo universal (ADR-0003): sin estado, efectos, contexto ni eventos; no lleva 'use client'.
// ADR-0059: los 15 estilos de la escala para el texto que queda fuera de los componentes, con el
// elemento por defecto según el estilo, `level` para el encabezado y `adaptive` por el contenedor.
// El CSS (text.css) lo genera pnpm tokens.

import { cx } from '../../internal/interactive.tsx'
import { layoutElement, type LayoutElementProps, type LayoutTag } from '../../internal/layout-element.tsx'

/**
 * A style of the Material 3 type scale, named as its tokens (`--md-sys-typescale-display-small-*`).
 * The kit writes it "Display Small" and Compose `displaySmall`.
 */
export type TextVariant =
  | 'display-large'
  | 'display-medium'
  | 'display-small'
  | 'headline-large'
  | 'headline-medium'
  | 'headline-small'
  | 'title-large'
  | 'title-medium'
  | 'title-small'
  | 'body-large'
  | 'body-medium'
  | 'body-small'
  | 'label-large'
  | 'label-medium'
  | 'label-small'

/** A heading level, from `<h1>` to `<h6>`. */
export type TextLevel = 1 | 2 | 3 | 4 | 5 | 6

interface TextOwnProps extends Omit<LayoutElementProps, 'ref' | 'render'> {
  /** Ref to the element (the default one, the heading of `level`, or the `render` element if it does not bring its own). */
  ref?: LayoutElementProps['ref']
  /**
   * The type scale style. It also picks the element when there is no `level` or `render`:
   * `display` is an `<h1>`, `headline` an `<h2>`, `title` an `<h3>`, `body` a `<p>` and `label` a
   * `<span>`. That is a guess about the page: correct it with `level`. Defaults to `"body-medium"`.
   */
  variant?: TextVariant | undefined
  /** Uses the emphasized weight of the style (the kit's `-emphasized` styles). Defaults to `false`. */
  emphasized?: boolean | undefined
  /**
   * Steps a `display` or `headline` style down when there is less room: `variant` is the style
   * from 840 px of width; from 600 to 839 it goes two places down the order `display-large`,
   * `display-medium`, `display-small`, `headline-large`, `headline-medium`, `headline-small`,
   * `title-large`, and below 600 four places, never below `title-large` (`display-small` becomes
   * `headline-medium` and then `title-large`, as the titles of the kit's top app bars).
   *
   * The width is that of the nearest container (`container-type: inline-size`: each `Pane` of a
   * `PaneScaffold`, a `Card`, a `List`, or one of the app), and the window's if there is none. Inside
   * a narrow element of the app that is not a container, the window decides: make that element a
   * container. `title`, `body` and `label` styles do not change. Defaults to `false`.
   */
  adaptive?: boolean | undefined
}

/** Props of `Text`: `level` or `render`, not both. */
export type TextProps = TextOwnProps &
  (
    | {
        /** Renders the heading of this level (`<h1>` to `<h6>`) with any style. */
        level?: TextLevel | undefined
        render?: never
      }
    | {
        level?: never
        /**
         * The element rendered instead of the default one: `render={<p />}` for a title style that
         * is not a heading, `render={<legend />}`. It is cloned with the component's class added
         * (its own is kept), the other props and the children; its own props win.
         */
        render?: LayoutElementProps['render']
      }
  )

// El elemento por defecto de cada rol. Pares y no un objeto: una clave `label` con un texto la toma
// tests/strings.test.ts por un texto visible.
const roleElement = new Map<string, LayoutTag>([
  ['display', 'h1'],
  ['headline', 'h2'],
  ['title', 'h3'],
  ['body', 'p'],
  ['label', 'span'],
])

/**
 * Text outside the components, with a style of the Material 3 type scale: the title of a page
 * without a top app bar, the title of a section, a highlighted paragraph. The parts of the
 * components already bring their own style (`CardHeadline`, `DialogHeadline`, `TopAppBarTitle`).
 *
 * ```tsx
 * <Text variant="display-small" adaptive>Home</Text>
 * <Text variant="title-large" level={2}>Recent</Text>
 * <Text variant="body-large">A paragraph.</Text>
 * ```
 *
 * It keeps the color of its parent and has no margins: space it with `Stack`.
 */
export function Text({
  variant = 'body-medium',
  emphasized = false,
  adaptive = false,
  level,
  className,
  style,
  children,
  ...props
}: TextProps) {
  const tag: LayoutTag = level !== undefined ? `h${level}` : roleElement.get(variant.split('-')[0]!)!
  return layoutElement(
    'Text',
    cx('mk-text', className),
    style,
    {
      ...props,
      'data-variant': variant,
      'data-emphasized': emphasized ? '' : undefined,
      'data-adaptive': adaptive ? '' : undefined,
    },
    children,
    tag,
    'render={<p />}',
  )
}
