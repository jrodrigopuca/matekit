// Molécula universal (ADR-0003): sin estado, efectos, contexto ni eventos; no lleva 'use client'.
// Estados (hover, foco, presionado) y disposición (container queries) son CSS
// (card.css). CardPrimaryAction contiene la onda (Ripple), un átomo cliente: un componente
// universal puede renderizar uno cliente, así que la tarjeta sirve desde un Server Component
// (como Button y los FAB).
//
// Patrón interactivo (ADR-0015): la tarjeta es siempre una superficie (`<div>`). Lo interactivo
// es una parte, `CardPrimaryAction` (un `<a>`, un `<button>` o el elemento de `render`, ADR-0010),
// que suele envolver el título: su nombre accesible es el título, y un pseudoelemento extiende su
// área a toda la tarjeta. Los demás controles de la tarjeta (las acciones del kit) quedan por
// encima de esa área y siguen siendo enfocables por separado, sin interactivos anidados.
//
// Partes (ADR-0002), cada una justificada por lo que el usuario tendría que escribir en CSS sin
// ella para armar los ejemplos apilado y horizontal del kit:
// - CardHeader: la fila de cabecera (inicio, título y subtítulo, final) con sus rellenos.
// - CardHeadline y CardSubhead: tipografía y color, que cambian según estén en la cabecera o en el
//   contenido (Title Medium o Body Large; On Surface u On Surface Variant), y el título es un
//   encabezado para navegar con el lector.
// - CardMedia: imagen a todo el ancho con proporción, recorte y esquinas (la tarjeta no recorta
//   con overflow para no cortar el anillo de foco), y al costado en la disposición horizontal.
// - CardContent: rellenos, separación entre bloques y el texto de apoyo (Body Medium, On Surface
//   Variant) sin parte propia: un `<p>` adentro ya se ve como el kit.
// - CardActions: acciones alineadas al final, que se envuelven y quedan abajo en una grilla.
// Lo demás (avatar, iconos, texto libre: el "Slot" del kit) es contenido del usuario.

import type { HTMLAttributes, ReactElement, ReactNode, Ref } from 'react'
import { FocusRing } from '../../atoms/FocusRing/FocusRing.tsx'
import { Ripple } from '../../atoms/Ripple/Ripple.tsx'
import { StateLayer } from '../../atoms/StateLayer/StateLayer.tsx'
import {
  Interactive,
  type ButtonElementProps,
  type LinkElementProps,
  type RenderElementProps,
} from '../../atoms/Interactive/Interactive.tsx'
import { assertRenderElement, cx } from '../../internal/interactive.tsx'
import { layoutElement, type LayoutRenderedProps } from '../../internal/layout-element.tsx'

/** Material 3 style: with a shadow, filled or with a border. */
export type CardVariant = 'elevated' | 'filled' | 'outlined'

/**
 * The kit's layout: `vertical` ("Stacked": full-width image between the parts) or `horizontal`
 * (image on the side, at the end or the start depending on its place among the children).
 */
export type CardOrientation = 'vertical' | 'horizontal'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Style. Defaults to `elevated`. */
  variant?: CardVariant | undefined
  /** The kit's layout. Defaults to `vertical`. */
  orientation?: CardOrientation | undefined
  /**
   * With `true`, the layout adapts to the card's own width (container queries), not the window's:
   * - `vertical` at 600 px (37.5rem) or more: the image moves to the side (40 % of the width).
   * - `horizontal` below 320 px (20rem): it stacks, with the image on top.
   * - Below 240 px (15rem): the actions stack at full width.
   *
   * With `false`, the card keeps the kit's layout at any width. The thresholds can't be changed
   * with CSS variables (an `@container` condition doesn't accept `var()`): for others, use
   * `adaptive={false}` and choose `orientation` from the app. Defaults to `true`.
   */
  adaptive?: boolean | undefined
  /**
   * Ref to the card's container (the `<div>`, or the `render` element if it does not bring its
   * own). A ref typed for `HTMLDivElement` still works.
   */
  ref?: Ref<HTMLDivElement> | Ref<HTMLElement> | undefined
  /**
   * The element rendered instead of the `<div>`, for semantics: `render={<article />}` for a
   * message in a thread or a post in a feed, `render={<li />}` for a card in a list,
   * `render={<section aria-labelledby="…" />}`. It is cloned with the card's class and data
   * attributes added (its own class is kept), the other props and the children; its own props
   * win, and its `style` is merged with the card's. The card stays a surface: for a card that is
   * a link or a button, use `CardPrimaryAction` inside, not `render={<a />}`.
   */
  render?: ReactElement<LayoutRenderedProps> | undefined
}

/**
 * Material 3 card: a surface that groups content and actions about one subject.
 *
 * On its own it is not interactive. To make the whole card lead to a destination or perform an
 * action, put a `CardPrimaryAction` (link or button) inside, usually wrapping the headline: its
 * area covers the card and the buttons in `CardActions` still work separately.
 *
 * It takes its container's width and its content's height. Since it measures its own width
 * (`container-type: inline-size`), its width can't come from its content: in a flex row, give it
 * `flex: 1` or a width; in a grid, the cell already gives it one. For a grid of cards, CSS grid is
 * enough (cards in a row get the same height, with the actions at the bottom):
 *
 * ```css
 * .cards { display: grid; gap: 16px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr)); }
 * ```
 *
 * ```tsx
 * <Card variant="outlined">
 *   <CardHeader>
 *     <img src="/ana.jpg" alt="" width={40} height={40} />
 *     <CardHeadline><CardPrimaryAction href="/notes/1">Trip notes</CardPrimaryAction></CardHeadline>
 *     <CardSubhead>Ana · 2 hours ago</CardSubhead>
 *   </CardHeader>
 *   <CardMedia><img src="/photo.jpg" alt="" /></CardMedia>
 *   <CardContent>
 *     <p>Supporting text.</p>
 *     <CardActions><Button variant="outlined" size="sm">Share</Button></CardActions>
 *   </CardContent>
 * </Card>
 * ```
 */
export function Card({
  variant = 'elevated',
  orientation = 'vertical',
  adaptive = true,
  className,
  style,
  ref,
  children,
  ...rest
}: CardProps) {
  // El elemento de la superficie: un <div> o el de `render` (M9), con la misma ayuda que Stack,
  // Group y VisuallyHidden. La ref de <div> de antes y la de HTMLElement apuntan al mismo nodo:
  // se afirma la de HTMLElement que espera la ayuda.
  return layoutElement(
    'Card',
    cx('mk-card', className),
    style,
    {
      ...rest,
      ref: ref as Ref<HTMLElement> | undefined,
      'data-variant': variant,
      'data-orientation': orientation,
      'data-adaptive': adaptive ? undefined : 'false',
    },
    // Una consulta de contenedor no puede cambiar al propio contenedor: la disposición vive en
    // este elemento, que además es el que posiciona el área de CardPrimaryAction.
    <div className="mk-card-layout">{children}</div>,
    'div',
    'render={<article />}',
  )
}

interface CardPrimaryActionOwnProps {
  /** The text of the destination or action (usually the headline): it is the accessible name. */
  children?: ReactNode
}

/**
 * Props of `CardPrimaryAction`: with `href`, an `<a>`; with `render`, the element you pass (the
 * router's `<Link href="…" />`, ADR-0010); with neither, a `<button type="button">` with its
 * native attributes.
 */
export type CardPrimaryActionProps =
  | (CardPrimaryActionOwnProps & Omit<ButtonElementProps, keyof CardPrimaryActionOwnProps>)
  | (CardPrimaryActionOwnProps & Omit<LinkElementProps, keyof CardPrimaryActionOwnProps>)
  | (CardPrimaryActionOwnProps & Omit<RenderElementProps, keyof CardPrimaryActionOwnProps>)

/**
 * The card's primary action: a link or button whose area covers the whole card (with a
 * pseudo-element), with the state layer, ripple and focus ring drawn on the card's edge. The
 * card's other controls sit on top and are focused separately.
 *
 * Use one per card, usually wrapping the headline text. The card has no disabled state (the kit
 * has none): if needed, disable the specific control. As a button, the native `disabled` makes
 * the card stop reacting to the pointer (no layer, ripple or elevation change), without changing
 * its colors.
 *
 * While it covers the card, the card's text can't be selected with the pointer (the text of the
 * controls on top can).
 *
 * ```tsx
 * <CardHeadline><CardPrimaryAction href="/notes/1">Trip notes</CardPrimaryAction></CardHeadline>
 * <CardHeadline><CardPrimaryAction onClick={open}>Trip notes</CardPrimaryAction></CardHeadline>
 * ```
 */
export function CardPrimaryAction(props: CardPrimaryActionProps) {
  const { className, children, ...rest } = props
  assertRenderElement('CardPrimaryAction', rest.render)
  return (
    <Interactive {...rest} className={cx('mk-card-primary-action', className)}>
      <StateLayer />
      <Ripple />
      <FocusRing />
      {children}
    </Interactive>
  )
}

export interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {
  /** Ref to the header. */
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * Card header: a row with whatever goes before the headline (a 40 avatar), the headline and
 * subhead (`CardHeadline` and `CardSubhead`, one below the other) and whatever goes after (for
 * example an `IconButton`). Anything that isn't the headline or subhead goes before if it comes
 * before the headline in the code, and after if it comes after.
 */
export function CardHeader({ className, ...props }: CardHeaderProps) {
  return <div {...props} className={cx('mk-card-header', className)} />
}

export interface CardHeadlineProps extends HTMLAttributes<HTMLHeadingElement> {
  /** Heading level (`<h1>` to `<h6>`), by the page. Defaults to `3`. */
  level?: 1 | 2 | 3 | 4 | 5 | 6 | undefined
  /** Ref to the heading. */
  ref?: Ref<HTMLHeadingElement> | undefined
}

/**
 * Card headline, as a heading (`<h3>` by default) so screen readers can jump from card to card.
 * In the header, Title Medium; in the content, Body Large (the kit's stacked card, in the three
 * styles). It wraps instead of overflowing, also with long words; it is not truncated (the headline
 * is the primary action's name and truncating it would hide information).
 *
 * For a stronger title in the content (an editorial grid, where Body Large weighs the same as the
 * summary), set the title typescale tokens on it with a class or `style`
 * (`font-size: var(--md-sys-typescale-title-medium-size)`, and the same for the font, line height,
 * weight and tracking): your CSS outside the layers wins over matekit's.
 */
export function CardHeadline({ level = 3, className, ...props }: CardHeadlineProps) {
  const Tag = `h${level}` as const
  return <Tag {...props} className={cx('mk-card-headline', className)} />
}

export interface CardSubheadProps extends HTMLAttributes<HTMLParagraphElement> {
  /** Ref to the paragraph. */
  ref?: Ref<HTMLParagraphElement> | undefined
}

/** Subhead, below `CardHeadline` (Body Medium; in the content, On Surface Variant). */
export function CardSubhead({ className, ...props }: CardSubheadProps) {
  return <p {...props} className={cx('mk-card-subhead', className)} />
}

export interface CardMediaProps extends HTMLAttributes<HTMLDivElement> {
  /** Ref to the media container. */
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * The card's image or video: the child (`<img>`, `<video>`, `<picture>` or the Next.js `Image`)
 * covers the container with `object-fit: cover`.
 *
 * - Stacked: at full width, with the `--mk-card-media-aspect-ratio` aspect ratio (defaults to
 *   360 / 188, the kit's), so it scales with the width; with the card's corners if it is the
 *   first or last part.
 * - On the side (horizontal, or wide vertical): as tall as the card and `--mk-card-media-size`
 *   wide (80 px in the horizontal one, 40 % in the wide vertical one); at the end, or at the start
 *   if it is the first part.
 *
 * A decorative image takes `alt=""`; if the image conveys something, its alternative text.
 */
export function CardMedia({ className, ...props }: CardMediaProps) {
  return <div {...props} className={cx('mk-card-media', className)} />
}

export interface CardContentProps extends HTMLAttributes<HTMLDivElement> {
  /** Ref to the content. */
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * Card content, with 16 padding. Free text (`<p>`) is the kit's supporting text (Body Medium, On
 * Surface Variant). There are 32 between blocks (`--mk-card-content-gap`), except between the
 * headline and its subhead. It grows to fill the card, so `CardActions` stays at the bottom when
 * the card is taller than its content (in a grid row).
 */
export function CardContent({ className, ...props }: CardContentProps) {
  return <div {...props} className={cx('mk-card-content', className)} />
}

export interface CardActionsProps extends HTMLAttributes<HTMLDivElement> {
  /** Ref to the actions container. */
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * Card actions (buttons), aligned to the end with 8 between them. They wrap when they don't fit
 * on one line, and in a card narrower than 240 px they stack at full width. They go at the end of
 * `CardContent` (as in the kit) or directly in the card. They sit above `CardPrimaryAction`'s area.
 */
export function CardActions({ className, ...props }: CardActionsProps) {
  return <div {...props} className={cx('mk-card-actions', className)} />
}
