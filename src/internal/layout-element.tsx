// Módulo interno universal (ADR-0003): sin estado, efectos, contexto ni eventos. No se exporta
// desde src/index.ts. Elige el elemento de las piezas de disposición, Stack y Group (ADR-0017),
// de TopAppBar (ADR-0024, con <header> en lugar de <div>) y de la superficie de Card (M9): un <div> o el elemento de `render` (la misma forma que ADR-0010 para los destinos, pero sin
// enlaces ni botones: acá `render` sirve para dar semántica, como <ul>, <nav> o <fieldset>).

import {
  cloneElement,
  createElement,
  isValidElement,
  type CSSProperties,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react'
import { renderNotElement } from './diagnostics.ts'
import { cx } from './interactive.tsx'
import { resolveLazy } from './lazy-element.ts'

/** Props the `render` element receives when it is cloned. */
export interface LayoutRenderedProps {
  className?: string | undefined
  style?: CSSProperties | undefined
  children?: ReactNode
  ref?: Ref<HTMLElement> | undefined
}

/** Props shared by Stack and Group: those of any HTML element, `ref` and `render`. */
export interface LayoutElementProps extends HTMLAttributes<HTMLElement> {
  /** Ref to the element (the `<div>`, or the `render` element if it does not bring its own). */
  ref?: Ref<HTMLElement> | undefined
  /**
   * The element rendered instead of the `<div>`, so as not to add a `<div>` without semantics:
   * `render={<ul />}`, `render={<nav aria-label="…" />}`, `render={<fieldset />}`. It is cloned
   * with the component's class added (its own is kept), its layout attributes, the other props and
   * the children; its own props win, and its `style` is merged with the component's.
   */
  render?: ReactElement<LayoutRenderedProps> | undefined
}

export type LayoutTag = 'div' | 'header' | 'span' | 'p' | `h${1 | 2 | 3 | 4 | 5 | 6}`

// Dibuja el elemento de una pieza de disposición.
//
// name: nombre del componente, para el mensaje de error.
// className: clases del componente (ya combinadas con la `className` del uso).
// style: estilo del componente (ya combinado con el `style` del uso), o undefined.
// props: el resto de las props (incluidas `render` y `ref`) y los atributos `data-*` que
//   agregue el componente.
// tag: el elemento sin `render`: `div` (Stack, Group y Card), `header` (TopAppBar), `span`
//   (VisuallyHidden, que vale dentro de un texto), o `p` y `h1` a `h6` (Text, ADR-0059).
// example: el `render` de ejemplo del error si no llega un elemento (Card: `<article />`).
export function layoutElement(
  name: string,
  className: string,
  style: CSSProperties | undefined,
  props: Omit<LayoutElementProps, 'className' | 'style'> & Record<`data-${string}`, string | undefined>,
  children: ReactNode,
  tag: LayoutTag = 'div',
  example = 'render={<ul />}',
): ReactElement {
  const { render, ...rest } = props
  if (render === undefined) {
    return createElement(tag, { ...rest, className, style }, children)
  }
  const element = resolveLazy(render)
  if (!isValidElement<LayoutRenderedProps>(element)) {
    throw renderNotElement(name, render, example)
  }
  const own = element.props
  const mergedStyle = style || own.style ? { ...style, ...own.style } : undefined
  return cloneElement(element, {
    ...rest,
    ...own,
    className: cx(className, own.className),
    style: mergedStyle,
    children,
  } as LayoutRenderedProps)
}
