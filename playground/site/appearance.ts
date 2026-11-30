// Ajustes de "Appearance" (D10): tema, contraste, paleta, esquema de movimiento y dirección. Se
// aplican sobre <html> (así el cuerpo, la capa superior y el desplazamiento de más siguen el tema) y
// se guardan en localStorage con try/catch: sin almacenamiento, vuelven a los del sistema. Antes de la
// primera pintura los pone el script en línea del <head> (appearance-script.ts, M22); el efecto de acá
// los mantiene al día cuando cambian.
import { useEffect, useState } from 'react'
import { APPEARANCE_KEY } from './appearance-script.ts'

export type Theme = 'system' | 'light' | 'dark'
export type Contrast = 'system' | 'standard' | 'medium' | 'high'
export type Motion = 'expressive' | 'standard'
export type Direction = 'ltr' | 'rtl'

export interface Appearance {
  theme: Theme
  contrast: Contrast
  palette: string
  motion: Motion
  dir: Direction
}

export const DEFAULT_APPEARANCE: Appearance = { theme: 'system', contrast: 'system', palette: 'baseline', motion: 'expressive', dir: 'ltr' }

const KEY = APPEARANCE_KEY
const pick = <T extends string>(value: unknown, options: readonly T[], fallback: T): T =>
  options.includes(value as T) ? (value as T) : fallback

function load(palettes: readonly string[]): Appearance {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, unknown>
    return {
      theme: pick(saved['theme'], ['system', 'light', 'dark'], 'system'),
      contrast: pick(saved['contrast'], ['system', 'standard', 'medium', 'high'], 'system'),
      palette: pick(saved['palette'], palettes, 'baseline'),
      motion: pick(saved['motion'], ['expressive', 'standard'], 'expressive'),
      dir: pick(saved['dir'], ['ltr', 'rtl'], 'ltr'),
    }
  } catch {
    return DEFAULT_APPEARANCE
  }
}

export function useAppearance(palettes: readonly string[]) {
  const [appearance, setAppearance] = useState<Appearance>(() => load(palettes))
  useEffect(() => {
    const html = document.documentElement
    const set = (name: string, value: string | null) => (value === null ? html.removeAttribute(name) : html.setAttribute(name, value))
    set('data-theme', appearance.theme === 'system' ? null : appearance.theme)
    set('data-contrast', appearance.contrast === 'system' ? null : appearance.contrast)
    set('data-palette', appearance.palette)
    set('data-motion', appearance.motion)
    set('dir', appearance.dir)
    try {
      localStorage.setItem(KEY, JSON.stringify(appearance))
    } catch {
      // Privado, bloqueado o lleno: queda en memoria.
    }
  }, [appearance])
  const update = (patch: Partial<Appearance>) => setAppearance((a) => ({ ...a, ...patch }))
  return [appearance, update] as const
}

/** Una media query como estado (`(min-width: 52.5rem)`). */
export function useMedia(query: string): boolean {
  const [matches, setMatches] = useState(() => matchMedia(query).matches)
  useEffect(() => {
    const mq = matchMedia(query)
    const onChange = () => setMatches(mq.matches)
    onChange()
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [query])
  return matches
}
