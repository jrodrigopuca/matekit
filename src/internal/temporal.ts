// Acceso a `Temporal` (ADR-0052, decisión del autor del 2026-12-02: el date picker se construye sobre
// Temporal). Nunca al cargar un módulo: el paquete se importa también en navegadores sin Temporal, donde
// DateInput y el resto de la librería tienen que funcionar, y el HTML del servidor del DatePicker no lo toca. Lo piden el render del cliente después de hidratar, los manejadores y
// las funciones públicas de src/date-value.ts. Sin él (un navegador anterior a Chrome 144, Firefox 139 o
// Safari 27.3), un error MK_TEMPORAL_UNAVAILABLE con el motivo y el arreglo, en lugar de un ReferenceError.

import { mkError } from './diagnostics.ts'

type TemporalNamespace = typeof Temporal

export function temporalOrNull(): TemporalNamespace | null {
  const t = (globalThis as { Temporal?: TemporalNamespace }).Temporal
  return t && typeof t.PlainDate === 'function' ? t : null
}

export function requireTemporal(component: string): TemporalNamespace {
  const t = temporalOrNull()
  if (!t) {
    throw mkError('MK_TEMPORAL_UNAVAILABLE', {
      component,
      problem: 'this JavaScript engine has no Temporal, which the date picker needs',
      fix: 'use a browser with Temporal (Chrome or Edge 144, Firefox 139, Safari 27.3 or later; Node 26 on the server), or load a Temporal polyfill that defines globalThis.Temporal before rendering',
    })
  }
  return t
}
