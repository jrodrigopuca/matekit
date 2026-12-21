'use client'
// Parte cliente de `Pane` (ADR-0057, como TopAppBarScroll en ADR-0024 y PaneScaffoldGrid en ADR-0053): `Pane`
// sigue universal, arma su elemento con layoutElement (el `<div>` o el de `render`, con sus props, su `ref` y los
// hijos) y lo pasa acá como único hijo. Esta pieza solo lee del contexto del scaffold cuál es el panel actual y,
// si es este, le suma `role="main"` con cloneElement. No toca a los hijos: lo que llegó renderizado desde un
// Server Component sigue siéndolo; lo que se hidrata es este envoltorio.
//
// Cambia un atributo, nunca el tipo del elemento: al cambiar `pane` el panel no se vuelve a montar y conserva su
// estado y lo desplazado (ADR-0030).
//
// No se pone el rol si:
// - no hay scaffold (un `Pane` suelto) o el scaffold tiene `mainLandmark={false}`;
// - el panel no es el actual;
// - la app eligió la semántica: un `role` propio (en el `Pane` o en el elemento de `render`; un `role` undefined
//   no cuenta, así la receta `role={main('list')}` sigue igual) o un elemento de `render` que ya es un landmark
//   (`<main>` ya es main; un `<nav>` o un `<aside>` dejarían de ser lo que son).

import { cloneElement, isValidElement, type ReactNode } from 'react'
import { resolveLazy } from '../../internal/lazy-element.ts'
import type { PaneName } from './PaneScaffold.tsx'
import { usePaneScaffoldLandmark } from './PaneScaffoldGrid.tsx'

// Elementos que ya son un landmark por sí mismos (o lo son según dónde estén, como <header> y <footer>): la app
// eligió su semántica con `render`, y un role="main" se la pisaría.
const OWN_LANDMARK = new Set(['main', 'nav', 'aside', 'search', 'header', 'footer'])

export function PaneElement({ name, children }: { name: PaneName; children: ReactNode }) {
  const scaffold = usePaneScaffoldLandmark()
  if (!scaffold || !scaffold.mainLandmark || scaffold.pane !== name) return children
  // Si `Pane` se dibuja en un Server Component, su elemento puede llegar como nodo `lazy`.
  const element = resolveLazy(children)
  if (!isValidElement<{ role?: string | undefined }>(element)) return children
  if (element.props.role !== undefined) return element
  if (typeof element.type === 'string' && OWN_LANDMARK.has(element.type)) return element
  return cloneElement(element, { role: 'main' })
}
