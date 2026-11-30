'use client'
// Módulo interno (no se exporta): el selector de AM/PM de los modos del time picker, común a TimeInput
// (ADR-0042) y TimeScroll (ADR-0043). Un radiogroup de dos `<button role="radio">` con una sola parada
// de Tab; cualquier flecha elige la otra opción y le pasa el foco (dos opciones: radio de APG), como el
// `selectableGroup` de Compose. Las clases conservan el nombre de la primera que lo usó
// (`mk-time-input-period*`): las pruebas de contraste y de alto contraste las buscan así. El aspecto
// vive en time-period.css; el alto lo pone cada modo (80 junto a los campos, 120 junto a la rueda).

import type { KeyboardEvent, MouseEvent } from 'react'
import { FocusRing } from '../atoms/FocusRing/FocusRing.tsx'
import { Ripple } from '../atoms/Ripple/Ripple.tsx'
import { StateLayer } from '../atoms/StateLayer/StateLayer.tsx'

export interface TimePeriodProps {
  // true si la hora es de la tarde (PM).
  pm: boolean
  amLabel: string
  pmLabel: string
  // Nombre del grupo ("AM or PM").
  label: string
  disabled: boolean
  onChange: (pm: boolean, event: KeyboardEvent<HTMLElement> | MouseEvent<HTMLElement>) => void
}

export function TimePeriod({ pm, amLabel, pmLabel, label, disabled, onChange }: TimePeriodProps) {
  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled || e.altKey || e.ctrlKey || e.metaKey) return
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return
    e.preventDefault()
    const group = e.currentTarget.parentElement
    const other = group?.querySelector<HTMLButtonElement>(`[role="radio"]:not([aria-checked="true"])`)
    onChange(!pm, e)
    other?.focus()
  }

  const option = (isPm: boolean, text: string) => {
    const checked = pm === isPm
    return (
      <button
        type="button"
        role="radio"
        className="mk-time-input-period-option"
        aria-checked={checked}
        tabIndex={checked ? 0 : -1}
        disabled={disabled}
        onClick={(e) => {
          if (!checked) onChange(isPm, e)
        }}
        onKeyDown={handleKeyDown}
      >
        <StateLayer />
        <Ripple />
        <FocusRing />
        {text}
      </button>
    )
  }

  return (
    <div className="mk-time-input-period" role="radiogroup" aria-label={label} data-disabled={disabled || undefined}>
      {option(false, amLabel)}
      {option(true, pmLabel)}
    </div>
  )
}
