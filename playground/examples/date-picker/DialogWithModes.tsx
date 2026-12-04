import { useState } from 'react'
import {
  Button, DateInput, DatePicker, DatePickerDialog, DatePickerHeader, DatePickerHeadline,
  DialogActions, DialogContent, DialogHeadline, EditIcon, IconButton, TodayIcon,
} from '@matekit/react'

// One draft for both modes; the icon button in the header switches them (edit ↔ today), as in the kit.
export default function DialogWithModes() {
  const [date, setDate] = useState('')
  const [draft, setDraft] = useState('')
  const [open, setOpen] = useState(false)
  const [typing, setTyping] = useState(false)
  return (
    <>
      <Button variant="tonal" onClick={() => { setDraft(date); setOpen(true) }}>{date || 'Choose a date'}</Button>
      <DatePickerDialog open={open} onClose={() => setOpen(false)}>
        <DatePickerHeader>
          <DialogHeadline>Select date</DialogHeadline>
          <DatePickerHeadline value={draft} placeholder={typing ? 'Enter date' : 'Selected date'} />
          <IconButton width={typing ? 'wide' : 'default'} label={typing ? 'Switch to calendar' : 'Switch to text input'} onClick={() => setTyping(!typing)}>
            {typing ? <TodayIcon /> : <EditIcon />}
          </IconButton>
        </DatePickerHeader>
        <DialogContent>
          {typing ? <DateInput value={draft} onValueChange={setDraft} /> : <DatePicker value={draft} onValueChange={setDraft} />}
        </DialogContent>
        <DialogActions>
          <Button variant="text" onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="text" onClick={() => { setDate(draft); setOpen(false) }}>OK</Button>
        </DialogActions>
      </DatePickerDialog>
    </>
  )
}
