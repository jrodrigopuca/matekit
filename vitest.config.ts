import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { playwright } from '@vitest/browser-playwright'
import type { BrowserCommand } from 'vitest/node'

// Mantener apretado el botón del mouse sobre un elemento, para probar :active y la onda.
// userEvent no lo permite; estos comandos corren del lado de Playwright.
// Espera a que el navegador marque el elemento como presionado: mouse.down() puede volver antes (el WebKit de
// Linux del CI, docs/motores.md) y la prueba leería todavía el hover. Con tope: un deshabilitado no llega a
// :active, y si nunca llega decide la prueba. El elemento puede haberse ido al apretar.
const untilPressed = (locator: { evaluate: (fn: (el: Element) => Promise<void>, arg?: undefined, options?: { timeout: number }) => Promise<void> }) =>
  locator
    .evaluate(
      async (el) => {
        for (let i = 0; i < 10 && !el.matches(':active'); i++) await new Promise((r) => requestAnimationFrame(r))
      },
      undefined,
      { timeout: 500 },
    )
    .catch(() => {})
const pressDown: BrowserCommand<[selector: string]> = async (ctx, selector) => {
  const target = ctx.iframe.locator(selector)
  await target.hover()
  await ctx.page.mouse.down()
  await untilPressed(target)
}
const pressUp: BrowserCommand<[]> = async (ctx) => {
  await ctx.page.mouse.up()
}
// Puntero en un punto del elemento (x, y relativos a su esquina superior izquierda), para el
// Slider: moveTo mueve el mouse; pressAt lo mueve y aprieta; dragThrough aprieta en el primer
// punto y pasa por los demás sin soltar (un arrastre; después, pressUp).
const moveTo: BrowserCommand<[selector: string, x: number, y: number]> = async (ctx, selector, x, y) => {
  await ctx.iframe.locator(selector).hover({ position: { x, y }, force: true })
}
const pressAt: BrowserCommand<[selector: string, x: number, y: number]> = async (ctx, selector, x, y) => {
  const target = ctx.iframe.locator(selector)
  await target.hover({ position: { x, y }, force: true })
  await ctx.page.mouse.down()
  await untilPressed(target)
}
const dragThrough: BrowserCommand<[selector: string, points: Array<[x: number, y: number]>]> = async (
  ctx,
  selector,
  points,
) => {
  const box = await ctx.iframe.locator(selector).boundingBox()
  if (!box) throw new Error(`dragThrough: ${selector} no está visible`)
  const [first, ...rest] = points
  if (!first) return
  // boundingBox() del elemento ya es relativo a la página principal.
  await ctx.page.mouse.move(box.x + first[0], box.y + first[1])
  await ctx.page.mouse.down()
  for (const [x, y] of rest) await ctx.page.mouse.move(box.x + x, box.y + y)
}
// Rueda del mouse sobre el centro del elemento (ScrollField): un desplazamiento real del navegador,
// con su scroll snapping y su `scrollend`.
const wheel: BrowserCommand<[selector: string, deltaY: number]> = async (ctx, selector, deltaY) => {
  await ctx.iframe.locator(selector).hover({ force: true })
  await ctx.page.mouse.wheel(0, deltaY)
}
// Emular prefers-reduced-motion (true) o volver a la preferencia sin emular (false).
const reduceMotion: BrowserCommand<[on: boolean]> = async (ctx, on) => {
  await ctx.page.emulateMedia({ reducedMotion: on ? 'reduce' : null })
}
// Emular el modo de alto contraste (forced-colors: active) o quitarlo.
const forcedColors: BrowserCommand<[on: boolean]> = async (ctx, on) => {
  await ctx.page.emulateMedia({ forcedColors: on ? 'active' : null })
}
// Emular prefers-contrast: more (true) o quitarlo (false).
const prefersContrast: BrowserCommand<[on: boolean]> = async (ctx, on) => {
  await ctx.page.emulateMedia({ contrast: on ? 'more' : null })
}

// Zonas seguras del dispositivo (env(safe-area-inset-*)), las de un teléfono con muesca, o en 0
// (null, lo de un escritorio). Solo Chromium: el protocolo de DevTools (Emulation.setSafeAreaInsetsOverride, probado
// el 2026-11-30 con Chrome 158, también dentro del iframe de las pruebas); Firefox y WebKit no tienen
// forma de emularlas desde Playwright, así que ahí falla y la prueba se saltea.
const safeArea: BrowserCommand<[insets: { top?: number; right?: number; bottom?: number; left?: number } | null]> = async (
  ctx,
  insets,
) => {
  // newCDPSession falla fuera de Chromium.
  const session = await ctx.page.context().newCDPSession(ctx.page)
  await session.send('Emulation.setSafeAreaInsetsOverride', {
    insets: { top: 0, right: 0, bottom: 0, left: 0, ...(insets ?? {}) },
  })
  await session.detach()
}

// Motores donde corren las pruebas, elegidos con la variable MK_BROWSERS (separados por coma):
// - chrome (por defecto): el Chrome instalado en el sistema (channel: 'chrome'), sin descargar
//   navegadores. Es lo que corre en local.
// - firefox y webkit: los navegadores de Playwright (`pnpm exec playwright install firefox
//   webkit`). Los usa el CI, en un trabajo por motor; WebKit es el motor de Safari.
const ENGINES = {
  chrome: { browser: 'chromium', provider: playwright({ launchOptions: { channel: 'chrome' } }) },
  firefox: { browser: 'firefox', provider: playwright() },
  webkit: { browser: 'webkit', provider: playwright() },
} as const
type Engine = keyof typeof ENGINES

const requested = (process.env['MK_BROWSERS'] ?? 'chrome').split(',').map((s) => s.trim())
const unknown = requested.filter((name) => !(name in ENGINES))
if (unknown.length) {
  throw new Error(`MK_BROWSERS: motor desconocido (${unknown.join(', ')}); opciones: ${Object.keys(ENGINES).join(', ')}`)
}

// MK_SERIAL=1 corre los archivos de prueba de a uno (sin paralelismo entre archivos) y lo avisa a
// las pruebas con inject('serial'). Lo usa el CI para los arrastres del Slider en Firefox, que
// fallan cuando otros archivos corren en paralelo (ver src/molecules/Slider/Slider.test.tsx).
const serial = process.env['MK_SERIAL'] === '1'

// Pruebas de componentes en un navegador real: los estados de los átomos (hover, foco,
// presionado) son CSS y solo se pueden comprobar con un motor de navegador.
export default defineConfig({
  plugins: [react()],
  // react-dom/server solo lo importa la prueba de hidratación de NavigationSuite. Sin declararlo,
  // Vite lo descubre a mitad de la corrida (sin caché, como en el CI), recarga y deja dos copias de
  // React ("Invalid hook call"; visto el 2026-11-27).
  optimizeDeps: { include: ['react-dom/server'] },
  test: {
    include: ['src/**/*.test.tsx'],
    fileParallelism: !serial,
    // platform: el sistema donde corre el navegador (el UA de WebKit de Playwright no dice Linux).
    provide: { serial, platform: process.platform },
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: requested.map((name) => ({ ...ENGINES[name as Engine] })),
      commands: { pressDown, pressUp, pressAt, moveTo, dragThrough, wheel, reduceMotion, forcedColors, prefersContrast, safeArea },
    },
  },
})
