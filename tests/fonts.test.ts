// Comprueba la fuente alojada (ADR-0038): que styles.css la traiga y styles-no-fonts.css no, que los
// woff2 versionados sean los del registro fonts/roboto-flex.json (pnpm fonts:fetch) y tengan los ejes
// pedidos, y que la licencia esté al lado.
// Uso: pnpm test

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readFontMetrics } from '../scripts/lib/font-tables.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = (...p: string[]): string => readFileSync(join(root, ...p), 'utf8')
const pin = JSON.parse(read('fonts', 'roboto-flex.json')) as {
  axes: Array<{ tag: string; min: number; max: number }>
  subsets: string[]
  served: { files: Record<string, { sha256: string; bytes: number }> }
}
const woff2 = (subset: string): Buffer =>
  readFileSync(join(root, 'src', 'fonts', 'roboto-flex', `roboto-flex-${subset}.woff2`))

test('fuente: styles.css importa fonts.css y styles-no-fonts.css, que no la trae', () => {
  const styles = read('src', 'styles.css')
  assert.match(styles, /@import '\.\/fonts\.css' layer\(matekit\.tokens\);/)
  assert.match(styles, /@import '\.\/styles-no-fonts\.css';/)
  assert.doesNotMatch(read('src', 'styles-no-fonts.css'), /@import[^;]*fonts\.css|@font-face/)
  const fonts = read('src', 'fonts.css')
  const urls = [...fonts.matchAll(/url\('\.\/(fonts\/roboto-flex\/[^']+)'\)/g)].map((m) => m[1] ?? '')
  assert.deepEqual(urls, pin.subsets.map((s) => `fonts/roboto-flex/roboto-flex-${s}.woff2`))
  for (const s of pin.subsets) {
    const buf = woff2(s)
    assert.equal(createHash('sha256').update(buf).digest('hex'), pin.served.files[s]?.sha256, `${s}: suma`)
  }
  assert.ok(existsSync(join(root, 'src', 'fonts', 'roboto-flex', 'OFL.txt')), 'OFL.txt junto a los archivos')
  assert.match(fonts, /font-family: 'Roboto Flex Fallback';[^}]*size-adjust: [\d.]+%;[^}]*ascent-override/)
})

test('fuente: cada woff2 trae los ejes del registro (opsz, wght y GRAD) con su rango completo', () => {
  for (const s of pin.subsets) {
    const axes = readFontMetrics(woff2(s)).axes
    for (const want of pin.axes) {
      const got = axes.find((a) => a.tag === want.tag)
      assert.ok(got && got.min <= want.min && got.max >= want.max, `${s}: eje ${want.tag}`)
    }
  }
})
