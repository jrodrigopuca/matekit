import { useState } from 'react'
import {
  Button,
  DatePicker,
  DatePickerDialog,
  DatePickerHeader,
  DatePickerHeadline,
  DialogActions,
  DialogContent,
  DialogHeadline,
} from '@matekit/react'

// The dialog edits a draft; OK commits it, Cancel, Escape and the scrim drop it.
export default function InADialog() {
  const [date, setDate] = useState('2026-12-15')
  const [draft, setDraft] = useState(date)
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="tonal" onClick={() => { setDraft(date); setOpen(true) }}>
        Due {date || 'date'}
      </Button>
      <DatePickerDialog open={open} onClose={() => setOpen(false)}>
        <DatePickerHeader>
          <DialogHeadline>Select date</DialogHeadline>
          <DatePickerHeadline value={draft} />
        </DatePickerHeader>
        <DialogContent>
          <DatePicker value={draft} onValueChange={setDraft} />
        </DialogContent>
        <DialogActions>
          <Button variant="text" onClick={() => setDraft('')} style={{ marginInlineEnd: 'auto' }}>Clear</Button>
          <Button variant="text" onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="text" onClick={() => { setDate(draft); setOpen(false) }}>OK</Button>
        </DialogActions>
      </DatePickerDialog>
    </>
  )
}
