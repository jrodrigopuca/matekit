// Compila el paquete publicado `@matekit/react` en dist/ (ADR-0044).
// Uso: pnpm build  (o: node scripts/build-package.ts)
//
// 1. Borra lo que haya en dist/ salvo dist/docs (el sitio de pnpm docs:build, que no se publica).
// 2. JavaScript y tipos: tsc con tsconfig.build.json, un .js y un .d.ts por módulo de src/ (sin las
//    pruebas). Archivo por archivo, sin bundler: cada módulo cliente conserva su 'use client' como
//    primera sentencia, que es lo que leen Next y los demás entornos de React Server Components.
// 3. CSS: Vite junta cada hoja pública en un solo archivo (los @import con layer() pasan a bloques
//    @layer, en el mismo orden), sin minificar ni transformar: el CSS publicado es el de src/ tal
//    cual. Los woff2 de Roboto Flex se copian sin hash a dist/fonts/roboto-flex/, la misma ruta
//    relativa que usa src/fonts.css, así que las url() siguen resolviendo desde dist/styles.css.
// 4. La licencia de la fuente (OFL.txt) junto a los woff2.
// 5. dist/stylesheet.d.ts, una declaración vacía que `exports` da como `types` de cada hoja: TypeScript 6
//    y 7 activan noUncheckedSideEffectImports por defecto, y sin ella `import '@matekit/react/styles.css'`
//    falla en un proyecto sin las declaraciones de CSS de su bundler (vite/client, las de Next).
//
// `process.env.NODE_ENV` queda escrito en dist/internal/dev.js para que lo reemplace el bundler de
// la app, como hace React; sin bundler, dev.ts lo lee dentro de un try y toma desarrollo.

import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const src = join(root, 'src')

// Hojas públicas: nombre en dist/ (sin .css) → archivo de src/. Cada una sale autocontenida.
const STYLESHEETS: Record<string, string> = {
  styles: 'styles.css',
  'styles-no-fonts': 'styles-no-fonts.css',
  shapes: 'shapes.css',
  'palettes/index': 'tokens/palettes/index.css',
  'palettes/green': 'tokens/palettes/green.css',
  'palettes/blue': 'tokens/palettes/blue.css',
  'palettes/orange': 'tokens/palettes/orange.css',
}

function clean() {
  mkdirSync(dist, { recursive: true })
  for (const entry of readdirSync(dist)) {
    if (entry === 'docs') continue
    rmSync(join(dist, entry), { recursive: true, force: true })
  }
}

function compileModules() {
  execFileSync(join(root, 'node_modules/.bin/tsc'), ['-p', join(root, 'tsconfig.build.json')], {
    cwd: root,
    stdio: 'inherit',
  })
}

async function bundleStylesheets() {
  const input = Object.fromEntries(Object.entries(STYLESHEETS).map(([name, file]) => [name, join(src, file)]))
  await build({
    configFile: false,
    logLevel: 'warn',
    root: src,
    // url() relativas a la hoja.
    base: './',
    build: {
      outDir: dist,
      emptyOutDir: false,
      // El CSS sale como está en src/: ni minificado ni reescrito para otros navegadores (la app lo
      // minifica en su build; bajar light-dark() o el anidado cambiaría lo que prueban los tests).
      minify: false,
      cssMinify: false,
      cssCodeSplit: true,
      // Los woff2 como archivos, nunca en línea.
      assetsInlineLimit: 0,
      copyPublicDir: false,
      rollupOptions: {
        input,
        output: {
          assetFileNames: (asset) =>
            asset.names.some((n) => n.endsWith('.woff2')) ? 'fonts/roboto-flex/[name][extname]' : '[name][extname]',
        },
      },
    },
  })
}

function copyFontLicense() {
  const target = join(dist, 'fonts/roboto-flex')
  if (!existsSync(target)) throw new Error('dist/fonts/roboto-flex/ no existe: Vite no copió los woff2.')
  copyFileSync(join(src, 'fonts/roboto-flex/OFL.txt'), join(target, 'OFL.txt'))
}

function writeStylesheetDeclaration() {
  writeFileSync(
    join(dist, 'stylesheet.d.ts'),
    '// Declaración de las hojas de estilos de @matekit/react: se importan solo por su efecto.\nexport {}\n',
  )
}

clean()
compileModules()
await bundleStylesheets()
copyFontLicense()
writeStylesheetDeclaration()
console.log('dist/ listo: módulos de src/ (tsc), hojas de estilos (Vite) y Roboto Flex con su OFL.')
