// Organismo universal (ADR-0003, ADR-0024): sin estado, efectos, contexto ni eventos; no lleva
// 'use client'. La disposición, el color al desplazar y el colapso del medium y el large son CSS
// (top-app-bar.css): `position: sticky` dentro del contenedor que se desplaza y animaciones
// atadas a `scroll(nearest block)`. Lo único que necesita JavaScript vive en TopAppBarScroll, una
// parte cliente aislada que la barra dibuja como hija (como Button dibuja Ripple): mide el alto
// real (títulos de varias líneas), hace de respaldo donde no hay animaciones por desplazamiento y
// maneja `enter-always`, que depende de la dirección del desplazamiento y CSS no la conoce.
//
// Partes (ADR-0002), cada una por lo que el uso tendría que escribir sin ella:
// - TopAppBarLeading: el lugar del inicio (icono de navegación), con el color On Surface.
// - TopAppBarTitle y TopAppBarSubtitle: tipografía por tamaño, recorte o varias líneas, el
//   encabezado (`<h1>` por defecto) y la copia que se ve en la barra colapsada (oculta para la
//   accesibilidad, así el lector lee un solo título).
// - TopAppBarActions: las acciones al final, con el color On Surface Variant y el área de 48.
// Cualquier otro hijo directo va al lugar del título (una search bar o una imagen, ítem 21).

import type { HTMLAttributes, ReactElement, ReactNode, Ref } from 'react'
import { cx } from '../../internal/interactive.tsx'
import { layoutElement, type LayoutRenderedProps } from '../../internal/layout-element.tsx'
import { TopAppBarScroll } from './TopAppBarScroll.tsx'

/** Kit size: small (64), medium (112, or 136 with a subtitle) and large (120, or 152). */
export type TopAppBarSize = 'sm' | 'md' | 'lg'

/**
 * What the bar does when the content scrolls (Compose's three, `TopAppBarDefaults`):
 * - `pinned`: it stays fixed at the top and turns `surface-container` when there is content
 *   under it.
 * - `enter-always`: it leaves when scrolling down and comes back as soon as you scroll up. The
 *   small one hides entirely; the medium and large ones collapse to the small height (as in
 *   Compose). Needs JavaScript (the direction).
 * - `exit-until-collapsed`: the medium and large ones collapse to the small height when scrolling
 *   down and expand only when back at the top; the small one scrolls away with the content.
 * - `none`: neither fixed nor changing color (for example, outside a scrolling container).
 */
export type TopAppBarScrollBehavior = 'pinned' | 'enter-always' | 'exit-until-collapsed' | 'none'

export interface TopAppBarProps extends HTMLAttributes<HTMLElement> {
  /** Size. Defaults to `sm`. */
  size?: TopAppBarSize | undefined
  /** Centers the title and the subtitle (in the medium and large ones, the expanded ones too). */
  centered?: boolean | undefined
  /**
   * Behavior on scroll. Defaults to `pinned` for the small one and `exit-until-collapsed` for the
   * medium and large ones (what Material shows for each).
   */
  scrollBehavior?: TopAppBarScrollBehavior | undefined
  /** Ref to the `<header>` (or to the `render` element). */
  ref?: Ref<HTMLElement> | undefined
  /**
   * The element rendered instead of the `<header>`, for example `render={<div />}`. It is cloned
   * with the bar's class, attributes and children; its own props win.
   */
  render?: ReactElement<LayoutRenderedProps> | undefined
}

/**
 * Material 3 Expressive top app bar: title, optional subtitle, navigation icon and actions.
 *
 * It goes as the **first child of the scrolling element**: the window (in the `<body>` or a
 * `<main>` that doesn't scroll) or an element with `overflow: auto`, such as a pane. No wiring
 * needed: it uses the nearest scrolling container (the same as CSS `scroll(nearest)`). There can't
 * be another element with `overflow` other than `visible` between the bar and that container
 * (`position: sticky` and the timeline would attach to that one).
 *
 * It is a `<header>`: in the `<body>` it is the page's `banner` region; inside `<main>`,
 * `<article>` or another section, it is just the header of that part (no region role).
 *
 * ```tsx
 * <main style={{ height: '100dvh', overflow: 'auto' }}>
 *   <TopAppBar size="md">
 *     <TopAppBarLeading><IconButton label="Back" href="/"><ArrowBackIcon /></IconButton></TopAppBarLeading>
 *     <TopAppBarTitle>Inbox</TopAppBarTitle>
 *     <TopAppBarSubtitle>3 unread</TopAppBarSubtitle>
 *     <TopAppBarActions>
 *       <IconButton label="Search"><SearchIcon /></IconButton>
 *       <MenuTrigger>…</MenuTrigger>
 *     </TopAppBarActions>
 *   </TopAppBar>
 *   …content…
 * </main>
 * ```
 *
 * Customization with CSS variables: `--mk-top-app-bar-z-index` (defaults to 1, above the content
 * scrolling under it).
 *
 * Published for its siblings (read it, don't set it):
 * - `--mk-top-app-bar-collapsed-height`: on the bar's parent, what the bar keeps covering at the top
 *   once the content has scrolled under it: `64px` for a small `pinned` bar and for a medium or large
 *   one that collapses (`exit-until-collapsed`, `enter-always`); `0px` when it leaves (small with
 *   `exit-until-collapsed` or `enter-always`, and `none`). A medium or large `pinned` bar doesn't
 *   collapse and publishes nothing. To stick something right under the bar, such as a reading
 *   progress, make it a sibling after the bar with
 *   `position: sticky; inset-block-start: var(--mk-top-app-bar-collapsed-height, 0px); z-index: 1`.
 */
export function TopAppBar({ size = 'sm', centered = false, scrollBehavior, className, style, children, ...rest }: TopAppBarProps) {
  const behavior = scrollBehavior ?? (size === 'sm' ? 'pinned' : 'exit-until-collapsed')
  return layoutElement(
    'TopAppBar',
    cx('mk-top-app-bar', className),
    style,
    {
      ...rest,
      'data-size': size,
      'data-centered': centered ? '' : undefined,
      'data-scroll-behavior': behavior,
    },
    <>
      {children}
      {behavior !== 'none' && <TopAppBarScroll behavior={behavior} size={size} />}
    </>,
    'header',
  )
}

export interface TopAppBarPartProps extends HTMLAttributes<HTMLDivElement> {
  /** Ref to the part's element. */
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * The start of the bar: usually a navigation `IconButton` (back, menu) with `label`. It can also
 * be an avatar or a logo.
 */
export function TopAppBarLeading({ className, ...props }: TopAppBarPartProps) {
  return <div {...props} className={cx('mk-top-app-bar-leading', className)} />
}

/**
 * The actions at the end: `IconButton`s with `label` (and `Tooltip` if the name needs to show). On
 * small screens, up to three visible and the rest in a more-options `Menu`
 * (`<MenuTrigger><IconButton label="More options"><MoreVertIcon /></IconButton></MenuTrigger>`).
 */
export function TopAppBarActions({ className, ...props }: TopAppBarPartProps) {
  return <div {...props} className={cx('mk-top-app-bar-actions', className)} />
}

export interface TopAppBarTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  /** Heading level. Defaults to `1`: the bar usually carries the page title. */
  level?: 1 | 2 | 3 | 4 | 5 | 6 | undefined
  /** The title: text, or an image with `alt` (the small bar's logo image). */
  children?: ReactNode
  /** Ref to the heading. */
  ref?: Ref<HTMLHeadingElement> | undefined
}

/**
 * The title. In the small bar it stays on one line with an ellipsis (the heading keeps the full
 * text for screen readers); in the medium and large ones it takes the lines it needs and the bar
 * grows (Expressive's "flexible" bars).
 *
 * In the medium and large ones the text is repeated in a copy shown in the collapsed bar (like
 * Compose, which crossfades two titles); the copy is hidden from accessibility (`aria-hidden` and
 * `inert`), so the title is read once. That's why the children shouldn't carry an `id`.
 */
export function TopAppBarTitle({ level = 1, className, children, ...props }: TopAppBarTitleProps) {
  const Tag = `h${level}` as const
  return (
    <>
      <Tag {...props} className={cx('mk-top-app-bar-title', className)}>{children}</Tag>
      <span className="mk-top-app-bar-collapsed-title" aria-hidden="true" inert>{children}</span>
    </>
  )
}

export interface TopAppBarSubtitleProps extends HTMLAttributes<HTMLParagraphElement> {
  /** Ref to the paragraph. */
  ref?: Ref<HTMLParagraphElement> | undefined
}

/**
 * The subtitle, below the title (a `<p>`). Like the title, it has a copy, hidden from
 * accessibility, in the collapsed bar.
 */
export function TopAppBarSubtitle({ className, children, ...props }: TopAppBarSubtitleProps) {
  return (
    <>
      <p {...props} className={cx('mk-top-app-bar-subtitle', className)}>{children}</p>
      <span className="mk-top-app-bar-collapsed-subtitle" aria-hidden="true" inert>{children}</span>
    </>
  )
}
