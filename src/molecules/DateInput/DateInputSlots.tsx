// Partes universales del DateInput (ADR-0003, ADR-0056): sin estado, efectos, contexto ni eventos; no llevan
// 'use client'. DateInputTrailing es el icono final del TextField (la misma clase, así text-field.css le da el lugar
// de 48, el relleno de 4 del texto y el color de error), y el DateInput (cliente) la pone en el DOM justo después del
// input, escrita en el orden que sea (como SearchBarTrailing, M1).

import type { HTMLAttributes, Ref } from 'react'
import { cx } from '../../internal/interactive.tsx'

export interface DateInputTrailingProps extends HTMLAttributes<HTMLSpanElement> {
  /** Ref to the part's `<span>`. */
  ref?: Ref<HTMLSpanElement> | undefined
}

/**
 * Trailing icon or button of the date field, in the 48 × 48 area of a text field's trailing icon (the field stays 280
 * wide; the text area gets narrower). For the calendar below the field, use `DateInputCalendar` instead; this part is
 * for a button of your own, such as an `IconButton` that always opens a `DatePickerDialog`. In error (an invalid
 * date, the browser's message after a failed submission, or your own `error`), an icon or a standard `IconButton`
 * takes the error color. If the field is disabled, pass `disabled` to the `IconButton` too.
 *
 * ```tsx
 * <DateInput name="date" value={date} onValueChange={setDate} disabled={locked}>
 *   <DateInputLabel>Date</DateInputLabel>
 *   <DateInputTrailing>
 *     <IconButton label="Choose from calendar" aria-haspopup="dialog" disabled={locked} onClick={openPicker}>
 *       <TodayIcon />
 *     </IconButton>
 *   </DateInputTrailing>
 * </DateInput>
 * ```
 *
 * Write it as a direct child of `DateInput` (or inside a fragment), in any order: the field renders it right after
 * the input in the DOM, so Tab and screen readers reach the field first. Wrapped in a component of your own it is not
 * recognized and stays where it was written, still after the input.
 */
export function DateInputTrailing({ className, ...props }: DateInputTrailingProps) {
  return <span {...props} className={cx('mk-text-field-trailing mk-date-input-trailing', className)} />
}
