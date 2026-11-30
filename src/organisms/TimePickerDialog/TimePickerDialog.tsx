// Organismo universal (ADR-0003, ADR-0042): sin estado, efectos, contexto ni eventos propios; el ciclo
// modal es el del Dialog (cliente), que se renderiza con la clase del time picker. Las partes son las
// del Dialog (DialogHeadline, DialogContent, DialogActions): el time picker de Compose
// (TimePickerDialog) es también un diálogo con título, contenido y acciones, y el aspecto distinto
// (título en Label Medium, ancho del contenido) se resuelve en time-picker-dialog.css. Cuando llegue la
// rueda (TimeScroll), va adentro del mismo diálogo, con el botón que cambia de modo en las acciones.

import { Dialog, type DialogProps } from '../Dialog/Dialog.tsx'

export interface TimePickerDialogProps extends Omit<DialogProps, 'view' | 'alert'> {}

/**
 * The time picker dialog of Material 3 (the kit's "Keyboard picker", Compose `TimePickerDialog`): a
 * `Dialog` as wide as its time input, with a small title. It takes the `Dialog` parts and props (`open`,
 * `onClose(reason)`); keep the chosen time in your own state and commit it on OK.
 *
 * ```tsx
 * <TimePickerDialog open={open} onClose={() => setOpen(false)}>
 *   <DialogHeadline>Enter time</DialogHeadline>
 *   <DialogContent>
 *     <TimeInput value={draft} onValueChange={setDraft} />
 *   </DialogContent>
 *   <DialogActions>
 *     <Button variant="text" onClick={() => setOpen(false)}>Cancel</Button>
 *     <Button variant="text" onClick={() => { setTime(draft); setOpen(false) }}>OK</Button>
 *   </DialogActions>
 * </TimePickerDialog>
 * ```
 *
 * The `DialogHeadline` takes the kit's header style (Label Medium, `on-surface-variant`) and names the
 * dialog. Focus starts on the hour field.
 */
export function TimePickerDialog({ className, ...props }: TimePickerDialogProps) {
  return <Dialog {...props} className={className ? `mk-time-picker-dialog ${className}` : 'mk-time-picker-dialog'} />
}
