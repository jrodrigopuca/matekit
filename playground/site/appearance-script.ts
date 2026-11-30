// El script en línea del <head> del sitio (M22): aplica la apariencia guardada antes de la primera
// pintura, la receta de la guía Theming ("Restore a saved theme before the first paint"). Antes, el
// sitio la aplicaba solo en un efecto de React y pintaba primero el tema del sistema.
//
// Módulo puro (sin React ni DOM al cargar): lo importan appearance.ts (la clave) y vite.config.ts,
// que lo inyecta en index.html al servir y al compilar. tests/site.test.ts lo corre contra un
// documento falso.

/** Clave de localStorage de la apariencia del sitio. */
export const APPEARANCE_KEY = 'matekit-docs-appearance'

const THEMES = ['light', 'dark']
const CONTRASTS = ['standard', 'medium', 'high']
const MOTIONS = ['expressive', 'standard']
const DIRECTIONS = ['ltr', 'rtl']

/**
 * El texto del script: lee la apariencia guardada y pone en <html> data-theme, data-contrast,
 * data-palette (de `palettes`), data-motion y dir, validando cada valor. "system" y lo inválido no
 * ponen nada (los valores del sistema); un error (almacenamiento bloqueado) deja todo como está.
 */
export function appearanceScript(palettes: readonly string[]): string {
  const list = (values: readonly string[]) => JSON.stringify(values)
  return (
    '(function(){try{' +
    `var s=JSON.parse(localStorage.getItem(${JSON.stringify(APPEARANCE_KEY)})||'{}'),h=document.documentElement;` +
    'function set(n,v,o){if(typeof v==="string"&&o.indexOf(v)!==-1)h.setAttribute(n,v)}' +
    `set('data-theme',s.theme,${list(THEMES)});` +
    `set('data-contrast',s.contrast,${list(CONTRASTS)});` +
    `set('data-palette',s.palette,${list(palettes)});` +
    `set('data-motion',s.motion,${list(MOTIONS)});` +
    `set('dir',s.dir,${list(DIRECTIONS)});` +
    '}catch(e){}})()'
  )
}
