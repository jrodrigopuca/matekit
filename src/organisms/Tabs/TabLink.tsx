// Organismo universal (ADR-0003): sin estado, efectos, contexto ni eventos; no lleva 'use client'.
// Pestaña de navegación entre páginas (ADR-0023): un enlace con el aspecto de una pestaña, no una
// pestaña APG. Va dentro de `TabNav`. Activo por `aria-current="page"`, como los destinos de
// NavigationBar (src/internal/navigation-item.tsx); un `<a>` con `href` o el `Link` del enrutador
// con `render` (ADR-0010, átomo Interactive). Tab recorre los enlaces uno por uno, como en
// cualquier lista de enlaces (sin foco itinerante ni flechas).

import {
  Interactive,
  type LinkElementProps,
  type RenderElementProps,
} from '../../atoms/Interactive/Interactive.tsx'
import { assertRenderElement, cx } from '../../internal/interactive.tsx'
import { tabContent, warnIfUnnamed } from './tab-content.tsx'
import type { ReactNode } from 'react'

interface TabLinkOwnProps {
  /**
   * The current page: sets `aria-current="page"` and shows the indicator. The app decides it
   * (comparing with the route). Not needed if the `render` element already sets `aria-current`
   * (React Router's `NavLink`). The same name as the navigation destinations and `ListItemAction`.
   */
  current?: boolean | undefined
  /** Icon, label (text or `TabLabel`) and, if needed, a `Badge`. Icon only: `aria-label`. */
  children?: ReactNode
}

/** With `href`, an `<a>`. */
export type TabLinkAnchorProps = TabLinkOwnProps & LinkElementProps
/** With `render`, the element passed (the router's `Link`), cloned with the classes and the content. */
export type TabLinkRenderProps = TabLinkOwnProps & RenderElementProps
export type TabLinkProps = TabLinkAnchorProps | TabLinkRenderProps

/**
 * A `TabNav` link, with the look of a tab.
 *
 * ```tsx
 * // Next.js (App Router): the link can be a Server Component.
 * <TabLink current={pathname === '/account/profile'} render={<Link href="/account/profile" />}>Profile</TabLink>
 * ```
 */
export function TabLink(props: TabLinkProps) {
  const { current, className, children, ...rest } = props
  assertRenderElement('TabLink', rest.render)
  const content = tabContent(children)
  warnIfUnnamed('TabLink', content.hasLabel, rest)
  return (
    <Interactive
      {...(current ? { 'aria-current': 'page' as const } : {})}
      {...rest}
      {...content.data}
      className={cx('mk-tab', className)}
    >
      {content.children}
    </Interactive>
  )
}
