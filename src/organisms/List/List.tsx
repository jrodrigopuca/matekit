// Organismo universal (ADR-0003): sin estado, efectos, contexto ni eventos; no lleva 'use client'. Las flechas
// optativas (`arrowKeys`) van en una parte cliente aislada, ListArrowKeys.
// Estados (hover, foco, presionado, seleccionado, deshabilitado, abierto) y disposición
// (container queries) son CSS (list.css). ListItem, ListItemAction y ListItemSummary contienen la
// onda (Ripple), un átomo cliente: un componente universal puede renderizar uno cliente, así que
// la lista sirve desde un Server Component (como Card y Button).
//
// Semántica de cada caso (ADR-0018), sin interactivos anidados y sin ids:
// - Contenido: `<ul role="list">` con `<li>` y las partes como texto.
// - Elementos que son enlaces o botones: `ListItemAction` (un `<a>`, un `<button>` o el elemento
//   de `render`, ADR-0010, como Button y Card) dentro del texto principal; su área se extiende a todo el elemento con un
//   pseudoelemento (el patrón de CardPrimaryAction, ADR-0015) y otros controles del elemento
//   quedan encima, enfocables por separado. No es un componente de navegación (eso son
//   NavigationBar y NavigationRail): son filas de ajustes que llevan a una subpágina, resultados o
//   índices, y sobre todo lista y detalle, donde el elemento abierto en el detalle lleva
//   `aria-current` y se ve seleccionado.
// - Selección: el Checkbox, el RadioButton o el Switch envuelve el texto del elemento
//   (`<Checkbox><ListItemHeadline>…</ListItemHeadline></Checkbox>`): su `<label>` es la etiqueta,
//   así que el nombre accesible es ese texto, y la lista ubica el control al final y extiende la
//   etiqueta a toda la fila. El estado lo da el control (marcado), no `aria-selected`.
// - Selección múltiple con la fila como enlace (M4, actualización del ADR-0018): `ListItemCheckbox`
//   dentro de `ListItemLeading` (el avatar que alterna del Reply de Compose), o un `Checkbox` común
//   ahí. Es un `<input type="checkbox">` con nombre propio que no envuelve el texto; la fila sigue
//   siendo de su `ListItemAction`, y marcada se ve seleccionada. Tampoco `aria-selected`.
// - Acordeón: `ListItemDetails` y `ListItemSummary` (`<details>` y `<summary>` nativos).
//
// Partes (ADR-0002): ListItemLeading, ListItemOverline, ListItemHeadline, ListItemSupporting y
// ListItemTrailing son `<span>` (contenido de frase), así que valen dentro de un `<label>` y de un
// `<summary>`.

import type { DetailsHTMLAttributes, HTMLAttributes, InputHTMLAttributes, LiHTMLAttributes, ReactNode, Ref } from 'react'
import { FocusRing } from '../../atoms/FocusRing/FocusRing.tsx'
import { Group } from '../../atoms/Group/Group.tsx'
import { Ripple } from '../../atoms/Ripple/Ripple.tsx'
import { StateLayer } from '../../atoms/StateLayer/StateLayer.tsx'
import { CheckIcon, ExpandMoreIcon } from '../../icons/icons.tsx'
import {
  Interactive,
  type ButtonElementProps,
  type LinkElementProps,
  type RenderElementProps,
} from '../../atoms/Interactive/Interactive.tsx'
import type { AccessibleNameProps } from '../../internal/accessible-name.ts'
import { assertRenderElement, cx, type LinkModeExclusions } from '../../internal/interactive.tsx'
import { ListArrowKeys } from './ListArrowKeys.tsx'

/**
 * The kit's list type: `standard` (items touching) or `segmented` (blocks 2 px apart, with 16 px
 * outer corners and 4 px inner ones, on `Group`).
 */
export type ListVariant = 'standard' | 'segmented'

interface ListOwnProps extends HTMLAttributes<HTMLUListElement> {
  /**
   * Moves focus with the arrow keys, as Compose does: up and down go to the same control of the next
   * row (from star to star), left and right go through the controls of the row (reversed in RTL). At
   * the ends focus stays and the page scrolls. Tab still stops at every control. Controls with their
   * own arrow keys keep them (a radio, a text field, a menu trigger). For long lists whose rows have
   * several controls, such as an inbox; while focus is in the list, the arrows do not scroll the page.
   * Under a sticky bar, give the scroll container a `scroll-padding-block-start` of the bar's height, so
   * it does not cover the focused row. Defaults to `false`.
   */
  arrowKeys?: boolean | undefined
  /** Ref to the `<ul>`. */
  ref?: Ref<HTMLUListElement> | undefined
}

/**
 * `List` props. Dividers exist only in the standard list: in the segmented one, the gap between
 * blocks already divides.
 */
export type ListProps =
  | (ListOwnProps & {
      /** List type. Defaults to `standard`. */
      variant?: 'standard' | undefined
      /**
       * A 1 px line (`outline-variant`) between items, inset 16 on each side (Compose's
       * `ListTokens.Divider*Space`). It is a border drawn by CSS, not an `<hr>`: an `<hr>` cannot be
       * a child of a `<ul>`, and a separator between items is not content.
       */
      dividers?: boolean | undefined
    })
  | (ListOwnProps & { variant: 'segmented'; dividers?: undefined })

/**
 * Material 3 list: a vertical index of items (`ListItem`).
 *
 * It is a `<ul role="list">`: the explicit role is needed because, without bullets
 * (`list-style: none`), Safari stops announcing the list with VoiceOver. It takes its container's
 * width and adapts its items to its own width with container queries (not the window's): it is meant
 * to live in a 360 px pane. Since it measures its own width, in a flex row it needs `flex: 1` or a
 * width.
 *
 * Items can be links (`ListItemAction` with `href` or `render`): settings rows that lead to a
 * subpage, results, or the list of a list-detail screen, where the open item has `current`. It does
 * not replace NavigationBar or NavigationRail (the main navigation). A list of options with radios
 * goes inside a `RadioGroup`.
 *
 * ```tsx
 * <List>
 *   <ListItem>
 *     <ListItemLeading><InboxIcon /></ListItemLeading>
 *     <ListItemHeadline><ListItemAction href="/inbox" current>Inbox</ListItemAction></ListItemHeadline>
 *     <ListItemTrailing>24</ListItemTrailing>
 *   </ListItem>
 * </List>
 * ```
 */
export function List({ variant = 'standard', dividers = false, arrowKeys = false, className, children, ...rest }: ListProps) {
  const listProps = {
    ...rest,
    role: 'list',
    className: cx('mk-list', className),
    'data-variant': variant,
    'data-dividers': dividers && variant === 'standard' ? '' : undefined,
  }
  const Ul = arrowKeys ? ListArrowKeys : 'ul'
  if (variant === 'segmented') {
    // Group clona el <ul> con su clase y sus esquinas por posición (ADR-0017).
    return (
      <Group orientation="vertical" render={<Ul {...listProps} />}>
        {children}
      </Group>
    )
  }
  return <Ul {...listProps}>{children}</Ul>
}

/** Vertical alignment of the leading and trailing content: centered (`middle`) or top (`top`). */
export type ListItemAlign = 'middle' | 'top'

export interface ListItemProps extends LiHTMLAttributes<HTMLLIElement> {
  /**
   * Alignment of the leading and trailing content relative to the text. Defaults to `middle`; `top`
   * for text of three lines or more (kit: leading and trailing 10 from the top edge).
   */
  align?: ListItemAlign | undefined
  /** Ref to the `<li>`. */
  ref?: Ref<HTMLLIElement> | undefined
}

/**
 * List item (`<li>`). It takes the parts as children, in this order: `ListItemLeading`,
 * `ListItemOverline`, `ListItemHeadline`, `ListItemSupporting` and `ListItemTrailing` (all optional
 * except the headline). The height comes from the content: at least 52 with one line, 64 with two
 * and 80 with three (kit).
 *
 * Interactive in three ways, one per item:
 * - **Link or button**: `ListItemAction` inside the headline; it covers the whole item. With
 *   `current`, the open item (for example in the detail pane) looks selected.
 * - **Selection**: a `Checkbox`, `RadioButton` or `Switch` as a child, with the text inside it; the
 *   whole row activates it and the text is its name. When checked (checkbox or radio), the item
 *   looks selected.
 * - **Accordion**: `ListItemDetails` with `ListItemSummary`.
 *
 * **Multi-selection of links** (an inbox): a `ListItemCheckbox` (or a `Checkbox`) inside
 * `ListItemLeading` selects the item while its `ListItemAction` still opens it; checked, the item
 * looks selected. See `ListItemCheckbox`.
 *
 * The selected and disabled states come from those controls (`aria-current`, `:checked`,
 * `disabled`), not from props of the item: a content item is neither selected nor disabled, and a
 * screen reader learns that an item is selected from its checked checkbox (a list item has no
 * `aria-selected`).
 *
 * **Dragged:** matekit does not reorder items, but it draws the state. While your app drags an
 * item (with its own drag and drop and keyboard reordering), set `data-dragged` on it: it takes
 * Compose's reorder look (`tertiary-container` with `on-tertiary-container` content, 16 px corners,
 * elevation level 4, a 16 % state layer), over the selected look. Announce the moves yourself, for
 * example in a live region.
 */
export function ListItem({ align = 'middle', className, children, ...rest }: ListItemProps) {
  return (
    <li {...rest} className={cx('mk-list-item', className)} data-align={align === 'top' ? 'top' : undefined}>
      {/* Capa, onda y anillo de la fila de selección (el control es una etiqueta extendida, sin
          átomos propios en la lista). En los demás casos, list.css los oculta. */}
      <StateLayer />
      <Ripple />
      <FocusRing />
      {children}
    </li>
  )
}

/** The kit's type of leading content, which sets its size and shape. */
export type ListItemLeadingVariant = 'icon' | 'avatar' | 'image' | 'video'

export interface ListItemLeadingProps extends HTMLAttributes<HTMLSpanElement> {
  /**
   * - `icon` (the default): a 20 px icon in `on-surface-variant`, or any content. Empty, it is the
   *   kit's 20 px indent (it aligns the text with that of items with an icon).
   * - `avatar`: a 40 px circle (the kit's); an image inside covers it, or initials on
   *   `primary-container`. Another size with `--mk-list-item-avatar-size` on the item or the list,
   *   such as `32px` for search suggestions (Reply); a `ListItemCheckbox` inside follows it.
   * - `image`: 56 × 56, radius 4 and an `outline-variant` border (kit).
   * - `video`: 114 × 64, radius 4 (kit); it shrinks in narrow lists.
   */
  variant?: ListItemLeadingVariant | undefined
  /** Ref to the `<span>`. */
  ref?: Ref<HTMLSpanElement> | undefined
}

/** The item's leading content: an icon, avatar, image, video or an `IconButton`. */
export function ListItemLeading({ variant = 'icon', className, ...props }: ListItemLeadingProps) {
  return <span {...props} className={cx('mk-list-item-leading', className)} data-variant={variant} />
}

/**
 * `ListItemCheckbox` props: those of the native `<input type="checkbox">` (`checked`,
 * `defaultChecked`, `onChange`, `name`, `value`, `disabled`…) and a required accessible name
 * (`label`, `aria-label` or `aria-labelledby`).
 */
export type ListItemCheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'children' | 'aria-label' | 'aria-labelledby'> &
  AccessibleNameProps & {
    /**
     * What the leading content shows while unchecked: initials, an `<img>` or an icon. Decorative
     * (hidden from screen readers): the checkbox is named by `label`. It may be positioned, even with
     * a `z-index` (initials and a photo stacked with `position: absolute`): it stays under the check.
     */
    children?: ReactNode
    /** Ref to the native `<input>`. */
    ref?: Ref<HTMLInputElement> | undefined
  }

/**
 * A checkbox drawn as the item's leading content, for selecting several items whose row is a link
 * (Reply's avatar that turns into a check). It goes inside `ListItemLeading` (`avatar`, `image` or
 * `icon`): unchecked it shows its children; checked, a `primary` circle with a 20 px check in
 * `on-primary`, and the whole item looks selected: `primary-container` with `on-primary-container`
 * content (Reply's selected email), apart from the current item (`ListItemAction current`, the open
 * email: the kit's `secondary-container`). An item that is both looks selected. The check is what
 * tells a selected item apart: in some palettes both containers are the same color. The item's
 * `ListItemAction` still covers the rest of the row.
 *
 * It is a native `<input type="checkbox">` over the leading content (at least 40 × 40, or the
 * whole avatar when `--mk-list-item-avatar-size` makes it smaller), so Space,
 * forms and screen readers work with no extra code; name it per item, since the avatar is not read.
 * `className` and `style` go to the container; the other props, to the `<input>`.
 *
 * ```tsx
 * <ListItem>
 *   <ListItemLeading variant="avatar">
 *     <ListItemCheckbox label={`Select "${subject}"`} checked={selected} onChange={() => toggle(id)}>
 *       <img src={photo} alt="" />
 *     </ListItemCheckbox>
 *   </ListItemLeading>
 *   <ListItemHeadline><ListItemAction href={`/inbox/${id}`}>{subject}</ListItemAction></ListItemHeadline>
 * </ListItem>
 * ```
 *
 * To tell how many are selected, show it as text in a `role="status"` that stays in the page ("2 selected"; a
 * live region mounted together with its text is often not announced). The actions for the selection go in the
 * list's `TopAppBar`, which shows the count as its title while rows are selected.
 */
export function ListItemCheckbox({ label, children, className, style, ref, ...inputProps }: ListItemCheckboxProps) {
  return (
    <span className={cx('mk-list-item-checkbox', className)} style={style}>
      <span className="mk-list-item-checkbox-content" aria-hidden="true">
        {children}
      </span>
      <span className="mk-list-item-checkbox-check" aria-hidden="true">
        <CheckIcon />
      </span>
      <input
        aria-label={label}
        {...inputProps}
        ref={ref}
        type="checkbox"
        className="mk-list-item-checkbox-input"
      />
      <StateLayer />
      <Ripple />
      <FocusRing />
    </span>
  )
}

export interface ListItemTextProps extends HTMLAttributes<HTMLSpanElement> {
  /** Ref to the `<span>`. */
  ref?: Ref<HTMLSpanElement> | undefined
}

/** Text above the headline (Label Medium, `on-surface-variant`). */
export function ListItemOverline({ className, ...props }: ListItemTextProps) {
  return <span {...props} className={cx('mk-list-item-overline', className)} />
}

/**
 * Headline (Body Large, `on-surface`). It wraps, also inside long words, and is not truncated: it is
 * the item's name (that of its `ListItemAction` or its control).
 */
export function ListItemHeadline({ className, ...props }: ListItemTextProps) {
  return <span {...props} className={cx('mk-list-item-headline', className)} />
}

/**
 * Supporting text (Body Medium, `on-surface-variant`). It is truncated to 2 lines with an ellipsis
 * (Material's three-line list); `--mk-list-item-supporting-lines` changes the count (`none`, no
 * truncation). When truncated, screen readers still read it in full.
 */
export function ListItemSupporting({ className, ...props }: ListItemTextProps) {
  return <span {...props} className={cx('mk-list-item-supporting', className)} />
}

/**
 * Trailing content: text (Label Large, `on-surface-variant`), a 20 px icon, both (8 apart) or an
 * `IconButton`. In a list narrower than 320 px, if it is only text, it moves below the headline. A
 * selection control does not go here: it wraps the item's text (see `ListItem`).
 */
export function ListItemTrailing({ className, ...props }: ListItemTextProps) {
  return <span {...props} className={cx('mk-list-item-trailing', className)} />
}

interface ListItemActionOwnProps {
  /** The text of the destination or the action (the headline): it is the accessible name. */
  children?: ReactNode
  /**
   * Current item, for example the one open in the detail pane (`aria-current="page"`): the item looks
   * selected (Secondary Container). If the `render` element already sets `aria-current` (React
   * Router's `NavLink`), it is not needed. For another value (`"true"`, `"step"`), pass
   * `aria-current` directly.
   */
  current?: boolean | undefined
}

/**
 * `ListItemAction` props: with `href`, an `<a>`; with `render`, the element passed (the router's
 * `<Link href="…" />`, ADR-0010); with neither, a `<button type="button">`, the only one that accepts
 * `disabled`.
 */
export type ListItemActionProps =
  | (ListItemActionOwnProps & Omit<ButtonElementProps, keyof ListItemActionOwnProps>)
  | (ListItemActionOwnProps & LinkModeExclusions & Omit<LinkElementProps, keyof ListItemActionOwnProps | keyof LinkModeExclusions>)
  | (ListItemActionOwnProps & LinkModeExclusions & Omit<RenderElementProps, keyof ListItemActionOwnProps | keyof LinkModeExclusions>)

/**
 * The item's action: a link or button whose area covers the whole item (with a pseudo-element), with
 * the state layer, the ripple and the focus ring on the item's edge. It goes inside
 * `ListItemHeadline`, wrapping its text. Other controls of the item (a trailing `IconButton`) stay
 * on top and are focused separately.
 *
 * While it covers the item, its text cannot be selected with the pointer.
 *
 * ```tsx
 * <ListItemHeadline><ListItemAction href="/inbox" current>Inbox</ListItemAction></ListItemHeadline>
 * <ListItemHeadline><ListItemAction onClick={remove}>Delete</ListItemAction></ListItemHeadline>
 * ```
 */
export function ListItemAction(props: ListItemActionProps) {
  const { current, className, children, ...rest } = props
  const aria = current ? { 'aria-current': 'page' as const } : {}
  assertRenderElement('ListItemAction', rest.render)
  return (
    <Interactive {...aria} {...rest} className={cx('mk-list-item-action', className)}>
      <StateLayer />
      <Ripple />
      <FocusRing />
      {children}
    </Interactive>
  )
}

export interface ListItemDetailsProps extends DetailsHTMLAttributes<HTMLDetailsElement> {
  /** Ref to the `<details>`. */
  ref?: Ref<HTMLDetailsElement> | undefined
}

/**
 * An item that expands (accordion): a native `<details>` inside the `ListItem`. The first child is
 * `ListItemSummary` (the row, with the kit's 32 × 40 button); the rest is the content shown when
 * open. `open` and `onToggle` are the native element's; with the same `name` on several, one opens
 * at a time.
 *
 * ```tsx
 * <ListItem>
 *   <ListItemDetails name="help">
 *     <ListItemSummary><ListItemHeadline>How long does shipping take?</ListItemHeadline></ListItemSummary>
 *     <p>Between 2 and 5 business days.</p>
 *   </ListItemDetails>
 * </ListItem>
 * ```
 */
export function ListItemDetails({ className, ...props }: ListItemDetailsProps) {
  return <details {...props} className={cx('mk-list-item-details', className)} />
}

export interface ListItemSummaryProps extends HTMLAttributes<HTMLElement> {
  /** Ref to the `<summary>`. */
  ref?: Ref<HTMLElement> | undefined
}

/**
 * The row of a `ListItemDetails` (`<summary>`): the item's parts and, at the end, the 32 × 40
 * indicator that rotates on open. Enter and Space open and close it; its accessible name is its
 * text. It does not accept other controls inside (that would be a nested interactive).
 */
export function ListItemSummary({ className, children, ...props }: ListItemSummaryProps) {
  return (
    <summary {...props} className={cx('mk-list-item-summary', className)}>
      <StateLayer />
      <Ripple />
      <FocusRing />
      {children}
      <span className="mk-list-item-expand" aria-hidden="true">
        <ExpandMoreIcon />
      </span>
    </summary>
  )
}
