import { useState } from 'react'
import { Button, DialogActions, DialogContent, DialogHeadline, TimeInput, TimePickerDialog } from '@matekit/react'

// The dialog edits a draft; OK commits it, Cancel, Escape and the scrim drop it.
export default function InADialog() {
  const [time, setTime] = useState('09:00')
  const [draft, setDraft] = useState(time)
  const [open, setOpen] = useState(false)
  const show = () => {
    setDraft(time)
    setOpen(true)
  }
  return (
    <>
      <Button variant="tonal" onClick={show}>
        Starts at {time}
      </Button>
      <TimePickerDialog open={open} onClose={() => setOpen(false)}>
        <DialogHeadline>Enter time</DialogHeadline>
        <DialogContent>
          <TimeInput value={draft} onValueChange={setDraft} hourCycle={12} />
        </DialogContent>
        <DialogActions>
          <Button variant="text" onClick={() => setOpen(false)}>Cancel</Button>
          <Button
            variant="text"
            disabled={draft === ''}
            onClick={() => {
              setTime(draft)
              setOpen(false)
            }}
          >
            OK
          </Button>
        </DialogActions>
      </TimePickerDialog>
    </>
  )
}
