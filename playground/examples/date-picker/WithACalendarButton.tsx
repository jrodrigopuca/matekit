import { useState } from 'react'
import {
  Button, DateInput, DateInputLabel, DateInputSupporting, DateInputTrailing, DatePicker, DatePickerDialog,
  DatePickerHeader, DatePickerHeadline, DialogActions, DialogContent, DialogHeadline, EditIcon, IconButton, TodayIcon,
} from '@matekit/react'

// Type the date, or open the calendar from the icon button at the end of the field. The dialog edits a draft.
export default function WithACalendarButton() {
  const [date, setDate] = useState('')
  const [draft, setDraft] = useState('')
  const [open, setOpen] = useState(false)
  const [typing, setTyping] = useState(false)
  return (
    <>
      <DateInput name="date" value={date} onValueChange={setDate}>
        <DateInputLabel>Date</DateInputLabel>
        <DateInputTrailing>
          <IconButton label="Choose from calendar" aria-haspopup="dialog" onClick={() => { setDraft(date); setTyping(false); setOpen(true) }}>
            <TodayIcon />
          </IconButton>
        </DateInputTrailing>
        <DateInputSupporting>Value: {date || 'none'}</DateInputSupporting>
      </DateInput>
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
