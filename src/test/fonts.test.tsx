// La fuente alojada (ADR-0038) en cada motor: que el texto se mida con Roboto Flex y no con una del
// sistema, que el tamaño óptico se aplique solo y que el respaldo ajustado ocupe lo mismo mientras
// carga. Las cifras esperadas salen de las tablas del woff2 (pnpm fonts:fetch las anota en
// fonts/roboto-flex.json), no de una corrida: así no dependen del motor ni del sistema operativo.

import { describe, expect, inject, test } from 'vitest'
import { server } from 'vitest/browser'
import pin from '../../fonts/roboto-flex.json' with { type: 'json' }
import { render } from './render.tsx'

const { sample, sampleEm, ascentEm, descentEm } = pin.metrics

// Texto en una línea, sin interletrado ni ajustes de pares (kerning) ni ligaduras: el ancho es la suma
// de los avances de la tabla hmtx. A 14 px, opsz automático vale 14, la instancia por defecto.
async function line(family: string, size: number, extra = ''): Promise<HTMLElement> {
  const c = await render(
    <span
      className="probe"
      style={{
        fontFamily: family,
        fontSize: size,
        whiteSpace: 'nowrap',
        fontKerning: 'none',
        fontVariantLigatures: 'none',
        letterSpacing: 0,
        lineHeight: 'normal',
      }}
    >
      {sample}
    </span>,
  )
  const el = c.querySelector<HTMLElement>('.probe')!
  if (extra) el.style.cssText += extra
  return el
}

describe('fuente: Roboto Flex alojada', () => {
  test('cargó desde el paquete y los componentes la usan (familia de los tokens)', async () => {
    expect(document.fonts.check('16px "Roboto Flex"')).toBe(true)
    const c = await render(<p style={{ font: 'var(--md-sys-typescale-body-large-size) var(--md-sys-typescale-body-large-font)' }}>x</p>)
    expect(getComputedStyle(c.querySelector('p')!).fontFamily).toMatch(/^"?Roboto Flex"?, "?Roboto Flex Fallback"?/)
  })

  test('el ancho del texto es el de los avances del archivo (mismos glifos en todo sistema)', async () => {
    const el = await line('"Roboto Flex"', 14)
    // Firefox ubica en 1/60 px y WebKit redondea avances: 0,2 % sobre unos 1427 px es menos de 3 px,
    // y cualquier otra fuente (Arial, DejaVu, Liberation) se aparta más de un 1 %.
    expect(el.getBoundingClientRect().width / (sampleEm * 14)).toBeCloseTo(1, 2)
  })

  // WebKit en Linux (el del CI) no aplica el tamaño óptico automático: el ancho a 57 px dio igual con y
  // sin font-optical-sizing (diferencia 0, CI del 2026-11-29); en el WebKit de macOS sí lo aplica. Sin
  // efecto en el diseño (solo el dibujo de las letras grandes); se saltea solo ahí.
  // La plataforma viene de Node (provide en vitest.config.ts): el UA del WebKit de Playwright no dice Linux.
  const webkitLinux = server.browser === 'webkit' && inject('platform') === 'linux'
  test.skipIf(webkitLinux)('el tamaño óptico es automático: a 57 px no mide lo mismo que con opsz fijo en 14', async () => {
    const auto = (await line('"Roboto Flex"', 57)).getBoundingClientRect().width
    const fixed = (await line('"Roboto Flex"', 57, 'font-optical-sizing: none')).getBoundingClientRect().width
    expect(Math.abs(auto - fixed) / fixed).toBeGreaterThan(0.01)
  })
})

describe('fuente: respaldo ajustado (Roboto Flex Fallback)', () => {
  // El respaldo es Arial o Liberation Sans locales: si el sistema no tiene ninguna (algunos Linux), la
  // cara queda en error y no hay nada que medir.
  const fallbackLoaded = async (): Promise<boolean> => {
    const faces = [...document.fonts].filter((f) => f.family.replaceAll(/["']/g, '') === 'Roboto Flex Fallback')
    const results = await Promise.allSettled(faces.map((f) => f.load()))
    return results.some((r) => r.status === 'fulfilled')
  }

  // A 14 px: size-adjust se calculó con la instancia por defecto (opsz 14); a otro tamaño, opsz
  // automático cambia un poco el ancho de Roboto Flex y el respaldo no lo sigue.
  test('ocupa el mismo ancho que Roboto Flex en el texto de muestra', async (ctx) => {
    if (!(await fallbackLoaded())) ctx.skip()
    const fallback = (await line('"Roboto Flex Fallback"', 14)).getBoundingClientRect().width
    expect(fallback / (sampleEm * 14)).toBeCloseTo(1, 2)
  })

  // WebKit aplica size-adjust pero no ascent-override ni descent-override (MDN, 2026-11-29): ahí la
  // línea base del respaldo es la de Arial.
  test.skipIf(server.browser === 'webkit')(
    'tiene el mismo alto de línea normal y la misma línea base que Roboto Flex',
    async (ctx) => {
      if (!(await fallbackLoaded())) ctx.skip()
      // Grande, para que la diferencia entre aplicar o no size-adjust a los *-override (1 %, unos
      // 2 px) quede por encima del redondeo a píxeles enteros de Firefox.
      const size = 200
      const metrics = async (family: string) => {
        const el = await line(family, size, 'display: inline-block')
        const baseline = document.createElement('span')
        baseline.style.cssText = 'display: inline-block; width: 0; height: 0; vertical-align: baseline'
        el.append(baseline)
        const box = el.getBoundingClientRect()
        return { height: box.height, baseline: baseline.getBoundingClientRect().top - box.top }
      }
      const flex = await metrics('"Roboto Flex"')
      const fallback = await metrics('"Roboto Flex Fallback"')
      expect(Math.abs(flex.height - (ascentEm + descentEm) * size)).toBeLessThan(1.5)
      expect(Math.abs(fallback.height - flex.height)).toBeLessThan(1.5)
      expect(Math.abs(fallback.baseline - flex.baseline)).toBeLessThan(1.5)
    },
  )
})
