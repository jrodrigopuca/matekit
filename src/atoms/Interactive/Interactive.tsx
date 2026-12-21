// Átomo universal (ADR-0003): sin estado, efectos, contexto ni eventos; no lleva 'use client'.
// Elige el elemento interactivo según ADR-0010 y ADR-0020: con `href` un `<a>`, sin `href` un
// `<button type="button">`, con `render` el elemento que se pase. Es la única fuente de esa lógica:
// la usan Button, IconButton, los FAB, los destinos de NavigationBar y NavigationRail
// (src/internal/navigation-item.tsx), CardPrimaryAction, ListItemAction y los chips de una acción
// (src/molecules/Chip/chip-element.tsx), y quien arme un control propio con StateLayer, FocusRing
// y Ripple. No trae estilos, átomos, estado activo ni reglas de deshabilitado: eso es de cada
// componente.
//
// cloneElement e isValidElement también existen en la versión de React para Server Components
// (react.react-server.js), así que esto corre en el servidor.

import {
  cloneElement,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react'
import { assertRenderElement } from '../../internal/interactive.tsx'
import { resolveLazy } from '../../internal/lazy-element.ts'

/** Props the `render` element receives when cloned (those of an `<a>`, plus whatever the router asks for). */
export type RenderedProps = {
  className?: string | ((...args: never[]) => string | undefined) | undefined
  children?: ReactNode
  ref?: Ref<HTMLElement> | undefined
}

/** With `href`, the element is an `<a>`. */
export type LinkElementProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> & {
  /** The link's destination: with it, the element is an `<a>`. */
  href: string
  render?: undefined
  /** Ref to the `<a>`. */
  ref?: Ref<HTMLAnchorElement> | undefined
}

/** Without `href`, the element is a `<button type="button">`. */
export type ButtonElementProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  href?: undefined
  render?: undefined
  /** Ref to the `<button>`. */
  ref?: Ref<HTMLButtonElement> | undefined
}

/** With `render`, the element you pass (the router's `Link`). */
export type RenderElementProps = Omit<HTMLAttributes<HTMLElement>, 'children'> & {
  /**
   * The element rendered instead of the `<a>`: for example `<Link href="/" />` from Next.js or
   * React Router. It is cloned, adding the classes (its own are kept), the other props and the
   * content as children; its own props win. It must pass `className`, `aria-*`, `ref` and the
   * children on to the `<a>` it renders, as those two do. Its children are replaced.
   */
  render: ReactElement<RenderedProps>
  href?: undefined
  /** Ref to the element `render` renders, if that element does not bring its own. */
  ref?: Ref<HTMLElement> | undefined
}

/**
 * Props of `Interactive`: one of three forms, plus `className` and the content.
 * - With `href`: an `<a>` with its attributes (`target`, `download`…) and `ref` to the `<a>`.
 * - Without `href` or `render`: a `<button>` with its attributes (`disabled`, `type`…) and `ref`
 *   to the `<button>`. `type` is `"button"` unless you pass another.
 * - With `render`: the element you pass, cloned (see `render`).
 * `href` and `render` don't go together.
 */
export type InteractiveProps = (LinkElementProps | ButtonElementProps | RenderElementProps) & {
  /** The element's content (the atoms and the control's text or icons). */
  children?: ReactNode
}

// Une dos listas de clases; sin ninguna, `undefined` (el elemento queda sin `class`).
const joinClasses = (a: string | undefined, b: string | undefined) => (a && b ? `${a} ${b}` : a || b || undefined)

/**
 * A control's interactive element: an `<a>`, a `<button>` or the `render` element. Use it as the
 * base for your own controls that behave like matekit's: the `StateLayer`, `Ripple` and
 * `FocusRing` atoms go as children and activate on their own with the element's pseudo-classes
 * (`:hover`, `:focus-visible`, `:active`, `:disabled`). It adds no styles or atoms, and no active
 * or disabled state: the control decides that. The control's CSS sets shape and color, and
 * `outline: none` (`FocusRing` draws the ring; otherwise the browser adds its own).
 *
 * **The three forms** (ADR-0010, ADR-0020):
 * - With `href`, a real `<a href>`: it opens in another tab, can be copied, and screen readers
 *   announce it as a link.
 * - Without `href` or `render`, a `<button type="button">` (it doesn't submit forms;
 *   `type="submit"` does, if you pass it). `type={undefined}` also stays `"button"`.
 * - With `render`, the element you pass, for example the Next.js or React Router `Link`, to
 *   navigate without reloading. `href` and `render` don't go together (the types reject it).
 *
 * **The `render` contract** (public API):
 * - It takes an **element** (`render={<Link href="/" />}`), not a component (`render={Link}`):
 *   anything else throws an error that explains it.
 * - It is cloned with `cloneElement`. It receives the other props of `Interactive` (attributes,
 *   `aria-*`, `data-*`, events, `ref`) and **its own props win**, including its `ref`: if both
 *   have one, the element's arrives (they are not combined, to avoid hooks in a universal atom).
 * - Classes **are combined**: `Interactive`'s first, then the element's. If the element's
 *   `className` is a function of its state (React Router's `NavLink`), it is wrapped: the function
 *   receives the same arguments and its result is added to `Interactive`'s classes.
 * - **Its children are replaced** by `Interactive`'s, without a warning.
 * - The element must pass `className`, `aria-*`, `ref` and the children on to the `<a>` (or
 *   whatever it renders), as the Next.js and React Router `Link` do; otherwise matekit can't tell.
 *
 * ```tsx
 * // A custom control: .my-control sets shape, color and `outline: none`; the atoms, the states.
 * function MyControl({ className, children, ...props }: InteractiveProps) {
 *   return (
 *     <Interactive {...props} className={['my-control', className].filter(Boolean).join(' ')}>
 *       <StateLayer />
 *       <Ripple />
 *       <FocusRing />
 *       {children}
 *     </Interactive>
 *   )
 * }
 *
 * <MyControl href="/help">Help</MyControl>                       // <a href="/help">
 * <MyControl onClick={save}>Save</MyControl>                     // <button type="button">
 * <MyControl render={<Link href="/orders" />}>Orders</MyControl> // the Next.js Link's <a>
 * <MyControl render={<NavLink to="/orders" className={({ isActive }) => (isActive ? 'on' : '')} />}>
 *   Orders
 * </MyControl>                                                   // React Router NavLink
 * ```
 */
export function Interactive(props: InteractiveProps): ReactElement {
  const { render, className, children, ...rest } = props
  if (render !== undefined) {
    assertRenderElement('Interactive', render)
    const element = resolveLazy(render) as ReactElement<RenderedProps>
    const own = element.props
    // El NavLink de React Router acepta className como función de su estado: se respeta.
    const ownClass = own.className
    const merged =
      typeof ownClass === 'function'
        ? (...args: never[]) => joinClasses(className, ownClass(...args))
        : joinClasses(className, ownClass)
    return cloneElement(element, { ...rest, ...own, className: merged, children } as RenderedProps)
  }

  if (rest.href !== undefined) {
    const anchor = rest as Omit<LinkElementProps, 'render' | 'className'>
    return (
      <a {...anchor} className={className}>
        {children}
      </a>
    )
  }

  const button = rest as Omit<ButtonElementProps, 'render' | 'className'>
  // `type` explícitamente undefined también queda en "button" (si no, React lo omitiría y el
  // botón enviaría el formulario).
  return (
    <button {...button} type={button.type ?? 'button'} className={className}>
      {children}
    </button>
  )
}
