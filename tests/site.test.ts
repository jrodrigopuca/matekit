// Lógica pura del sitio de documentación (playground/site/): rutas por hash, índice de búsqueda,
// lectura del catálogo de diagnósticos y el script de la apariencia guardada (M22). Lo que dibuja cada página se revisa a mano (capturas).
// Uso: pnpm test

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { hashOf, parseHash } from '../playground/site/router.ts'
import { search, score, words, type SearchEntry } from '../playground/site/search-index.ts'
import { CATALOG_URL, parseCatalog } from '../playground/site/diagnostics-catalog.ts'
import { APPEARANCE_KEY, appearanceScript } from '../playground/site/appearance-script.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

test('rutas: los #id de siempre, secciones, parámetros y la raíz', () => {
  assert.deepEqual(parseHash(''), { page: '', section: null, query: '' })
  assert.deepEqual(parseHash('#'), { page: '', section: null, query: '' })
  assert.deepEqual(parseHash('#button'), { page: 'button', section: null, query: '' })
  assert.deepEqual(parseHash('#dialog?open=basic'), { page: 'dialog', section: null, query: 'open=basic' })
  assert.deepEqual(parseHash('#button/api'), { page: 'button', section: 'api', query: '' })
  assert.deepEqual(parseHash('#select/api-selectoption'), { page: 'select', section: 'api-selectoption', query: '' })
  assert.deepEqual(parseHash('#dialog/test-bench?open=form'), { page: 'dialog', section: 'test-bench', query: 'open=form' })
  assert.deepEqual(parseHash('#button/'), { page: 'button', section: null, query: '' })
  assert.deepEqual(parseHash('#%E0'), { page: '%E0', section: null, query: '' })
})

test('rutas: hashOf es la inversa de parseHash', () => {
  for (const h of ['#button', '#button/api', '#dialog?open=basic', '#dialog/test-bench?open=form'])
    assert.equal(hashOf(parseHash(h)), h)
  assert.equal(hashOf({ page: '' }), '#')
})

const entries: SearchEntry[] = [
  { kind: 'page', target: 'select', title: 'Select', context: 'Inputs', terms: ['SelectOption', 'SelectContent', 'dropdown'] },
  { kind: 'page', target: 'dialog', title: 'Dialog', context: 'Containment', terms: ['DialogHeadline'] },
  { kind: 'prop', target: 'select/api-select', title: 'onOpenChange', context: 'Select › API', terms: ['Select'] },
  { kind: 'prop', target: 'menu/api-menu', title: 'onOpenChange', context: 'Menu › API', terms: ['Menu'] },
  { kind: 'prop', target: 'dialog/api-dialog', title: 'onClose', context: 'Dialog › API', terms: ['Dialog'] },
  { kind: 'section', target: 'dialog/ask-before-closing', title: 'Ask before closing', context: 'Dialog', terms: [] },
  { kind: 'page', target: 'layout', title: 'Layout: Stack and Group', context: 'Foundations', terms: ['Disposición'] },
]

test('búsqueda: palabras por camelCase y sin tildes', () => {
  assert.deepEqual(words('onOpenChange'), ['on', 'open', 'change'])
  assert.deepEqual(words('Layout: Stack and Group'), ['layout', 'stack', 'and', 'group'])
  assert.equal(score(entries[6]!, 'disposicion'), 2)
})

test('búsqueda: agrupa por tipo y ordena por coincidencia', () => {
  const r = search(entries, 'onOpen')
  assert.deepEqual(r.props.map((e) => e.target), ['select/api-select', 'menu/api-menu'])
  assert.deepEqual(r.pages, [])
  const sel = search(entries, 'select')
  assert.equal(sel.best?.target, 'select')
  assert.equal(sel.pages[0]?.target, 'select')
  // "open" es el comienzo de una palabra de onOpenChange.
  assert.equal(search(entries, 'open').props.length, 2)
  // Varias palabras: cada una tiene que encontrarse.
  assert.deepEqual(search(entries, 'ask closing').sections.map((e) => e.title), ['Ask before closing'])
  assert.equal(search(entries, 'xyz').best, null)
  assert.equal(search(entries, '   ').best, null)
})

test('catálogo: cada código del catálogo con nivel, causa y arreglo', () => {
  const catalog = parseCatalog(readFileSync(join(root, 'docs/diagnostics.md'), 'utf8'))
  const field = catalog.get('MK_FIELD_UNNAMED')
  assert.ok(field)
  assert.equal(field.kind, 'warning')
  assert.match(field.cause, /no accessible name/)
  assert.match(field.fix, /TextFieldLabel/)
  assert.equal(catalog.get('MK_PART_OUTSIDE_PARENT')?.kind, 'error')
  for (const entry of catalog.values()) {
    assert.ok(entry.cause, `${entry.code} sin causa`)
    assert.ok(entry.fix, `${entry.code} sin arreglo`)
  }
})

test('catálogo: el enlace del sitio es el mismo que ponen los mensajes (CATALOG_URL)', () => {
  const source = readFileSync(join(root, 'src/internal/diagnostics.ts'), 'utf8')
  assert.ok(source.includes(`const CATALOG_URL = '${CATALOG_URL}'`))
})

// M22: el script del <head> corre con un localStorage y un <html> falsos.
function runAppearance(stored: string | null | Error): Record<string, string> {
  const attrs: Record<string, string> = {}
  const localStorage = {
    getItem: (key: string) => {
      if (stored instanceof Error) throw stored
      return key === APPEARANCE_KEY ? stored : null
    },
  }
  const document = { documentElement: { setAttribute: (n: string, v: string) => (attrs[n] = v) } }
  new Function('localStorage', 'document', appearanceScript(['baseline', 'green']))(localStorage, document)
  return attrs
}

test('apariencia guardada: el script pone los atributos válidos y nada con "system", valores inválidos o sin almacenamiento', () => {
  assert.deepEqual(
    runAppearance(JSON.stringify({ theme: 'dark', contrast: 'high', palette: 'green', motion: 'standard', dir: 'rtl' })),
    { 'data-theme': 'dark', 'data-contrast': 'high', 'data-palette': 'green', 'data-motion': 'standard', dir: 'rtl' },
  )
  assert.deepEqual(runAppearance(JSON.stringify({ theme: 'system', contrast: 'system' })), {})
  assert.deepEqual(runAppearance(JSON.stringify({ theme: 'sepia', palette: 'orange', dir: 1 })), {})
  assert.deepEqual(runAppearance(null), {})
  assert.deepEqual(runAppearance('{no es json'), {})
  assert.deepEqual(runAppearance(new Error('SecurityError')), {})
})
