// Acceso tipado a los datos de API generados (pnpm docs:api, ADR-0037).
import data from '../generated/api.json' with { type: 'json' }
import type { ApiComponent, ApiData } from '../../scripts/build-api.ts'

export type { ApiComponent, ApiData, ApiForm, ApiInherits, ApiProp } from '../../scripts/build-api.ts'

export const API = data as ApiData

export const apiOf = (name: string): ApiComponent | undefined => API.components[name]

/** Los componentes exportados desde una carpeta de src/ (`organisms/Select`), en el orden del índice. */
export const componentsIn = (...folders: string[]): string[] =>
  Object.values(API.components)
    .filter((c) => folders.some((f) => c.file.startsWith(`src/${f}/`)))
    .map((c) => c.name)

export const ADR_BASE = 'https://github.com/jrodrigopuca/matekit/blob/main/docs/adr/'
export const SOURCE_BASE = 'https://github.com/jrodrigopuca/matekit/blob/main/'

/** Enlace y título (en español) de un ADR por número (`10` o `'0010'`). */
export function adr(n: number | string) {
  const key = String(n).padStart(4, '0')
  const entry = API.adrs[key]
  return { label: `ADR-${key}`, href: entry ? ADR_BASE + entry.file : `${ADR_BASE}README.md`, title: entry?.title ?? '' }
}
