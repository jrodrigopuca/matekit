// Organismo universal (ADR-0003, ADR-0052): sin estado, efectos, contexto ni eventos propios; el ciclo modal
// es el del Dialog (cliente), que se renderiza con la clase del date picker, como TimePickerDialog. Las
// partes son las del Dialog (DialogHeadline, DialogContent, DialogActions) más DatePickerHeader, el encabezado
// de 120 del kit que ubica por grilla el título ("Select date"), la fecha (DatePickerHeadline, cliente, en su
// propio módulo) y el botón de modo que compone la app. El aspecto vive en date-picker-dialog.css.

import type { HTMLAttributes, Ref } from 'react'
import { cx } from '../../internal/interactive.tsx'
import { Dialog, type DialogProps } from '../Dialog/Dialog.tsx'

export interface DatePickerDialogProps extends Omit<DialogProps, 'view' | 'alert'> {}

/**
 * The modal date picker of Material 3 (the kit's "Modal date picker", Compose `DatePickerDialog`): a
 * `Dialog` 360 wide with the date picker header and no padding around its content. It takes the `Dialog`
 * parts and props (`open`, `onClose(reason)`) and `DatePickerHeader`; keep the chosen date in your own state
 * and commit it on OK.
 *
 * ```tsx
 * <DatePickerDialog open={open} onClose={() => setOpen(false)}>
 *   <DatePickerHeader>
 *     <DialogHeadline>Select date</DialogHeadline>
 *     <DatePickerHeadline value={draft} />
 *   </DatePickerHeader>
 *   <DialogContent>
 *     <DatePicker value={draft} onValueChange={setDraft} />
 *   </DialogContent>
 *   <DialogActions>
 *     <Button variant="text" onClick={() => setOpen(false)}>Cancel</Button>
 *     <Button variant="text" onClick={() => { setDate(draft); setOpen(false) }}>OK</Button>
 *   </DialogActions>
 * </DatePickerDialog>
 * ```
 *
 * The `DialogHeadline` names the dialog. Focus starts on the chosen day (or today) of the `DatePicker`.
 * At 320 px the calendar cells shrink to fit.
 */
export function DatePickerDialog({ className, ...props }: DatePickerDialogProps) {
  return <Dialog {...props} className={cx('mk-date-picker-dialog', className)} />
}

export interface DatePickerHeaderProps extends HTMLAttributes<HTMLDivElement> {
  /** Ref to the header `<div>`. */
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * The date picker header (120 tall, with a divider below): it places a `DialogHeadline` (the title, Label
 * Large) on top, a `DatePickerHeadline` (the date, Headline Large) below it, and anything else (the
 * `IconButton` that switches to text input, with the `edit` icon) at the end of the date row.
 */
export function DatePickerHeader({ className, ...props }: DatePickerHeaderProps) {
  return <div {...props} className={cx('mk-date-picker-header-block', className)} />
}
