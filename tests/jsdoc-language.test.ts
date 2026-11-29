// Comprueba que el JSDoc público esté en inglés (ADR-0028, regla de idioma de CLAUDE.md): lo que el
// editor le muestra a quien usa la librería. Los comentarios de implementación siguen en español.
// Uso: pnpm test
//
// Regla (para no tener que saber qué declaración es pública, que pediría el compilador):
// - En src/, fuera de src/internal/, de las pruebas y de src/test/, todo bloque `/** … */` es JSDoc
//   público y va en inglés. Los comentarios de implementación, también los de una función o un tipo
//   que no se exporta, van con `//` o `/* … */` (en español).
// - De src/internal/ cuentan solo los archivos de PUBLIC_INTERNAL: los que definen tipos o clases que
//   llegan a quien usa la librería (props compartidas, `MatekitError`). En esos, lo interno también
//   usa `//`.
//
// Heurística (sin falsos positivos sobre el código traducido):
// a. Ninguna letra propia del español (áéíóúüñ¿¡), en cualquier parte del bloque, ejemplos incluidos.
// b. Ninguna palabra muy común del español (SPANISH_WORDS) como palabra entera, fuera del código
//    entre comillas invertidas (`…`), de los nombres de archivo y de las etiquetas de idioma (`en-US`).
//    La lista deja afuera las que también son inglés ("no", "a", "son", "sin", "hay", "solo"…).

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

/** Archivos de src/internal/ con tipos o clases públicos (llegan a las props o a src/index.ts). */
const PUBLIC_INTERNAL = new Set([
  'src/internal/accessible-name.ts',
  'src/internal/diagnostics.ts',
  'src/internal/interactive.tsx',
  'src/internal/layout-element.tsx',
  'src/internal/navigation-item.tsx',
])

const EXCLUDED = /\.test\.tsx?$|\.d\.ts$|^src\/test\//

const SPANISH_LETTERS = /[áéíóúüñ¿¡ÁÉÍÓÚÜÑ]/
const SPANISH_WORDS = new RegExp(
  `\\b(?:${[
    'de', 'del', 'la', 'las', 'los', 'que', 'en', 'con', 'por', 'una', 'uno', 'unos', 'unas',
    'se', 'su', 'sus', 'al', 'lo', 'como', 'pero', 'cuando', 'donde', 'este', 'esta', 'esto', 'estos',
    'ya', 'muy', 'hasta', 'desde', 'sobre', 'otro', 'otra', 'cada', 'puede', 'tiene', 'hace', 'sea',
    'si', 'texto', 'nombre', 'etiqueta', 'elemento', 'abre', 'cierra', 'defecto', 'pasa', 'queda',
    'porque', 'entonces', 'mismo', 'misma', 'igual', 'ninguno', 'nunca', 'siempre', 'ver', 'usa',
  ].join('|')})\\b`,
  'i',
)
/** Lo que no es prosa: código entre comillas invertidas, rutas y nombres de archivo, etiquetas de idioma. */
const NOT_PROSE = /`[^`\n]*`|\S+\/\S+|[\w.-]+\.(?:md|ts|tsx|css|json|kt)\b|\b[a-z]{2}-[A-Z]{2}\b/g

/** Los bloques `/** … *\/` de un archivo, con la línea donde empieza cada uno. */
export function jsdocBlocks(code: string): { line: number; text: string }[] {
  const blocks: { line: number; text: string }[] = []
  for (const m of code.matchAll(/\/\*\*[\s\S]*?\*\//g)) {
    blocks.push({ line: code.slice(0, m.index).split('\n').length, text: m[0] })
  }
  return blocks
}

/** Por qué un bloque parece español, o `undefined` si no. */
export function spanishIn(text: string): string | undefined {
  const letter = SPANISH_LETTERS.exec(text)
  if (letter) return `letra "${letter[0]}"`
  const word = SPANISH_WORDS.exec(text.replace(NOT_PROSE, ' '))
  if (word) return `palabra "${word[0]}"`
  return undefined
}

function* sourceFiles(dir: string): Generator<string> {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) yield* sourceFiles(path)
    else if (/\.tsx?$/.test(entry.name)) yield path
  }
}

test('la heurística encuentra JSDoc en español y no cuenta código, rutas ni etiquetas de idioma', () => {
  assert.equal(spanishIn('/** Defaults to `filled`. */'), undefined)
  assert.equal(spanishIn('/** Formats the count for `en-US` (see docs/adr/0028-diagnosticos-con-formato.md). */'), undefined)
  assert.equal(spanishIn('/**\n * ```tsx\n * <Button>Create</Button>\n * ```\n */'), undefined)
  assert.equal(spanishIn('/** The `de` and `la` props. */'), undefined)
  assert.equal(spanishIn('/** Usa `filled` si no se pasa. */'), 'palabra "Usa"')
  assert.equal(spanishIn('/** Versión rellena del icono. */'), 'letra "ó"')
  assert.equal(spanishIn('/** ```tsx\n * <Button label="Menú" />\n * ``` */'), 'letra "ú"')
  assert.equal(spanishIn('/** Tamaño */'), 'letra "ñ"')
  assert.equal(spanishIn('/** Forma en reposo de la tarjeta. */'), 'palabra "en"')
})

test('el JSDoc público de src/ está en inglés (los comentarios de implementación van con //)', () => {
  const problems: string[] = []
  for (const file of sourceFiles(join(root, 'src'))) {
    const rel = relative(root, file).replace(/\\/g, '/')
    if (EXCLUDED.test(rel)) continue
    if (rel.startsWith('src/internal/') && !PUBLIC_INTERNAL.has(rel)) continue
    for (const { line, text } of jsdocBlocks(readFileSync(file, 'utf8'))) {
      const why = spanishIn(text)
      if (why) problems.push(`${rel}:${line}: ${why}`)
    }
  }
  assert.deepEqual(
    problems,
    [],
    'JSDoc en español: traducirlo al inglés, o pasarlo a // si es un comentario de implementación',
  )
})
