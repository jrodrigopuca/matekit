// Nombre accesible obligatorio de los indicadores sin texto visible (LoadingIndicator,
// LinearProgressIndicator y CircularProgressIndicator): ARIA exige nombre en un `progressbar`.
// Puede venir de tres lados, y el tipo exige al menos uno:
// - `label`: un texto propio, que el componente pone en `aria-label`;
// - `aria-labelledby`: el id de una etiqueta visible (manda sobre `aria-label` en el cálculo del
//   nombre, así que se acepta junto con `label`);
// - `aria-label`: el atributo directo.
// `label` y `aria-label` juntos no: los dos irían al mismo atributo.

/** Props de nombre accesible: `label`, `aria-labelledby` o `aria-label` (al menos uno). */
export type AccessibleNameProps =
  | {
      /** Nombre accesible (se vuelve `aria-label`), por ejemplo "Subiendo foto". */
      label: string
      'aria-labelledby'?: string | undefined
      'aria-label'?: undefined
    }
  | {
      label?: undefined
      /** Id de la etiqueta visible que nombra al indicador. */
      'aria-labelledby': string
      'aria-label'?: string | undefined
    }
  | {
      label?: undefined
      'aria-labelledby'?: string | undefined
      'aria-label': string
    }

// Comprobación en el DOM, para los avisos de nombre que se miden después de montar
// (MK_SURFACE_UNNAMED, MK_FIELD_UNNAMED): el nombre puede venir de una parte (DialogHeadline,
// TextFieldLabel) que registra su id en un efecto, de un `<label>` propio de la app o de un id que
// la app pasa. No es el cálculo completo de accname: alcanza con saber si hay *algún* nombre, y ante
// la duda dice que sí (un aviso falso es peor que uno que falta). Sin `window` al cargar: el módulo
// lo siguen importando componentes universales por sus tipos.

/** Texto de un elemento que nombra a otro (su contenido o su `aria-label`). */
function hasText(el: Element | null): boolean {
  return !!el && (!!el.textContent?.trim() || !!el.getAttribute('aria-label')?.trim())
}

/**
 * Si el elemento tiene un nombre accesible no vacío: `aria-label`, `aria-labelledby` que apunta a
 * algo con texto, un `<label>` asociado (en los campos) o `title`. El `placeholder` no cuenta: se
 * borra al escribir y no es una etiqueta (WCAG 3.3.2).
 */
export function hasAccessibleName(el: Element): boolean {
  if (el.getAttribute('aria-label')?.trim()) return true
  const ids = el.getAttribute('aria-labelledby')?.split(/\s+/).filter(Boolean) ?? []
  if (ids.some((id) => hasText(el.ownerDocument.getElementById(id)))) return true
  const labels = 'labels' in el ? (el.labels as NodeListOf<HTMLLabelElement> | null) : null
  if (labels && [...labels].some(hasText)) return true
  return !!el.getAttribute('title')?.trim()
}
