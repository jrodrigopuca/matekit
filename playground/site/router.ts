// Rutas del sitio por hash (docs/research/13-playground-documentacion.md, D6):
// `#pagina`, `#pagina/seccion` y `#pagina?parametros` (también `#pagina/seccion?parametros`).
// Los `#id` de siempre no cambian; la raíz sin hash es la página de inicio.
// Sin React: lo prueba tests/site.test.ts en Node.

export interface Route {
  /** El id de la página; `''` sin hash (la página de inicio). */
  page: string
  /** El id del elemento de la sección dentro de la página, o `null`. */
  section: string | null
  /** Lo que sigue a `?`, sin el signo (parámetros de prueba de la página, como `open=basic`). */
  query: string
}

export function parseHash(hash: string): Route {
  const raw = hash.startsWith('#') ? hash.slice(1) : hash
  const q = raw.indexOf('?')
  const path = q < 0 ? raw : raw.slice(0, q)
  const query = q < 0 ? '' : raw.slice(q + 1)
  const slash = path.indexOf('/')
  let page = slash < 0 ? path : path.slice(0, slash)
  let section = slash < 0 ? null : path.slice(slash + 1) || null
  try {
    page = decodeURIComponent(page)
    if (section) section = decodeURIComponent(section)
  } catch {
    // Un % suelto: queda como vino (y la página no se va a encontrar).
  }
  return { page, section, query }
}

/** El hash de una ruta; la página de inicio sin sección ni parámetros es `#` (la raíz). */
export function hashOf(route: { page: string; section?: string | null; query?: string }): string {
  const section = route.section ? `/${route.section}` : ''
  const query = route.query ? `?${route.query}` : ''
  return `#${route.page}${section}${query}`
}
