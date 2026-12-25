// Prueba de humo del paquete publicado (ADR-0044): arma el tarball con `pnpm pack` y lo usa como lo
// usaría una app, instalado en una carpeta temporal fuera del repositorio.
// Uso: pnpm build && pnpm check-package  (o: node scripts/check-package.ts [--keep])
// Corre en el CI (.github/workflows/ci.yml) y en prepublishOnly, antes de cada `pnpm publish`.
//
// Comprueba:
// 1. La lista de archivos del tarball: lo obligatorio (licencias, README, CHANGELOG, tipos, hojas,
//    fuentes) está y lo del repositorio (pruebas, playground, sitio, src/, mapas) no.
// 2. El package.json publicado: sin `private`, con los `engines` de publishConfig, y cada destino de
//    `exports` existe.
// 3. 'use client': cada módulo de dist/ lo tiene como primera sentencia si y solo si su fuente en
//    src/ lo tiene.
// 4. React Server Components: los módulos que un Server Component carga al importar el paquete (el
//    grafo desde index.js, cortado en cada módulo 'use client') usan solo lo que React exporta con la
//    condición `react-server`.
// 5. Node ESM (con NODE_ENV production y development): importar el paquete, `require` (require de
//    ESM), resolver cada hoja y fuente por `exports`, y renderizar en el servidor un componente
//    universal y uno cliente con react-dom/server.
// 6. Tipos: un consumidor TSX compila contra los .d.ts instalados con el tsc del repositorio, con
//    resolución `bundler` y `nodenext` y sin skipLibCheck; un uso equivocado tiene que fallar, y un grupo de
//    selección recibe la unión de la app (ADR-0055), no `string`. Y una app con `lib`
//    hasta es2023 (Next.js) usa `Temporal` sin "esnext.temporal": los tipos llegan con el paquete (0.4.1).
// 7. Vite: una app mínima importa styles.css y un componente; el CSS sale con el orden de las capas
//    primero, sus url() apuntan a los woff2 emitidos y `process.env.NODE_ENV` quedó reemplazado.

import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { build } from 'vite'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const keep = process.argv.includes('--keep')
const repoPkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as {
  version: string
  exports: Record<string, string | Record<string, string>>
  publishConfig: { engines: Record<string, string> }
  devDependencies: Record<string, string>
}

const failures: string[] = []
const check = (ok: boolean, message: string) => {
  if (!ok) failures.push(message)
}
const step = (title: string) => console.log(`\n· ${title}`)
// Bajo `pnpm publish --dry-run`, prepublishOnly hereda npm_config_dry_run=true, y con eso el pnpm pack
// y el pnpm install de esta prueba no escriben nada (comprobado: el tarball no aparecía). Se quita.
const childEnv = Object.fromEntries(Object.entries(process.env).filter(([key]) => key.toLowerCase() !== 'npm_config_dry_run'))
const run = (cmd: string, args: string[], cwd: string, env: NodeJS.ProcessEnv = {}) =>
  execFileSync(cmd, args, { cwd, encoding: 'utf8', env: { ...childEnv, ...env }, stdio: ['ignore', 'pipe', 'pipe'] })

// Un comando que falla corta la prueba con su salida, no con la traza de execFileSync.
function runOrFail(cmd: string, args: string[], cwd: string, env: NodeJS.ProcessEnv = {}): string {
  try {
    return run(cmd, args, cwd, env)
  } catch (e) {
    const err = e as { stdout?: string; stderr?: string }
    throw new Error(`Falló \`${cmd} ${args.join(' ')}\` en ${cwd}:\n${err.stdout ?? ''}${err.stderr ?? ''}`)
  }
}

if (!existsSync(join(root, 'dist/index.js'))) {
  console.error('No hay dist/index.js: correr `pnpm build` antes.')
  process.exit(1)
}

const work = mkdtempSync(join(tmpdir(), 'matekit-check-'))
const fixture = join(work, 'app')
mkdirSync(fixture)

try {
  // --- 1. Tarball ------------------------------------------------------------------------------
  step('pnpm pack')
  const packed = JSON.parse(runOrFail('pnpm', ['pack', '--json', '--pack-destination', work], root)) as {
    filename: string
    files: { path: string }[]
  }
  const files = packed.files.map((f) => f.path).sort()
  const tarball = packed.filename
  const size = statSync(tarball).size
  console.log(`  ${relative(work, tarball)}: ${files.length} archivos, ${(size / 1024).toFixed(1)} kB comprimido`)

  const required = [
    'package.json',
    'README.md',
    'CHANGELOG.md',
    'LICENSE',
    'NOTICE',
    'dist/index.js',
    'dist/index.d.ts',
    'dist/styles.css',
    'dist/styles-no-fonts.css',
    'dist/shapes.css',
    'dist/palettes/index.css',
    'dist/fonts/roboto-flex/OFL.txt',
  ]
  for (const f of required) check(files.includes(f), `Falta en el tarball: ${f}`)
  const woff2 = files.filter((f) => /^dist\/fonts\/roboto-flex\/[^/]+\.woff2$/.test(f))
  const srcWoff2 = readdirSync(join(root, 'src/fonts/roboto-flex')).filter((f) => f.endsWith('.woff2'))
  check(woff2.length === srcWoff2.length, `woff2 en el tarball: ${woff2.length}, en src/fonts: ${srcWoff2.length}`)
  check(files.some((f) => f.endsWith('.d.ts')), 'El tarball no trae declaraciones .d.ts')

  const forbidden: [RegExp, string][] = [
    [/\.test\.[jt]sx?$|\.test\.d\.ts$/, 'pruebas'],
    [/(^|\/)test\//, 'ayudas de prueba'],
    [/^(src|scripts|tests|playground|tokens|icons|shapes|fonts|docs)\//, 'carpeta del repositorio'],
    [/^dist\/docs\//, 'sitio de documentación'],
    [/\.map$/, 'mapas'],
    [/(^|\/)(tsconfig[^/]*\.json|vitest\.config\.ts|CLAUDE\.md|CONTRIBUTING\.md|pnpm-lock\.yaml|\.env.*|\.npmrc)$/, 'configuración del repositorio'],
  ]
  for (const f of files) {
    for (const [re, what] of forbidden) check(!re.test(f), `El tarball trae ${what}: ${f}`)
  }

  // --- Instalación en una app temporal -----------------------------------------------------------
  step(`instalar en ${fixture}`)
  const dev = repoPkg.devDependencies
  writeFileSync(
    join(fixture, 'package.json'),
    JSON.stringify(
      {
        name: 'matekit-check-app',
        private: true,
        type: 'module',
        dependencies: {
          '@matekit/react': `file:${tarball}`,
          react: dev['react'],
          'react-dom': dev['react-dom'],
          '@types/react': dev['@types/react'],
          '@types/react-dom': dev['@types/react-dom'],
        },
      },
      null,
      2,
    ),
  )
  // Sin lockfile (la app es descartable): --no-frozen-lockfile por si el CI (CI=true) lo pide congelado;
  // --prefer-offline usa el store que ya llenó la instalación del repositorio (mismas versiones de React).
  runOrFail('pnpm', ['install', '--prefer-offline', '--no-frozen-lockfile', '--ignore-workspace', '--config.confirmModulesPurge=false'], fixture)
  const installed = join(fixture, 'node_modules/@matekit/react')

  // --- 2. package.json publicado ----------------------------------------------------------------
  step('package.json publicado y exports')
  const pkg = JSON.parse(readFileSync(join(installed, 'package.json'), 'utf8')) as Record<string, unknown> & {
    exports: Record<string, string | Record<string, string>>
    engines?: Record<string, string>
  }
  check(!('private' in pkg), 'El package.json publicado tiene `private`')
  check(pkg['version'] === repoPkg.version, `Versión publicada ${String(pkg['version'])}, esperada ${repoPkg.version}`)
  check(
    JSON.stringify(pkg.engines) === JSON.stringify(repoPkg.publishConfig.engines),
    `engines publicado ${JSON.stringify(pkg.engines)}: pnpm no aplicó publishConfig.engines`,
  )
  const targets = Object.entries(pkg.exports).flatMap(([key, value]) =>
    (typeof value === 'string' ? [value] : Object.values(value)).map((target) => ({ key, target })),
  )
  for (const { key, target } of targets) {
    if (target.includes('*')) {
      const [prefix, suffix] = target.split('*') as [string, string]
      const dir = join(installed, dirname(prefix))
      const matches = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(suffix)) : []
      check(matches.length > 0, `exports["${key}"] (${target}) no encuentra archivos`)
    } else {
      check(existsSync(join(installed, target)), `exports["${key}"] apunta a ${target}, que no existe`)
    }
  }

  // --- 3. 'use client' ---------------------------------------------------------------------------
  step("'use client' como primera sentencia")
  const directive = /^(?:\s|\/\/[^\n]*\n|\/\*[\s\S]*?\*\/)*['"]use client['"]/
  const distJs = listFiles(join(installed, 'dist')).filter((f) => f.endsWith('.js'))
  let clientCount = 0
  for (const file of distJs) {
    const rel = relative(join(installed, 'dist'), file).replace(/\.js$/, '')
    const source = ['.tsx', '.ts'].map((ext) => join(root, 'src', rel + ext)).find(existsSync)
    if (!source) {
      check(false, `dist/${rel}.js no tiene fuente en src/`)
      continue
    }
    const srcClient = directive.test(readFileSync(source, 'utf8'))
    const firstLine = readFileSync(file, 'utf8').split('\n', 1)[0]
    const distClient = firstLine === "'use client';"
    if (srcClient) clientCount++
    check(srcClient === distClient, `dist/${rel}.js: 'use client' ${distClient ? 'de más' : 'falta o no es la primera línea'}`)
  }
  console.log(`  ${distJs.length} módulos, ${clientCount} cliente`)

  // --- 4. Grafo de un Server Component -----------------------------------------------------------
  step('módulos que carga un Server Component (condición react-server)')
  const serverReact = new Set(
    JSON.parse(
      runOrFail('node', ['--conditions=react-server', '--input-type=module', '-e', "import * as R from 'react'; console.log(JSON.stringify(Object.keys(R)))"], fixture),
    ) as string[],
  )
  const serverGraph = new Set<string>()
  const visit = (file: string) => {
    if (serverGraph.has(file)) return
    const code = readFileSync(file, 'utf8')
    if (directive.test(code)) return // frontera: el bundler deja una referencia de cliente
    serverGraph.add(file)
    for (const m of code.matchAll(/^(?:import|export)\s+([^;]*?)\s+from\s+['"]([^'"]+)['"]/gm)) {
      const [, clause = '', spec = ''] = m
      if (spec.startsWith('.')) visit(resolve(dirname(file), spec))
      else if (spec === 'react') {
        const names = (/\{([^}]*)\}/.exec(clause)?.[1] ?? '')
          .split(',')
          .map((n) => n.trim().split(/\s+as\s+/)[0]!)
          .filter(Boolean)
        for (const n of names) check(serverReact.has(n), `${relative(installed, file)} importa ${n} de react, que no existe en react-server`)
      } else if (spec.startsWith('react-dom')) check(false, `${relative(installed, file)} importa ${spec} fuera de un módulo cliente`)
    }
  }
  visit(join(installed, 'dist/index.js'))
  console.log(`  ${serverGraph.size} módulos universales alcanzables desde index.js`)

  // --- 5. Node ESM -------------------------------------------------------------------------------
  const cssExports = targets.map((t) => t.key).filter((k) => k.endsWith('.css') && !k.includes('*'))
  writeFileSync(
    join(fixture, 'node-check.mjs'),
    `import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import * as mk from '@matekit/react'

const { Button, Checkbox, TextField, TextFieldLabel, TextFieldInput, AddIcon, MatekitError, defaultStrings } = mk
for (const [name, value] of Object.entries({ Button, Checkbox, TextField, AddIcon, MatekitError })) {
  assert.equal(typeof value, 'function', name + ' no es una función')
}
assert.equal(typeof defaultStrings, 'object')
// Un nombre de cada capa y de cada reexportación de src/index.ts.
for (const name of ['Stack', 'Interactive', 'Button', 'Select', 'Dialog', 'createSnackbarQueue', 'StarIcon', 'SHAPES', 'SPACE', 'WINDOW_WIDTH', 'DatePicker', 'parseDateValue']) {
  assert.ok(name in mk, 'el índice no exporta ' + name)
}

// require de ESM: apps CommonJS y Jest.
const required = createRequire(import.meta.url)('@matekit/react')
assert.equal(required.Button, Button)

// Cada hoja y una fuente se resuelven por exports.
for (const spec of ${JSON.stringify(cssExports.map((k) => '@matekit/react' + k.slice(1)))}.concat([
  '@matekit/react/palettes/green.css',
  '@matekit/react/fonts/roboto-flex/roboto-flex-latin.woff2',
  '@matekit/react/package.json',
])) {
  const file = fileURLToPath(import.meta.resolve(spec))
  assert.ok(existsSync(file), spec + ' resuelve a ' + file + ', que no existe')
}

// Render del servidor: un componente universal y dos cliente (uno compuesto por partes).
const html = renderToString(
  createElement('div', null,
    createElement(Button, null, createElement(AddIcon), 'Create'),
    createElement(Checkbox, { 'aria-label': 'Accept', defaultChecked: true }),
    createElement(TextField, null, createElement(TextFieldLabel, null, 'Name'), createElement(TextFieldInput, { name: 'name' })),
    createElement(mk.DatePicker, { 'aria-label': 'When', name: 'when', defaultValue: '2026-12-02' }),
  ),
)
assert.match(html, /class="[^"]*mk-button/)
assert.match(html, /type="checkbox"/)
assert.match(html, /<label[^>]*>Name<\\/label>|>Name</)
// El DatePicker sale como marco (la grilla sin días: los textos del idioma llegan al hidratar) con el valor del formulario.
assert.match(html, /role="grid"/)
assert.match(html, /name="when"[^>]*value="2026-12-02"|value="2026-12-02"[^>]*name="when"/)
assert.equal(mk.parseDateValue('2026-12-02')?.day, 2)
assert.equal(mk.dateValueToPlainDate('2026-12-02')?.add({ months: 3 }).toString(), '2027-03-02')
// Con 'sin-temporal', no-temporal.mjs ya quitó el global: lo de arriba salió de temporalito.
if (process.argv[2] === 'sin-temporal') assert.equal(typeof globalThis.Temporal, 'undefined')
console.log('  NODE_ENV=' + (process.env.NODE_ENV ?? '(sin definir)') + ': ' + Object.keys(mk).length + ' exportaciones, HTML de ' + html.length + ' caracteres')
`,
  )
  step('Node ESM: importar, require, exports y render del servidor')
  for (const nodeEnv of ['production', 'development']) {
    process.stdout.write(runOrFail('node', ['node-check.mjs'], fixture, { NODE_ENV: nodeEnv }))
  }
  // Lo mismo en un motor sin Temporal: lo da temporalito, la dependencia del paquete (ADR-0052).
  writeFileSync(join(fixture, 'no-temporal.mjs'), 'delete globalThis.Temporal\n')
  process.stdout.write(runOrFail('node', ['--import', './no-temporal.mjs', 'node-check.mjs', 'sin-temporal'], fixture))

  // --- 6. Tipos ----------------------------------------------------------------------------------
  step('tipos: consumidor TSX con el tsc del repositorio')
  writeFileSync(
    join(fixture, 'consumer.tsx'),
    `import '@matekit/react/styles.css'
import '@matekit/react/palettes/green.css'
import { useState } from 'react'
import {
  AddIcon,
  Button,
  ButtonGroup,
  ButtonGroupItem,
  type ButtonProps,
  Dialog,
  DialogActions,
  DialogHeadline,
  MatekitError,
  type MatekitErrorCode,
  type MatekitStrings,
  TextField,
  TextFieldInput,
  TextFieldLabel,
  defaultStrings,
} from '@matekit/react'

export function CreateForm(props: { open: boolean; onClose: () => void }) {
  const variant: ButtonProps['variant'] = 'tonal'
  return (
    <form>
      <TextField>
        <TextFieldLabel>Name</TextFieldLabel>
        <TextFieldInput name="name" />
      </TextField>
      <Button type="submit" variant={variant}>
        <AddIcon />
        Create
      </Button>
      <Dialog open={props.open} onClose={props.onClose}>
        <DialogHeadline>Saved</DialogHeadline>
        <DialogActions>
          <Button onClick={props.onClose}>OK</Button>
        </DialogActions>
      </Dialog>
    </form>
  )
}

export const strings: MatekitStrings = defaultStrings
export const isMatekit = (e: unknown): MatekitErrorCode | null => (e instanceof MatekitError ? e.code : null)

// Los tipos tienen que rechazar un uso equivocado (si llegaran como any, esto no fallaría).
// @ts-expect-error: no existe esa variante
export const wrong = <Button variant="nope">x</Button>

// Valor con tipo (ADR-0055): con required, onValueChange recibe la unión, sin null ni conversión.
type View = 'joined' | 'discover'
export function ViewSwitch() {
  const [view, setView] = useState<View>('joined')
  return (
    <ButtonGroup
      variant="connected"
      label="View"
      selectionMode="single"
      required
      value={view}
      onValueChange={(next) => {
        const typed: View = next
        setView(typed)
        // Si el valor llegara como string (o any), comparar con un texto fuera de la unión no fallaría.
        // @ts-expect-error: 'archived' no está en View
        return next === 'archived'
      }}
    >
      <ButtonGroupItem value="joined">Joined</ButtonGroupItem>
      <ButtonGroupItem value="discover">Discover</ButtonGroupItem>
    </ButtonGroup>
  )
}
`,
  )
  const tsBase = {
    strict: true,
    noEmit: true,
    skipLibCheck: false,
    jsx: 'react-jsx',
    lib: ['dom', 'dom.iterable', 'esnext'],
    target: 'esnext',
    types: [],
  }
  const tsc = join(root, 'node_modules/.bin/tsc')
  for (const [name, options] of [
    ['bundler', { module: 'esnext', moduleResolution: 'bundler' }],
    ['nodenext', { module: 'nodenext', moduleResolution: 'nodenext' }],
  ] as const) {
    const config = join(fixture, `tsconfig.${name}.json`)
    writeFileSync(config, JSON.stringify({ compilerOptions: { ...tsBase, ...options }, files: ['consumer.tsx'] }, null, 2))
    try {
      run(tsc, ['-p', config], fixture)
      console.log(`  ${name}: sin errores`)
    } catch (e) {
      const err = e as { stdout?: string; stderr?: string }
      check(false, `tsc (${name}) falló contra los tipos instalados:\n${err.stdout ?? ''}${err.stderr ?? ''}`)
    }
  }

  // Los tipos de Temporal llegan con el paquete (0.4.1): una app con `lib` hasta es2023 y skipLibCheck, como la de
  // Next.js, usa Temporal y dateValueToPlainDate sin sumar "esnext.temporal" a su tsconfig.
  step('tipos: Temporal sin "esnext.temporal" en la app')
  check(
    readFileSync(join(installed, 'dist/date-value-temporal.d.ts'), 'utf8').startsWith('/// <reference lib="esnext.temporal" preserve="true" />'),
    'dist/date-value-temporal.d.ts no empieza con la referencia a esnext.temporal (¿falta preserve="true"?)',
  )
  writeFileSync(
    join(fixture, 'consumer-temporal.ts'),
    `import { dateValueToPlainDate } from '@matekit/react'

export const today: string = Temporal.Now.plainDateISO().toString()
export const next: string | undefined = dateValueToPlainDate('2026-12-05')?.add({ days: 1 }).toString()
// Si Temporal.PlainDate llegara sin resolver (any), esto no fallaría.
// @ts-expect-error: un PlainDate no es un número
export const wrongDate: number | undefined = dateValueToPlainDate('2026-12-05') ?? undefined
`,
  )
  const temporalConfig = join(fixture, 'tsconfig.temporal.json')
  writeFileSync(
    temporalConfig,
    JSON.stringify(
      {
        compilerOptions: {
          strict: true,
          noEmit: true,
          skipLibCheck: true,
          lib: ['dom', 'dom.iterable', 'es2023'],
          target: 'es2022',
          module: 'esnext',
          moduleResolution: 'bundler',
          types: [],
        },
        files: ['consumer-temporal.ts'],
      },
      null,
      2,
    ),
  )
  try {
    run(tsc, ['-p', temporalConfig], fixture)
    console.log('  lib es2023: sin errores')
  } catch (e) {
    const err = e as { stdout?: string; stderr?: string }
    check(false, `tsc (lib es2023) no encontró Temporal en los tipos instalados:\n${err.stdout ?? ''}${err.stderr ?? ''}`)
  }

  // --- 7. Vite -----------------------------------------------------------------------------------
  step('Vite: app mínima con styles.css y un componente')
  const app = join(fixture, 'vite-app')
  mkdirSync(app)
  writeFileSync(
    join(app, 'index.html'),
    '<!doctype html><html><head><meta charset="utf-8"></head><body><div id="root"></div><script type="module" src="./main.js"></script></body></html>',
  )
  writeFileSync(
    join(app, 'main.js'),
    `import '@matekit/react/styles.css'
import '@matekit/react/palettes/green.css'
import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { Button } from '@matekit/react'
createRoot(document.getElementById('root')).render(createElement(Button, null, 'Hello'))
`,
  )
  const outDir = join(app, 'dist')
  // Con @vitejs/plugin-react, como una app real: el plugin silencia el aviso de rolldown por cada
  // 'use client' (MODULE_LEVEL_DIRECTIVE), que en una app solo de cliente no significa nada.
  await build({ configFile: false, logLevel: 'warn', root: app, plugins: [react()], build: { outDir, emptyOutDir: true } })
  const assets = readdirSync(join(outDir, 'assets'))
  const cssFile = assets.find((f) => f.endsWith('.css'))
  const jsFile = assets.find((f) => f.endsWith('.js'))
  check(cssFile !== undefined && jsFile !== undefined, `Vite no emitió CSS y JS: ${assets.join(', ')}`)
  if (cssFile && jsFile) {
    const css = readFileSync(join(outDir, 'assets', cssFile), 'utf8')
    const js = readFileSync(join(outDir, 'assets', jsFile), 'utf8')
    // El minificador de la app (Lightning CSS) junta los bloques y reescribe la declaración de capas;
    // lo que importa es el orden en que cada capa aparece por primera vez.
    const layerOrder: string[] = []
    for (const m of css.matchAll(/@layer\s+([^{;]+)[{;]/g)) {
      for (const name of m[1]!.split(',').map((n) => n.trim())) if (!layerOrder.includes(name)) layerOrder.push(name)
    }
    const expectedLayers = ['matekit.tokens', 'matekit.palettes', 'matekit.atoms', 'matekit.components', 'matekit.hidden']
    check(
      JSON.stringify(layerOrder) === JSON.stringify(expectedLayers),
      `Orden de las capas en el CSS de la app: ${layerOrder.join(', ')}; esperado ${expectedLayers.join(', ')}`,
    )
    check(css.includes('.mk-button'), 'El CSS de la app no tiene .mk-button')
    const urls = [...css.matchAll(/url\(["']?([^"')]+\.woff2)["']?\)/g)].map((m) => m[1]!)
    check(urls.length === srcWoff2.length, `El CSS de la app referencia ${urls.length} woff2, esperados ${srcWoff2.length}`)
    for (const url of urls) {
      const file = join(outDir, 'assets', url.replace(/^(\.\/|\/assets\/)/, ''))
      check(existsSync(file), `url(${url}) del CSS no apunta a un archivo emitido`)
    }
    // temporalito llega solo a quien usa el calendario ('islamic-umalqura' es un calendario que solo él nombra).
    check(!js.includes('islamic-umalqura'), 'Una app sin calendario se lleva temporalito: revisar quién importa src/internal/temporal.ts')
    check(!js.includes('process.env'), 'El JS de la app conserva process.env: el bundler no reemplazó NODE_ENV')
    console.log(`  ${cssFile} (${(css.length / 1024).toFixed(0)} kB, ${urls.length} woff2) y ${jsFile}`)
  }
} finally {
  if (keep) console.log(`\nCarpeta temporal conservada: ${work}`)
  else rmSync(work, { recursive: true, force: true })
}

if (failures.length > 0) {
  console.error(`\n✗ ${failures.length} problema(s) en el paquete:\n- ${failures.join('\n- ')}`)
  process.exit(1)
}
console.log('\n✓ El paquete está listo para publicar.')

function listFiles(dir: string): string[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile())
    .map((d) => join(d.parentPath, d.name))
}
