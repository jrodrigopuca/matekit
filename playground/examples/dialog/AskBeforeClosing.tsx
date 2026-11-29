import { useState } from 'react'
import { Button, Dialog, DialogActions, DialogContent, DialogHeadline, DialogSupporting, TextField, TextFieldInput, TextFieldLabel } from '@matekit/react'

// `onClose` is a request: keep `open` to refuse it. A stray scrim click must not lose the text.
export default function AskBeforeClosing() {
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState('')
  const [warning, setWarning] = useState(false)
  return (
    <>
      <Button variant="tonal" onClick={() => setOpen(true)}>Write a note</Button>
      <Dialog
        open={open}
        onClose={(reason) => (reason === 'scrim' && note ? setWarning(true) : setOpen(false))}
      >
        <DialogHeadline>New note</DialogHeadline>
        <DialogContent>
          <TextField variant="outlined" style={{ width: '100%' }}>
            <TextFieldLabel>Note</TextFieldLabel>
            <TextFieldInput value={note} onChange={(e) => setNote(e.target.value)} />
          </TextField>
          {warning && <DialogSupporting>Save or cancel first: a click outside would lose the note.</DialogSupporting>}
        </DialogContent>
        <DialogActions>
          <Button variant="text" onClick={() => { setOpen(false); setNote(''); setWarning(false) }}>Cancel</Button>
          <Button variant="text" onClick={() => { setOpen(false); setWarning(false) }}>Save</Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
