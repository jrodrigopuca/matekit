// Módulo interno (no se exporta desde src/index.ts): la búsqueda por letra de las listas con
// teclado, la de APG para menús y listbox. La usan MenuContent (foco real en los elementos) y Select
// (opción activa con aria-activedescendant, ADR-0036). Sacada del Menu el 2026-11-29 para no tener
// dos copias.
//
// Caracteres imprimibles escritos seguidos (menos de 500 ms entre uno y otro) forman el texto
// buscado; una misma letra repetida recorre los que empiezan con ella.

/** Tiempo máximo entre dos teclas de una misma búsqueda (APG sugiere alrededor de medio segundo). */
export const TYPEAHEAD_RESET_MS = 500

export interface TypeaheadBuffer {
  text: string
  time: number
}

/** Un búfer vacío, para guardar en un `useRef` por componente. */
export const createTypeahead = (): TypeaheadBuffer => ({ text: '', time: 0 })

/** Si el búfer tiene una búsqueda en curso (para que un Espacio sea parte del texto y no una elección). */
export function typeaheadActive(buffer: TypeaheadBuffer, now: number = Date.now()): boolean {
  return buffer.text !== '' && now - buffer.time <= TYPEAHEAD_RESET_MS
}

/**
 * Suma `key` al búfer y devuelve el índice del elemento a enfocar (o -1 si ninguno coincide).
 * `texts` son los textos de los elementos en orden y `current` el índice del enfocado (-1 si
 * ninguno). Con una letra repetida busca desde el siguiente; con un texto, desde el actual (sigue
 * en el mismo mientras coincida).
 */
export function typeaheadMatch(
  buffer: TypeaheadBuffer,
  key: string,
  texts: readonly string[],
  current: number,
  now: number = Date.now(),
): number {
  buffer.text = now - buffer.time > TYPEAHEAD_RESET_MS ? key : buffer.text + key
  buffer.time = now
  const query = buffer.text.toLocaleLowerCase()
  const repeated = [...query].every((ch) => ch === query[0])
  const search = repeated ? query.slice(0, 1) : query
  const start = repeated ? current + 1 : Math.max(current, 0)
  for (let step = 0; step < texts.length; step++) {
    const i = (start + step) % texts.length
    if (texts[i]?.trim().toLocaleLowerCase().startsWith(search)) return i
  }
  return -1
}
