// Lee docs/diagnostics.md (el catálogo, ADR-0028) para la sección Diagnostics de cada página: por
// código, el nivel, la causa y el arreglo. Los textos del catálogo están en inglés (son salida de la
// librería). Sin React: lo prueba tests/site.test.ts en Node.

export interface CatalogEntry {
  code: string
  kind: 'error' | 'warning'
  /** La viñeta **Cause:** (o el primer párrafo si no la tiene), en Markdown corto. */
  cause: string
  fix: string
}

/** El enlace a la entrada en el repositorio (el mismo que ponen los mensajes, `CATALOG_URL`). */
export const CATALOG_URL = 'https://github.com/jrodrigopuca/matekit/blob/main/docs/diagnostics.md'
export const catalogLink = (code: string) => `${CATALOG_URL}#${code.toLowerCase()}`

/** El texto de la viñeta `- **Nombre:** …` con sus líneas de continuación, o `''`. */
function bullet(body: string, name: string): string {
  const lines = body.split('\n')
  const start = lines.findIndex((l) => l.startsWith(`- **${name}:**`))
  if (start < 0) return ''
  const out = [lines[start]!.slice(`- **${name}:**`.length).trim()]
  for (let i = start + 1; i < lines.length && /^\s{2,}\S/.test(lines[i]!); i++) out.push(lines[i]!.trim())
  return out.join(' ')
}

export function parseCatalog(markdown: string): Map<string, CatalogEntry> {
  const entries = new Map<string, CatalogEntry>()
  const parts = markdown.split(/^## /m).slice(1)
  for (const part of parts) {
    const code = part.slice(0, part.indexOf('\n')).trim()
    if (!/^MK_[A-Z_]+$/.test(code)) continue
    const body = part.slice(part.indexOf('\n') + 1)
    const kind = /^error/.test(bullet(body, 'Kind')) ? 'error' : 'warning'
    const firstParagraph = body.trim().split(/\n\s*\n/).find((p) => !p.startsWith('-')) ?? ''
    entries.set(code, { code, kind, cause: bullet(body, 'Cause') || firstParagraph.replace(/\s+/g, ' '), fix: bullet(body, 'Fix') })
  }
  return entries
}
