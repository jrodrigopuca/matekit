// Aviso de etiquetas recortadas en la barra fija (MK_TAB_LABEL_TRUNCATED), compartido por TabList y
// TabNav (ADR-0023, actualización del 2026-11-28). Un hook: solo lo usan las dos barras, que son
// cliente.
//
// En `layout="fixed"` las pestañas se reparten el ancho y la etiqueta que no entra se recorta con
// puntos suspensivos (tabs.css): el nombre accesible queda completo, pero quien mira no puede leerla.
// Se mide en el cliente: una etiqueta está recortada si su contenido es más ancho que su caja
// (`scrollWidth > clientWidth`). Los dos son enteros redondeados y cada motor redondea a su manera
// (Firefox ubica en subpíxeles): se pide más de 1 px de diferencia para que una etiqueta que entra
// justa no avise. Una barra de 0 de ancho (oculta, en un panel con `display: none`) no cuenta.
//
// Cuándo: un cuadro después de cada cambio de tamaño de la barra (ResizeObserver, que también avisa
// al empezar a observar) y cuando terminan de cargar las fuentes (`document.fonts.ready`: una fuente
// web cambia el ancho del texto sin cambiar el de la barra). Una vez por instancia; después de avisar
// deja de observar. Solo en desarrollo.

import { useEffect, useRef, type RefObject } from 'react'
import { isDevelopment } from '../../internal/dev.ts'
import { mkWarn } from '../../internal/diagnostics.ts'
import type { TabsLayout } from './Tabs.tsx'

/** Diferencia mínima, en px, entre el contenido y la caja para contar una etiqueta como recortada. */
const TOLERANCE = 1

/** Etiquetas de esta barra (sin las de una barra anidada) recortadas por el ancho. */
export function truncatedLabels(list: HTMLElement): HTMLElement[] {
  // Una barra oculta mide 0 (y sus etiquetas también): no hay nada que recortar a la vista. Una
  // etiqueta de 0 en una barra visible sí cuenta: es el recorte total (muchas pestañas en poco ancho).
  if (list.clientWidth === 0) return []
  return [...list.querySelectorAll<HTMLElement>('.mk-tab-label')].filter(
    (label) => label.closest('.mk-tab-list') === list && label.scrollWidth - label.clientWidth > TOLERANCE,
  )
}

export function useTruncatedLabelWarning(
  listRef: RefObject<HTMLElement | null>,
  layout: TabsLayout,
  component: 'TabList' | 'TabNav',
) {
  const warned = useRef({})
  useEffect(() => {
    const list = listRef.current
    if (!list || layout !== 'fixed' || !isDevelopment() || typeof ResizeObserver === 'undefined') return
    let done = false
    let frame = 0
    const check = () => {
      frame = 0
      if (done) return
      const clipped = truncatedLabels(list)
      if (clipped.length === 0) return
      done = true
      observer.disconnect()
      mkWarn(
        'MK_TAB_LABEL_TRUNCATED',
        {
          component,
          problem: 'with layout="fixed", some tab labels do not fit and are cut off with an ellipsis, so they cannot be read on screen',
          fix: `use layout="scrollable" (<${component} layout="scrollable">), or shorten the labels or use fewer tabs`,
        },
        { labels: clipped.map((label) => label.textContent ?? ''), width: list.clientWidth },
        { once: warned.current },
      )
    }
    const schedule = () => {
      if (!done && !frame) frame = requestAnimationFrame(check)
    }
    const observer = new ResizeObserver(schedule)
    observer.observe(list)
    void document.fonts?.ready.then(schedule)
    return () => {
      done = true
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [listRef, layout, component])
}
