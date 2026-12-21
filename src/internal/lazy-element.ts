// Módulo interno universal (ADR-0003): sin estado, efectos, contexto ni eventos.
//
// Un elemento puede llegar envuelto en un nodo `lazy` de React: desde un Server Component, en una navegación del
// cliente, React lo entrega así si lo que necesita todavía no está listo (hallazgo 49 de mk-mail). React lo dibuja
// como al elemento, pero `isValidElement` da falso y no se puede clonar.
import { Children, type ReactNode } from 'react'

const LAZY = Symbol.for('react.lazy')

// El elemento de adentro de un nodo `lazy`; cualquier otra cosa sale igual. Todo componente que clona su único hijo
// o el elemento de una prop (`render`) lo llama antes de `isValidElement`. Los que recorren los hijos con
// `Children.*` no lo necesitan: React ya los resuelve ahí.
//
// Se resuelve con `Children.forEach` y no con los campos internos del nodo: es API pública, le da a la función el
// elemento con su propia `key` (con `Children.toArray` cambiaría, y el disparador se volvería a montar) y, si el
// nodo sigue pendiente, suspende como al dibujarlo. Si adentro no hay exactamente un nodo, devuelve lo recibido y el
// componente da su error de siempre.
export function resolveLazy(node: unknown): unknown {
  if (typeof node !== 'object' || node === null || (node as { $$typeof?: unknown }).$$typeof !== LAZY) return node
  const found: ReactNode[] = []
  Children.forEach(node as ReactNode, (child) => {
    found.push(child)
  })
  return found.length === 1 ? found[0] : node
}
