import { useState } from 'react'
import {
  Button, DialogActions, DialogContent, DialogHeadline, IconButton, KeyboardIcon, SwipeVerticalIcon,
  TimeInput, TimePickerDialog, TimeScroll,
} from '@matekit/react'

// Both modes share one draft, so switching keeps the time (Compose's ScrollDisplayModeToggle).
export default function DialogWithModes() {
  const [time, setTime] = useState('09:00')
  const [draft, setDraft] = useState(time)
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<'scroll' | 'input'>('scroll')
  const Picker = mode === 'scroll' ? TimeScroll : TimeInput
  return (
    <>
      <Button variant="tonal" onClick={() => { setDraft(time); setOpen(true) }}>
        Starts at {time}
      </Button>
      <TimePickerDialog open={open} onClose={() => setOpen(false)}>
        <DialogHeadline>{mode === 'scroll' ? 'Select time' : 'Enter time'}</DialogHeadline>
        <DialogContent>
          <Picker value={draft} onValueChange={setDraft} hourCycle={12} />
        </DialogContent>
        <DialogActions>
          <IconButton
            label={mode === 'scroll' ? 'Switch to text input mode' : 'Switch to scroll mode'}
            onClick={() => setMode(mode === 'scroll' ? 'input' : 'scroll')}
            style={{ marginInlineEnd: 'auto' }}
          >
            {mode === 'scroll' ? <KeyboardIcon /> : <SwipeVerticalIcon />}
          </IconButton>
          <Button variant="text" onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="text" disabled={draft === ''} onClick={() => { setTime(draft); setOpen(false) }}>OK</Button>
        </DialogActions>
      </TimePickerDialog>
    </>
  )
}
