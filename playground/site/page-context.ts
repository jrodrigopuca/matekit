// Lo que una página necesita saber de sí misma (id para los enlaces a sus secciones, nombre y grupo
// para el encabezado). Lo pone el armazón alrededor de la página montada.
import { createContext, useContext } from 'react'

export interface PageInfo {
  id: string
  label: string
  group: string
}

export const PageContext = createContext<PageInfo>({ id: '', label: '', group: '' })
export const usePage = () => useContext(PageContext)

/** El `href` de una sección de la página actual (`#select/api-select`). */
export const sectionHref = (page: string, section: string) => `#${page}/${section}`
