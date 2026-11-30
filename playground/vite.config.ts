import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'

// La versión del paquete, para la cabecera del sitio: sale de package.json al compilar y no queda vieja.
const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as { version: string }

// Sitio de documentación y banco de pruebas: usa src/ directamente, con recarga en caliente.
// Uso: pnpm dev (en http://localhost:5175) y pnpm docs:build (dist del sitio).
//
// - `@matekit/react` apunta a src/index.ts (el mismo alias está en `paths` de tsconfig.json): los
//   ejemplos importan del paquete, así el código copiado funciona tal cual en una app. Es
//   configuración, no una dependencia.
// - La base sale de MK_DOCS_BASE: `/` en desarrollo y `/matekit/` en GitHub Pages (pnpm docs:build y
//   .github/workflows/pages.yml). Las rutas del sitio van por hash, así que una sola página alcanza.
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  base: process.env['MK_DOCS_BASE'] ?? '/',
  plugins: [react()],
  define: { __MK_VERSION__: JSON.stringify(version) },
  resolve: {
    alias: { '@matekit/react': fileURLToPath(new URL('../src/index.ts', import.meta.url)) },
  },
  build: {
    outDir: fileURLToPath(new URL('../dist/docs', import.meta.url)),
    emptyOutDir: true,
    // Un solo paquete de unos 260 kB con gzip (las páginas, los ejemplos y los datos de API): para el
    // borrador alcanza; partir por página se decide al publicar (ADR-0037, "Revisit if").
    chunkSizeWarningLimit: 1200,
  },
  server: { port: 5175, open: true },
})
