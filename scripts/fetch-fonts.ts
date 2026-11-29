// Descarga Roboto Flex (la fuente de matekit, ADR-0038) desde la API CSS2 de Google Fonts, con los
// ejes y subconjuntos fijados en fonts/roboto-flex.json, y genera:
// - src/fonts/roboto-flex/roboto-flex-<subconjunto>.woff2 y su licencia, OFL.txt (de google/fonts,
//   en el commit fijado);
// - src/fonts.css: un @font-face por subconjunto (unicode-range de Google Fonts, font-display: swap)
//   y el respaldo ajustado "Roboto Flex Fallback" sobre Arial (o Liberation Sans), con las medidas
//   calculadas acá desde las tablas del woff2.
// Uso: pnpm fonts:fetch            (necesita conexión; el resultado se versiona)
//      pnpm fonts:fetch --update   (acepta otra versión servida y otras sumas, y reescribe el registro)
//
// Sin --update, el script falla si Google sirve otra versión (la "v31" de la URL) o archivos con otra
// suma SHA-256 que las de fonts/roboto-flex.json: así una corrida reproduce los archivos versionados o
// avisa que cambió la fuente, nunca la cambia en silencio.

import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readFontMetrics, type FontMetrics } from './lib/font-tables.ts'

interface FontPin {
  $comment: string
  family: string
  // Ejes con su rango, en el orden que pide la API (minúsculas primero, después mayúsculas).
  axes: Array<{ tag: string; min: number; max: number }>
  subsets: string[]
  userAgent: string
  license: { repository: string; commit: string; path: string; sha256?: string }
  served?: {
    css: string
    version: string
    fontVersion: string
    files: Record<string, { url: string; bytes: number; sha256: string }>
  }
  // Lo usa src/test/fonts.test.tsx para comprobar en cada motor que el texto se mide con esta fuente.
  metrics?: {
    sample: string
    sampleEm: number
    arialSampleEm: number
    ascentEm: number
    descentEm: number
    fallback: { sizeAdjust: string; ascent: string; descent: string; lineGap: string }
  }
}

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const pinPath = join(root, 'fonts', 'roboto-flex.json')
const pin = JSON.parse(readFileSync(pinPath, 'utf8')) as FontPin
const update = process.argv.includes('--update')
const outDir = join(root, 'src', 'fonts', 'roboto-flex')

const sha256 = (buf: Buffer | string): string => createHash('sha256').update(buf).digest('hex')

async function get(url: string, headers: Record<string, string> = {}): Promise<Buffer> {
  const res = await fetch(url, { headers })
  if (!res.ok) throw new Error(`${res.status} al descargar ${url}`)
  return Buffer.from(await res.arrayBuffer())
}

function check(what: string, expected: string | undefined, actual: string): void {
  if (update || expected === undefined || expected === actual) return
  throw new Error(
    `${what}: se esperaba ${expected} (fonts/roboto-flex.json) y llegó ${actual}. ` +
      'Si el cambio es buscado, correr pnpm fonts:fetch --update y revisar el diff.',
  )
}

// --- 1. CSS de la API, con los ejes pedidos ---
const axisList = `${pin.axes.map((a) => a.tag).join(',')}@${pin.axes.map((a) => `${a.min}..${a.max}`).join(',')}`
const cssUrl = `https://fonts.googleapis.com/css2?family=${pin.family.replaceAll(' ', '+')}:${axisList}&display=swap`
const css = (await get(cssUrl, { 'User-Agent': pin.userAgent })).toString('utf8')

interface Face {
  subset: string
  url: string
  unicodeRange: string
}
const faces: Face[] = [...css.matchAll(/\/\* ([\w-]+) \*\/\s*@font-face \{([^}]+)\}/g)].map(([, subset = '', body = '']) => {
  const url = /url\((https:[^)]+\.woff2)\)/.exec(body)?.[1]
  const unicodeRange = /unicode-range: ([^;]+);/.exec(body)?.[1]
  if (!url || !unicodeRange) throw new Error(`@font-face sin url woff2 o unicode-range: ${subset}`)
  return { subset, url, unicodeRange }
})
const missing = pin.subsets.filter((s) => !faces.some((f) => f.subset === s))
if (missing.length) throw new Error(`La API no sirvió los subconjuntos ${missing.join(', ')}`)
const wanted = pin.subsets.map((s) => faces.find((f) => f.subset === s) as Face)

const version = /\/s\/[a-z]+\/(v\d+)\//.exec(wanted[0]?.url ?? '')?.[1] ?? '?'
check('Versión servida', pin.served?.version, version)

// --- 2. Los woff2: suma, ejes y tamaño ---
mkdirSync(outDir, { recursive: true })
const files: NonNullable<FontPin['served']>['files'] = {}
let latin: FontMetrics | undefined
let fontVersion = ''
for (const face of wanted) {
  const buf = await get(face.url)
  const sum = sha256(buf)
  check(`SHA-256 de ${face.subset}`, pin.served?.files[face.subset]?.sha256, sum)
  const metrics = readFontMetrics(buf)
  for (const axis of pin.axes) {
    const got = metrics.axes.find((a) => a.tag === axis.tag)
    if (!got || got.min > axis.min || got.max < axis.max) {
      throw new Error(`${face.subset}: falta el eje ${axis.tag} ${axis.min}..${axis.max} (tiene ${JSON.stringify(metrics.axes)})`)
    }
  }
  if (face.subset === 'latin') latin = metrics
  fontVersion = metrics.version
  writeFileSync(join(outDir, `roboto-flex-${face.subset}.woff2`), buf)
  files[face.subset] = { url: face.url, bytes: buf.length, sha256: sum }
}
if (!latin) throw new Error('El subconjunto latin es obligatorio: de él salen las medidas del respaldo')

// --- 3. Licencia ---
const licenseUrl = `https://raw.githubusercontent.com/${pin.license.repository}/${pin.license.commit}/${pin.license.path}`
const license = await get(licenseUrl)
check('SHA-256 de OFL.txt', pin.license.sha256, sha256(license))
if (!license.toString('utf8').includes('SIL OPEN FONT LICENSE Version 1.1')) throw new Error('OFL.txt no es la OFL 1.1')
writeFileSync(join(outDir, 'OFL.txt'), license)

// --- 4. Medidas del respaldo ajustado ---
// Arial (y Liberation Sans, que tiene sus mismos avances) en la instancia que usa el navegador. Los
// números son de /System/Library/Fonts/Supplemental/Arial.ttf de macOS (Version 5.01.2x), leídos
// con scripts/lib/font-tables.ts el 2026-11-29: 2048 unidades por em, hhea 1854 / -434 / 67. Están
// escritos acá para que el script no dependa de tener Arial; si está, se vuelve a medir y se
// comprueba que coincidan (por ejemplo si alguien cambia el texto de muestra).
const ARIAL = { unitsPerEm: 2048, sampleAdvance: 210834 }
// Texto de muestra: frases de interfaz en inglés (mayúsculas, minúsculas, cifras y puntuación en la
// proporción de un texto corriente). size-adjust es el cociente de los anchos de este texto: el
// promedio que importa es el de lo que se lee, no el de un alfabeto.
const SAMPLE =
  'Save changes? Your draft will be discarded if you leave this page. Search settings, Inbox (12), Sent, ' +
  'Drafts; Select a date: 29 November 2026. Sign in with your account to continue. Turn on notifications ' +
  'for new messages and replies.'
const advanceOf = (m: FontMetrics): number =>
  [...SAMPLE].reduce((sum, c) => {
    const a = m.advance(c)
    if (a === undefined) throw new Error(`Falta el carácter "${c}" del texto de muestra`)
    return sum + a
  }, 0)
const systemArial = '/System/Library/Fonts/Supplemental/Arial.ttf'
if (existsSync(systemArial)) {
  const measured = advanceOf(readFontMetrics(readFileSync(systemArial)))
  if (measured !== ARIAL.sampleAdvance) {
    throw new Error(`Arial del sistema: el texto de muestra mide ${measured}, no ${ARIAL.sampleAdvance}: actualizar ARIAL`)
  }
}
const sizeAdjust = advanceOf(latin) / latin.unitsPerEm / (ARIAL.sampleAdvance / ARIAL.unitsPerEm)
// Los *-override se aplican sobre el tamaño ya escalado por size-adjust (CSS Fonts 5, size-adjust),
// por eso se dividen: comprobado en Chrome y Firefox con src/test/fonts.test.tsx (sin dividir, la línea
// base a 200 px queda 2,6 a 3 px corrida, 2026-11-29). Roboto Flex trae USE_TYPO_METRICS y
// typo = hhea (1900 / -500 / 0), así que los tres motores usan los mismos números.
const em = (units: number): number => Math.abs(units) / latin.unitsPerEm
const pct = (n: number): string => `${+(n * 100).toFixed(2)}%`
const fallback = {
  sizeAdjust: pct(sizeAdjust),
  ascent: pct(em(latin.typo.ascender) / sizeAdjust),
  descent: pct(em(latin.typo.descender) / sizeAdjust),
  lineGap: pct(em(latin.typo.lineGap) / sizeAdjust),
}

// --- 5. src/fonts.css ---
const weight = pin.axes.find((a) => a.tag === 'wght')
const fallbackFace = (w: number, locals: string[]): string =>
  `@font-face {
  font-family: 'Roboto Flex Fallback';
  font-style: normal;
  font-weight: ${w};
  src: ${locals.map((l) => `local('${l}')`).join(', ')};
  size-adjust: ${fallback.sizeAdjust};
  ascent-override: ${fallback.ascent};
  descent-override: ${fallback.descent};
  line-gap-override: ${fallback.lineGap};
}
`
const out =
  `/* Generado por scripts/fetch-fonts.ts (pnpm fonts:fetch). No editar a mano.
   Fuente: ${pin.family} ${fontVersion} (${version} de Google Fonts, ejes ${axisList}), OFL 1.1 (./fonts/roboto-flex/OFL.txt, junto a los archivos).
   Decisión: ADR-0038. Va en la capa matekit.tokens desde styles.css; styles-no-fonts.css no la importa. */

/* Un archivo variable por subconjunto: el navegador baja solo los que usa la página (unicode-range)
   y solo si algún texto usa la familia. */
` +
  wanted
    .map(
      (f) => `/* ${f.subset} */
@font-face {
  font-family: '${pin.family}';
  font-style: normal;
  font-weight: ${weight?.min ?? 400} ${weight?.max ?? 700};
  font-stretch: 100%;
  font-display: swap;
  src: url('./fonts/roboto-flex/roboto-flex-${f.subset}.woff2') format('woff2');
  unicode-range: ${f.unicodeRange};
}
`,
    )
    .join('') +
  `
/* Respaldo con las medidas de Roboto Flex mientras carga (font-display: swap), para que el texto no
   cambie de ancho ni de línea base al llegar la fuente. size-adjust: ancho de un texto de muestra en
   Roboto Flex / en Arial; *-override: ascendente, descendente e interlineado de Roboto Flex divididos
   por size-adjust. Safari aplica size-adjust pero no los *-override (solo en Technology Preview, MDN
   2026-11-29): ahí corrige el ancho y no la línea base. Sin Arial ni Liberation Sans (algunos Linux,
   Android) la familia no existe y la pila sigue con Roboto y system-ui. */
` +
  fallbackFace(400, ['Arial', 'ArialMT', 'Liberation Sans', 'LiberationSans']) +
  fallbackFace(700, ['Arial Bold', 'Arial-BoldMT', 'Liberation Sans Bold', 'LiberationSans-Bold'])
writeFileSync(join(root, 'src', 'fonts.css'), out)

// --- 6. Registro ---
const next: FontPin = {
  ...pin,
  license: { ...pin.license, sha256: sha256(license) },
  served: { css: cssUrl, version, fontVersion, files },
  metrics: {
    sample: SAMPLE,
    sampleEm: advanceOf(latin) / latin.unitsPerEm,
    arialSampleEm: ARIAL.sampleAdvance / ARIAL.unitsPerEm,
    ascentEm: em(latin.typo.ascender),
    descentEm: em(latin.typo.descender),
    fallback,
  },
}
writeFileSync(pinPath, JSON.stringify(next, null, 2) + '\n')

const kb = (n: number): string => `${(n / 1024).toFixed(1)} KB`
const total = Object.values(files).reduce((s, f) => s + f.bytes, 0)
console.log(`${pin.family} ${fontVersion} (${version}), ejes ${axisList}`)
for (const [subset, f] of Object.entries(files)) console.log(`  ${subset.padEnd(13)} ${kb(f.bytes)}`)
console.log(`  total         ${kb(total)}`)
console.log(
  `Respaldo: size-adjust ${fallback.sizeAdjust}, ascent ${fallback.ascent}, descent ${fallback.descent}, line-gap ${fallback.lineGap}`,
)
