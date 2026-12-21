// Módulo interno universal (ADR-0003): sin estado, efectos, contexto ni eventos. No se exporta
// desde src/index.ts. La elección del elemento (`<a>`, `<button>` o el de `render`, ADR-0010) es
// pública y vive en el átomo `Interactive` (src/atoms/Interactive/, ADR-0020). Acá queda lo que
// los componentes comparten alrededor de él y no es API pública: `cx`, el chequeo de `render` con
// el nombre del componente y los tipos de botón que también puede ser enlace (Button, IconButton).

import { isValidElement, type ReactElement } from 'react'
import { renderNotElement } from './diagnostics.ts'
import { resolveLazy } from './lazy-element.ts'
import type {
  ButtonElementProps,
  LinkElementProps,
  RenderedProps,
  RenderElementProps,
} from '../atoms/Interactive/Interactive.tsx'

export const cx = (base: string, extra: string | undefined) => (extra ? `${base} ${extra}` : base)

// Lanza el error de `render` inválido (`MK_RENDER_NOT_ELEMENT`) con el nombre del componente que lo
// recibió. `Interactive`
// lo llama con su propio nombre; un componente que dibuja un `<Interactive>` lo llama antes con
// el suyo (`assertRenderElement('Fab', rest.render)`), para que el mensaje nombre lo que escribió
// quien lo usa. Con `render` sin definir no hace nada. Un elemento que llega como nodo `lazy` vale: para
// clonarlo hay que resolverlo con `resolveLazy`, como `Interactive`.
export function assertRenderElement(
  name: string,
  render: unknown,
): asserts render is ReactElement<RenderedProps> | undefined {
  if (render !== undefined && !isValidElement(resolveLazy(render))) {
    throw renderNotElement(name, render, 'render={<Link href="/" />}')
  }
}

/**
 * What only makes sense in the `<button>` form, and the types reject on a link:
 * - `selected` (toggle, `aria-pressed`): a link navigates, it is not switched on and off.
 * - `disabled` and `aria-disabled`: an `<a>` has no `disabled`, and ARIA in HTML advises against
 *   `aria-disabled="true"` on an `<a href>` (the link keeps working); to announce an unavailable
 *   destination, it says to remove the `href`. Here that is the `<button disabled>` form.
 */
export interface LinkModeExclusions {
  selected?: never
  disabled?: never
  'aria-disabled'?: never
  'aria-pressed'?: never
}

/**
 * Props of a button that can also be a link (Button, IconButton): its own (`Own`) plus one of the
 * three forms of ADR-0010. Only the `<button>` form accepts `selected` and `disabled`.
 */
export type ToggleButtonOrLinkProps<Own> =
  | (Own & {
      /**
       * Makes it a toggle button (`aria-pressed`), selected or not; when undefined, a plain button.
       * Only in the `<button>` form.
       */
      selected?: boolean | undefined
    } & Omit<ButtonElementProps, keyof Own | 'selected'>)
  | (Own & LinkModeExclusions & Omit<LinkElementProps, keyof Own | keyof LinkModeExclusions>)
  | (Own & LinkModeExclusions & Omit<RenderElementProps, keyof Own | keyof LinkModeExclusions>)
