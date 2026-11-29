// Ayudas para las pruebas en navegador.

import { act, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach } from 'vitest'
import { userEvent } from 'vitest/browser'
import '../styles.css'

// act() solo se usa para montar y desmontar. React exige que el entorno se declare de pruebas
// mientras corre act() (si no, avisa "The current testing environment is not configured to
// support act(...)"), pero si queda declarado siempre, avisa por cada actualización que causa
// un evento real del navegador ("not wrapped in act"). Esos eventos vienen de Playwright y las
// pruebas esperan su resultado en el DOM, así que la marca se activa solo durante act().
declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}
async function inAct(fn: () => void): Promise<void> {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  try {
    await act(async () => fn())
  } finally {
    globalThis.IS_REACT_ACT_ENVIRONMENT = false
  }
}

// Sin transiciones durante las pruebas: getComputedStyle devolvería valores intermedios.
const noMotion = document.createElement('style')
noMotion.id = 'mk-test-no-motion'
noMotion.textContent = '*, *::before, *::after { transition: none !important; }'
document.head.append(noMotion)

/** Ejecuta fn con las transiciones activas (para revisar su declaración). */
export function withMotion<T>(fn: () => T): T {
  noMotion.media = 'not all'
  try {
    return fn()
  } finally {
    noMotion.media = ''
  }
}

let root: Root | undefined
let container: HTMLElement | undefined

/** Desmonta lo que haya renderizado la prueba anterior. */
async function cleanup() {
  if (root) await inAct(() => root?.unmount())
  root = undefined
  container?.remove()
  container = undefined
}

/**
 * Deja el puntero en una esquina lejana. Si no, queda donde lo dejó la prueba anterior y, si el
 * componente nuevo aparece debajo, empieza con hover (en CI eso cambia según el orden).
 */
async function pointerAway() {
  const spot = document.createElement('div')
  spot.style.cssText = 'position: fixed; right: 0; bottom: 0; width: 4px; height: 4px;'
  document.body.append(spot)
  await userEvent.hover(spot)
  spot.remove()
}

/**
 * Deja el foco al principio de la página de la prueba, sin ningún elemento enfocado. Firefox, si
 * una prueba anterior dejó el foco fuera del documento de la prueba (que corre en un iframe),
 * hace que el primer Tab no entre al documento (pasaba al azar según el orden). Enfocar un
 * elemento propio y quitarlo devuelve el foco al documento.
 */
function focusAway() {
  const spot = document.createElement('button')
  spot.style.cssText = 'position: fixed; left: 0; top: 0; width: 1px; height: 1px; opacity: 0;'
  document.body.prepend(spot)
  spot.focus()
  spot.remove()
}

// La fuente de matekit (Roboto Flex alojada en el paquete, src/fonts.css, ADR-0038) se carga antes de
// la primera prueba: así el CI de Linux y macOS miden el texto con los mismos glifos, y no con la
// fuente del sistema mientras llega la propia (font-display: swap). Se cargan todos los subconjuntos,
// uno por uno: `document.fonts.load()` con un texto no alcanza, porque a veces corre antes de que el
// navegador registre los @font-face de la hoja recién insertada y resuelve sin cargar nada (pasó en
// Chrome con a11y.test.tsx y forced-colors.test.tsx). Si un archivo no carga (una url rota, la hoja
// sin importar), fallan todas las pruebas con este motivo en vez de medir en silencio con otra fuente.
const robotoFlexFaces = (): FontFace[] =>
  [...document.fonts].filter((f) => f.family.replaceAll(/["']/g, '') === 'Roboto Flex')
for (let frame = 0; frame < 120 && robotoFlexFaces().length === 0; frame++) {
  await new Promise(requestAnimationFrame)
}
const loadedFaces = await Promise.allSettled(robotoFlexFaces().map((f) => f.load()))
if (loadedFaces.length === 0 || loadedFaces.some((r) => r.status === 'rejected')) {
  const states = robotoFlexFaces().map((f) => `${f.unicodeRange.slice(0, 14)}…: ${f.status}`)
  throw new Error(`Roboto Flex no cargó (${states.join('; ') || 'sin @font-face'}): revisar src/fonts.css`)
}

// Cada prueba empieza aislada de la anterior: sin componentes montados (un diálogo abierto
// dejaría la página sin scroll), con el puntero lejos y sin foco. También espera las fuentes que
// la prueba anterior haya pedido (otro subconjunto), para no medir durante el cambio.
beforeEach(async () => {
  await document.fonts.ready
  await pointerAway()
  focusAway()
})
afterEach(cleanup)

export async function render(ui: ReactNode): Promise<HTMLElement> {
  await cleanup()
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  await inAct(() => root?.render(ui))
  return container
}

export const style = (el: Element | null): CSSStyleDeclaration => {
  if (!el) throw new Error('elemento no encontrado')
  return getComputedStyle(el)
}

/** Color de un rol del esquema en el formato que devuelve getComputedStyle. */
export function roleColor(role: string): string {
  const probe = document.createElement('span')
  probe.style.color = `var(--md-sys-color-${role})`
  document.body.append(probe)
  const value = getComputedStyle(probe).color
  probe.remove()
  return value
}
