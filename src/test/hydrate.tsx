import { useEffect, type ReactNode } from 'react'
import { hydrateRoot, type Root } from 'react-dom/client'

/**
 * Hidrata `ui` sobre el HTML del servidor que ya tiene `host` y espera a que React termine: un componente
 * vacío al final avisa desde su efecto, que corre cuando la hidratación se confirma.
 *
 * Por qué: la hidratación es concurrente y, con la máquina cargada, puede no terminar en un par de cuadros;
 * las comprobaciones de la prueba tienen que correr con el árbol ya hidratado. Y si algo actualiza la raíz
 * antes de que termine (un `render` o un cambio de estado; desmontar no, comprobado), React descarta el HTML
 * del servidor y lo informa como error recuperable: "This root received an early update, before anything
 * was able hydrate". Sin `onRecoverableError` sale como error global sin manejar, que Vitest cuenta aparte y
 * hace fallar la corrida con todas las pruebas en verde (CI de WebKit, 2026-11-29, prueba de hidratación de
 * PaneScaffold; no se reprodujo en local ni se encontró qué actualizó la raíz). Acá queda en `recoverable`,
 * y la prueba falla con su nombre si aparece.
 */
export async function hydrate(host: Element, ui: ReactNode): Promise<{ root: Root; recoverable: unknown[] }> {
  const recoverable: unknown[] = []
  let done!: () => void
  const hydrated = new Promise<void>((resolve) => {
    done = resolve
  })
  function Hydrated() {
    useEffect(() => done(), [])
    return null
  }
  const root = hydrateRoot(
    host,
    <>
      {ui}
      <Hydrated />
    </>,
    { onRecoverableError: (error) => recoverable.push(error) },
  )
  await hydrated
  return { root, recoverable }
}
