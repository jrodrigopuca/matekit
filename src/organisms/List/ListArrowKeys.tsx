'use client'
// Parte cliente de `List arrowKeys` (ADR-0018, actualización del 2026-12-22): el `<ul>` con las flechas. `List`
// sigue universal y la dibuja solo si se lo piden; las filas que llegan de un Server Component siguen siéndolo.
//
// Como las flechas de Compose (FocusInteropUtils.android.kt las traduce a mover el foco en esa dirección):
// - ↑ y ↓ van a la fila vecina, al control de la misma columna (el de borde de inicio más cercano: de casilla a
//   casilla, de estrella a estrella). ← y → recorren los controles de la fila, invertidas en RTL.
// - Sin vuelta en los extremos: ahí la tecla no se captura y el navegador desplaza la página.
// - Tab no cambia: cada control sigue siendo una parada. Por eso no usa useRovingFocus, que deja una sola.
//
// Un control que ya usa las flechas las conserva: los que cancelan el evento (un MenuTrigger, un Select) y los
// nativos de OWN_ARROWS (el radio cambia la opción, un campo mueve el cursor).

import type { HTMLAttributes, KeyboardEvent, Ref } from 'react'

const FOCUSABLE = 'a[href], button, input, select, textarea, summary, [tabindex], [contenteditable]'
const OWN_ARROWS =
  'input:not([type="checkbox"], [type="button"], [type="submit"], [type="reset"], [type="image"]), select, textarea, [contenteditable]:not([contenteditable="false"])'

const canFocus = (el: HTMLElement) =>
  el.tabIndex >= 0 && !el.matches(':disabled') && !el.closest('[inert]') && el.checkVisibility({ visibilityProperty: true })

// Los controles de una fila, en renglones. Casi siempre es uno; el contenido abierto de un ListItemDetails suma los
// suyos debajo del <summary>, agrupados por lo que se ve a la misma altura.
function linesOf(row: HTMLElement): HTMLElement[][] {
  const main: HTMLElement[] = []
  const below: HTMLElement[][] = []
  for (const el of row.querySelectorAll<HTMLElement>(FOCUSABLE)) {
    // Los de una lista anidada o los de una capa (un menú, un diálogo) no son de la fila.
    if (el.closest('.mk-list-item, dialog, [popover]') !== row || !canFocus(el)) continue
    const details = el.closest('details')
    if (!details || !row.contains(details) || el.closest('summary')) {
      main.push(el)
      continue
    }
    const { top, bottom } = el.getBoundingClientRect()
    const line = below.at(-1)
    const last = line?.[0]?.getBoundingClientRect()
    const middle = (top + bottom) / 2
    if (line && last && middle > last.top && middle < last.bottom) line.push(el)
    else below.push([el])
  }
  return main.length > 0 ? [main, ...below] : below
}

function neighbor(root: HTMLElement, from: HTMLElement, key: string): HTMLElement | undefined {
  const row = from.closest<HTMLElement>('.mk-list-item')
  if (!row || row.closest('.mk-list') !== root) return undefined
  const lines = linesOf(row)
  const at = lines.findIndex((line) => line.includes(from))
  const line = lines[at]
  if (!line) return undefined
  const rtl = getComputedStyle(root).direction === 'rtl'

  if (key === 'ArrowLeft' || key === 'ArrowRight') {
    return line[line.indexOf(from) + ((key === 'ArrowRight') !== rtl ? 1 : -1)]
  }

  const step = key === 'ArrowDown' ? 1 : -1
  let target = lines[at + step]
  if (!target) {
    // La fila siguiente que tenga algún control: las de solo contenido se saltean.
    const rows = [...root.querySelectorAll<HTMLElement>('.mk-list-item')].filter((el) => el.closest('.mk-list') === root)
    for (let i = rows.indexOf(row) + step; !target && rows[i]; i += step) target = linesOf(rows[i]!).at(step === 1 ? 0 : -1)
  }
  if (!target) return undefined
  const start = (el: HTMLElement) => {
    const rect = el.getBoundingClientRect()
    return rtl ? -rect.right : rect.left
  }
  const x = start(from)
  return target.reduce((best, el) => (Math.abs(start(el) - x) < Math.abs(start(best) - x) ? el : best))
}

export function ListArrowKeys({ onKeyDown, ...props }: HTMLAttributes<HTMLUListElement> & { ref?: Ref<HTMLUListElement> | undefined }) {
  const handleKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) return
    const from = event.target as HTMLElement
    if (from.matches(OWN_ARROWS)) return
    const next = neighbor(event.currentTarget, from, event.key)
    if (!next) return
    event.preventDefault()
    // focusVisible: el foco llegó por teclado; WebKit no lo marca por sí solo al enfocar por script.
    next.focus({ focusVisible: true } as FocusOptions)
    // El navegador trae a la vista el elemento (el texto del enlace), pero el anillo se dibuja en la fila entera. Un
    // acordeón no: su <summary> ya es la fila, y abierto puede ser más alto que la ventana.
    if (!next.closest('details')) next.closest('.mk-list-item')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }
  return <ul {...props} onKeyDown={handleKeyDown} />
}
