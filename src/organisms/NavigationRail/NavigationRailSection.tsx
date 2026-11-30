'use client'
// Partes interactivas del rail (ADR-0003, ADR-0029): la sección y su título comparten por contexto el
// id que nombra el grupo, con la base común de las etiquetas de grupo (src/internal/group-label.tsx,
// la misma de MenuGroupLabel, SelectGroupLabel y SearchSuggestionGroupLabel; ADR-0039). Por el
// contexto son cliente; NavigationRail y sus destinos siguen universales: desde un Server Component,
// la sección es un límite cliente y los destinos que recibe como hijos se siguen dibujando en el
// servidor. Alternativa descartada: una sección universal que busca su título entre los hijos y le da
// un id con useId, sin registro ni contexto; no podía avisar de un título fuera de su sección
// (MK_PART_OUTSIDE_PARENT necesita contexto) y dejaba sin nombre una sección cuyo título dibuja un
// componente propio. Para que el HTML del servidor salga nombrado igual, la sección hace esa misma
// búsqueda solo como pista del estado inicial (`useGroupLabel(…, initialLabel)`); el registro manda
// después de montar.
//
// Marcado: el rail no tiene semántica de lista (sus destinos son hijos directos del <nav>), así que la
// sección es un <div role="group"> con aria-labelledby y el título un <div> (el de la base): sin
// listas que romper. Los destinos siguen en el orden del documento: la sección no es una parada de Tab.
//
// El divisor entre secciones no es un elemento: lo dibuja el CSS (navigation-rail.css) según los
// hermanos de la sección, que el componente no conoce.

import { Children, createContext, Fragment, isValidElement, use, type HTMLAttributes, type ReactNode, type Ref } from 'react'
import { GroupLabel, useGroupLabel, type GroupLabelRegistry } from '../../internal/group-label.tsx'
import { partOutsideParent } from '../../internal/diagnostics.ts'
import { cx } from '../../internal/interactive.tsx'

const NavigationRailSectionContext = createContext<GroupLabelRegistry | null>(null)

export interface NavigationRailSectionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'role'> {
  /** Ref to the group element. */
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * A titled group of destinations inside the expanded `NavigationRail` or the `ModalNavigationRail`,
 * where there is no destination limit and a long list reads better in named groups. It is a
 * `role="group"` named by its `NavigationRailSectionLabel` (your own `aria-labelledby` or
 * `aria-label` wins); without a label it is only a visual group, with no role.
 *
 * ```tsx
 * <ModalNavigationRail open={open} onClose={() => setOpen(false)}>
 *   <NavigationRailSection>
 *     <NavigationRailSectionLabel>Library</NavigationRailSectionLabel>
 *     <NavigationRailItem href="/albums" current>
 *       <NavigationRailItemLabel>Albums</NavigationRailItemLabel>
 *     </NavigationRailItem>
 *     <NavigationRailItem href="/artists">
 *       <NavigationRailItemLabel>Artists</NavigationRailItemLabel>
 *     </NavigationRailItem>
 *   </NavigationRailSection>
 *   <NavigationRailSection>
 *     <NavigationRailSectionLabel>Playlists</NavigationRailSectionLabel>
 *     …
 *   </NavigationRailSection>
 * </ModalNavigationRail>
 * ```
 *
 * - **Divider:** the rail draws a 1 px `outline-variant` line between a section and the destination
 *   or section next to it (never next to `NavigationRailHeader`), inset 36 px on each side (where the
 *   destinations' content starts), with no extra space: the next title starts right below it (the
 *   kit's navigation drawer).
 * - **Collapsed rail:** the title is hidden (it still names the group) and the dividers stay,
 *   aligned with the indicators, so the grouping is still visible.
 * - **Keyboard:** unchanged. The section is not a Tab stop; Tab goes through the destinations in
 *   document order, and `current` works as usual.
 * - **Destination count:** the collapsed rail's warning (`MK_NAVIGATION_TOO_MANY_DESTINATIONS`)
 *   counts the destinations inside sections too.
 * - Not for `NavigationBar` or `NavigationSuite`: 5 or 7 destinations need no groups.
 */
export function NavigationRailSection({ className, children, ...props }: NavigationRailSectionProps) {
  const { registry, labelledBy } = useGroupLabel(props['aria-labelledby'], findLabel(children))
  const named = labelledBy !== undefined || props['aria-label'] !== undefined
  return (
    <NavigationRailSectionContext value={registry}>
      <div
        {...props}
        role={named ? 'group' : undefined}
        aria-labelledby={labelledBy}
        className={cx('mk-navigation-rail-section', className)}
      >
        {children}
      </div>
    </NavigationRailSectionContext>
  )
}

// La pista para el HTML del servidor: el título entre los hijos directos o dentro de fragmentos (no ve
// uno que dibuja un componente propio; ese se registra al montar).
function findLabel(children: ReactNode): { id?: string | undefined } | null {
  for (const child of Children.toArray(children)) {
    if (!isValidElement<{ id?: string; children?: ReactNode }>(child)) continue
    if (child.type === NavigationRailSectionLabel) return { id: child.props.id }
    if (child.type === Fragment) {
      const found = findLabel(child.props.children)
      if (found) return found
    }
  }
  return null
}

export interface NavigationRailSectionLabelProps extends HTMLAttributes<HTMLDivElement> {
  /** Ref to the label element. */
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * The title of a `NavigationRailSection`, which names the group (`aria-labelledby`): 56 px tall,
 * Label Medium Emphasized in `tertiary` (smaller and in another color than the destinations, so it does not read
 * as one), starting where the destinations' content starts (their icon, or
 * their label when they have none) and truncated with an ellipsis if it does not fit. It is not focusable. With the rail collapsed it is hidden but still
 * names the group. Outside a `NavigationRailSection` it throws (`MK_PART_OUTSIDE_PARENT`).
 */
export function NavigationRailSectionLabel({ className, ...props }: NavigationRailSectionLabelProps) {
  const registry = use(NavigationRailSectionContext)
  if (!registry) throw partOutsideParent('NavigationRailSectionLabel', 'NavigationRailSection')
  // La base pone el marcado, la clase común y el registro del id.
  return <GroupLabel {...props} registry={registry} className={cx('mk-navigation-rail-section-label', className)} />
}
