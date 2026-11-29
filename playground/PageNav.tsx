import { Fragment, useEffect, useId, useRef } from 'react'
import {
  Divider,
  List,
  ListItem,
  ListItemAction,
  ListItemHeadline,
  ModalNavigationRailClose,
  NavigationRailHeader,
  NavigationRailItem,
  NavigationRailItemLabel,
  Stack,
} from '@matekit/react'

export interface NavEntry {
  id: string
  label: string
  href: string
}

export interface NavGroup {
  id: string
  label: string
  entries: readonly NavEntry[]
}

interface PageNavProps {
  /**
   * `list` (por defecto): el panel lateral, un `<nav>` con una List por grupo. `rail`: el contenido
   * del `ModalNavigationRail` del menú de páginas en pantallas chicas (el rail ya pone el `<nav>`):
   * el botón de cerrar arriba y, por grupo, un encabezado y sus `NavigationRailItem` sin icono.
   * La búsqueda de la cabecera reemplaza al filtro que tenía (D5): el panel queda como índice.
   */
  variant?: 'list' | 'rail'
  groups: readonly NavGroup[]
  current: string
}

/**
 * Navegación del sitio: los grupos por tarea (D4) con enlaces de hash y la página actual con
 * `aria-current="page"`. Los enlaces navegan solos (cambian el hash); un clic con modificador abre
 * otra pestaña como cualquier enlace.
 */
export function PageNav({ variant = 'list', groups, current }: PageNavProps) {
  const baseId = useId()
  const navRef = useRef<HTMLElement>(null)

  // La página actual queda a la vista al montar (por ejemplo, al entrar por URL a una del final).
  // En el rail lo hace el foco inicial, que va al destino actual.
  useEffect(() => {
    navRef.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' })
  }, [])

  if (variant === 'rail') {
    return (
      <>
        <NavigationRailHeader>
          <ModalNavigationRailClose label="Close navigation" />
        </NavigationRailHeader>
        {groups.map((group, index) => {
          const labelId = `${baseId}${group.id}`
          return (
            <Fragment key={group.id}>
            {/* Secciones separadas como en el panel de navegación de Material 3 (el título solo no alcanza). */}
            {index > 0 && <Divider decorative inset="both" className="pg-nav-rail-divider" />}
            <div role="group" aria-labelledby={labelId} className="pg-nav-rail-group">
              <span id={labelId} className="pg-nav-group">
                {group.label}
              </span>
              {group.entries.map(({ id, label, href }) => (
                <NavigationRailItem key={id} href={href} current={id === current}>
                  <NavigationRailItemLabel>{label}</NavigationRailItemLabel>
                </NavigationRailItem>
              ))}
            </div>
            </Fragment>
          )
        })}
      </>
    )
  }

  return (
    <nav ref={navRef} className="pg-nav" aria-label="Documentation">
      <Stack gap={200}>
        {groups.map((group, index) => {
          const labelId = `${baseId}${group.id}`
          return (
            <Stack key={group.id} gap={50}>
              {index > 0 && <Divider decorative className="pg-nav-divider" />}
              <span id={labelId} className="pg-nav-group">
                {group.label}
              </span>
              <List aria-labelledby={labelId}>
                {group.entries.map(({ id, label, href }) => (
                  <ListItem key={id}>
                    <ListItemHeadline>
                      <ListItemAction href={href} current={id === current}>
                        {label}
                      </ListItemAction>
                    </ListItemHeadline>
                  </ListItem>
                ))}
              </List>
            </Stack>
          )
        })}
      </Stack>
    </nav>
  )
}
