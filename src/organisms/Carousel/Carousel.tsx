// Organismo universal (ADR-0003, ADR-0051): sin estado, efectos, contexto ni eventos; no lleva
// 'use client'. La fila, el ajuste (scroll snapping) y el aspecto son CSS (carousel.css), y el HTML
// del servidor ya trae la región, los ítems con su nombre y la fila que se desplaza: sin JavaScript
// se ve como uncontained. Lo que necesita JavaScript vive en CarouselScroll, una parte cliente
// aislada que el carrusel dibuja como hija (como TopAppBarScroll): las máscaras por keylines, el
// foco itinerante, las flechas, el foco que lleva el ítem a la vista y el arrastre con el mouse.
//
// Partes (ADR-0002):
// - CarouselItem: cada ítem, un `group` "slide" con su superficie (radio 28, Surface Container
//   High), que es lo que se recorta y se corre al desplazar.
// - CarouselItemText: texto sobre el ítem que se pega al borde visible y se desvanece al achicarse.
// - CarouselPrevious y CarouselNext (cliente, CarouselButtons.tsx).
// Los CarouselItem van a la fila; cualquier otro hijo (un encabezado, los botones) va antes, en el
// orden en que se escribió. Se reparten en el render, así que un CarouselItem dentro de un
// componente de la app no se reconoce (lo avisa la parte cliente con MK_PART_MISPLACED).

import {
  Children,
  cloneElement,
  Fragment,
  isValidElement,
  type CSSProperties,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react'
import type { AccessibleNameProps } from '../../internal/accessible-name.ts'
import { cx } from '../../internal/interactive.tsx'
import { MAX_SMALL_ITEM_SIZE, MIN_SMALL_ITEM_SIZE } from '../../internal/carousel-keylines.ts'
import { CarouselScroll } from './CarouselScroll.tsx'
import { carouselStrings } from './strings.ts'

/**
 * Material 3 carousel layout:
 * - `multi-browse`: a large item followed by smaller ones that grow as they scroll to the start
 *   (Compose's `HorizontalMultiBrowseCarousel`); snaps one item at a time.
 * - `uncontained`: items of one width that run past the end edge, without resizing or snapping
 *   (the kit's uncontained layout).
 * - `hero`: a large item at the start and a small one after it, for featured content (Compose's
 *   `HorizontalCenteredHeroCarousel` aligned to the start); snaps one item at a time. In a wide row
 *   with few items, the items keep their size and the rest of the row stays empty, as in Compose.
 * - `center-aligned-hero`: a large item in the middle with a small one on each side; the first and
 *   last items become large at the start and the end of the row. With fewer than 3 items it is
 *   aligned to the start, like `hero`.
 */
export type CarouselLayout = 'multi-browse' | 'uncontained' | 'hero' | 'center-aligned-hero'

// Ancho que busca el ítem grande por layout (ADR-0051, decisión 7): el de Compose en multi-browse
// (186 en 380 da 186 / 122 / 56) y los del kit en los demás (uncontained 154, hero 316 + 56, hero
// centrado 56 + 252 + 56).
const DEFAULT_ITEM_SIZE: Record<CarouselLayout, number> = {
  'multi-browse': 186,
  uncontained: 154,
  hero: 316,
  'center-aligned-hero': 252,
}

type CarouselOwnProps = {
  /** Layout. Defaults to `multi-browse`. */
  layout?: CarouselLayout | undefined
  /**
   * Width in px that the large item aims for. In `multi-browse`, `hero` and `center-aligned-hero`
   * the carousel picks the arrangement of large, medium and small items closest to it for the
   * available width, so the final size may differ (a wide carousel shows several large items); in
   * `uncontained` it is the width of every item (capped at the carousel's width). Defaults to `186`
   * in `multi-browse`, `154` in `uncontained`, `316` in `hero` and `252` in `center-aligned-hero`.
   */
  itemSize?: number | undefined
  /** Minimum width in px of the small items (all layouts but `uncontained`). Defaults to `40`. */
  minSmallItemSize?: number | undefined
  /** Maximum width in px of the small items (all layouts but `uncontained`). Defaults to `56`. */
  maxSmallItemSize?: number | undefined
  /** What screen readers call the carousel (`aria-roledescription`). Defaults to `"carousel"`. */
  roleDescription?: string | undefined
  /** What screen readers call each item (`aria-roledescription`). Defaults to `"slide"`. */
  itemRoleDescription?: string | undefined
  /**
   * Name of an item that brings no `aria-label` or `aria-labelledby`, from its position (from 1)
   * and the item count. Defaults to `` (position, count) => `${position} of ${count}` ``.
   */
  formatItemLabel?: ((position: number, count: number) => string) | undefined
  /** Ref to the `<section>`. */
  ref?: Ref<HTMLElement> | undefined
}

/**
 * Carousel props: its own, the `<section>` attributes, and a required accessible name (`label`,
 * `aria-label`, or `aria-labelledby` pointing at a visible heading). The name should not contain the
 * word "carousel": screen readers already say it.
 */
export type CarouselProps = CarouselOwnProps &
  Omit<HTMLAttributes<HTMLElement>, 'aria-label' | 'aria-labelledby' | 'aria-roledescription'> &
  AccessibleNameProps

interface ItemSlot {
  element: ReactElement<CarouselItemProps>
}

// Los CarouselItem directos, también dentro de arrays y fragmentos; el resto, aparte.
function split(children: ReactNode, items: ItemSlot[], rest: ReactNode[]) {
  for (const child of Children.toArray(children)) {
    if (isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment) split(child.props.children, items, rest)
    else if (isValidElement<CarouselItemProps>(child) && child.type === CarouselItem) items.push({ element: child })
    else rest.push(child)
  }
}

/**
 * Material 3 carousel: a horizontal row of visual items that scrolls and snaps, where the items
 * shrink and grow as they move through the row (Compose's keylines). All
 * items stay in the accessibility tree, also the clipped ones.
 *
 * Put `CarouselItem`s as direct children (an array or a fragment is fine); any other child, such as a
 * heading row with `CarouselPrevious` and `CarouselNext`, is placed before the row. Each item should
 * hold at most one action (a link or a button covering it): the carousel is a single Tab stop, and
 * the arrow keys, Home and End move between items.
 *
 * The server HTML shows the row with every item at `itemSize` (the `uncontained` look); the client
 * part measures and applies the masks before the first client paint. Browsers without scroll-driven
 * animations (`ScrollTimeline`) keep that look.
 *
 * ```tsx
 * <Carousel aria-labelledby="featured">
 *   <Group>
 *     <h2 id="featured">Featured</h2>
 *     <CarouselPrevious />
 *     <CarouselNext />
 *   </Group>
 *   {articles.map((a) => (
 *     <CarouselItem key={a.slug} aria-label={a.title}>
 *       <a href={a.href}><img src={a.cover} alt="" /><CarouselItemText>{a.title}</CarouselItemText></a>
 *     </CarouselItem>
 *   ))}
 * </Carousel>
 * ```
 *
 * Customization with CSS variables: `--mk-carousel-item-height` (defaults to `205px`, the kit's
 * phone height). Published on each item surface (read it, don't set it):
 * `--mk-carousel-item-focus`, from `0` (smallest) to `1` (large), to fade or move your own content
 * as the item shrinks.
 *
 * Once the client part has measured, the root has `data-scrollable` while the row has something to
 * scroll, and not when every item is in view: `CarouselPrevious` and `CarouselNext` hide themselves
 * then, and your own CSS can do the same (`.mk-carousel:not([data-scrollable]) .see-all`). In the
 * server HTML it is not known yet, so the buttons show until the client measures.
 */
export function Carousel(props: CarouselProps) {
  const {
    layout = 'multi-browse',
    itemSize,
    minSmallItemSize = MIN_SMALL_ITEM_SIZE,
    maxSmallItemSize = MAX_SMALL_ITEM_SIZE,
    roleDescription = carouselStrings.roleDescription,
    itemRoleDescription = carouselStrings.itemRoleDescription,
    formatItemLabel = carouselStrings.formatItemLabel,
    label,
    className,
    style,
    children,
    ...rest
  } = props
  const preferred = itemSize ?? DEFAULT_ITEM_SIZE[layout]
  const items: ItemSlot[] = []
  const others: ReactNode[] = []
  split(children, items, others)
  const count = items.length
  return (
    <section
      {...rest}
      {...(label === undefined ? {} : { 'aria-label': label })}
      aria-roledescription={roleDescription}
      data-layout={layout}
      className={cx('mk-carousel', className)}
      style={{ '--_preferred-size': `${preferred}px`, ...style } as CSSProperties}
    >
      {others}
      <div className="mk-carousel-track">
        {items.map(({ element }, i) => {
          const named = element.props['aria-label'] !== undefined || element.props['aria-labelledby'] !== undefined
          return cloneElement(element, {
            'aria-roledescription': itemRoleDescription,
            ...(named ? {} : { 'aria-label': formatItemLabel(i + 1, count) }),
          } as Partial<CarouselItemProps>)
        })}
      </div>
      <CarouselScroll
        layout={layout}
        itemSize={preferred}
        minSmallItemSize={minSmallItemSize}
        maxSmallItemSize={maxSmallItemSize}
        itemCount={count}
      />
    </section>
  )
}

export interface CarouselItemProps extends HTMLAttributes<HTMLDivElement> {
  /** Ref to the item's element (the `group`). */
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * A carousel item: a `group` that screen readers call "slide", named by its `aria-label` or
 * `aria-labelledby`, or by its position ("3 of 8") when it has neither. Its content fills a surface
 * with the kit's corner radius (28) and Surface Container High background, which the carousel
 * clips from both sides as the item shrinks: an `<img>` (or `<video>`, `<picture>`, `<svg>`) as the
 * direct child covers it with `object-fit: cover`, like Compose's `ContentScale.Crop`.
 *
 * If it is a link or a button, write one action that covers the item (a full-size `<a>` or
 * `<button>`); other text goes in `CarouselItemText`.
 */
export function CarouselItem({ className, children, ...props }: CarouselItemProps) {
  return (
    <div role="group" {...props} className={cx('mk-carousel-item', className)}>
      <div className="mk-carousel-item-surface">{children}</div>
    </div>
  )
}

export interface CarouselItemTextProps extends HTMLAttributes<HTMLSpanElement> {
  /** Ref to the `<span>`. */
  ref?: Ref<HTMLSpanElement> | undefined
}

/**
 * Text on a carousel item (a title or a label): it stays pinned to the visible start edge of the
 * item and fades out as the item shrinks, like Material's carousels. Only visually: screen readers
 * read it at any size. Over an image, make sure it stays legible (a scrim or a gradient in the
 * image); the default color is On Surface over the item's background.
 */
export function CarouselItemText({ className, ...props }: CarouselItemTextProps) {
  return <span {...props} className={cx('mk-carousel-item-text', className)} />
}
