// El `Temporal` de matekit (ADR-0052): el nativo, o la implementación de `temporalito` en un navegador que no lo
// tiene (Safari anterior a 27.3, Chrome 144 o Firefox 139). Es una dependencia común desde la 0.10.0 (decisión del autor
// del 2026-12-24): antes, sin Temporal, el calendario lanzaba un error y podía voltear la página entera.
//
// Todo matekit lo pide acá, nunca al global: temporalito no define `globalThis.Temporal`. El tipo es el nativo, el
// de la API pública (dateValueToPlainDate). Solo lo importan date.ts y date-value-temporal.ts: una app que no usa el
// calendario ni las funciones que devuelven o usan Temporal no lo descarga (pnpm check-package lo comprueba).

import { Temporal as Implementation } from 'temporalito'

export const temporal: typeof Temporal = Implementation
