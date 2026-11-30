import { useState, type FormEvent } from 'react'
import { Button, Dialog, DialogClose, DialogContent, DialogHeader, DialogHeadline, Stack, TextField, TextFieldInput, TextFieldLabel } from '@matekit/react'

// Full screen in a compact window (narrow or short), a basic dialog with the same header otherwise.
export default function FullScreen() {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setOpen(false)
  }
  return (
    <>
      <Button variant="tonal" onClick={() => setOpen(true)}>New event</Button>
      <Dialog view="auto" open={open} onClose={() => setOpen(false)}>
        <DialogHeader>
          <DialogClose />
          <DialogHeadline>New event</DialogHeadline>
          <Button variant="text" type="submit" form="new-event">Save</Button>
        </DialogHeader>
        <DialogContent>
          <form id="new-event" onSubmit={save}>
            <Stack gap={200}>
              <TextField variant="outlined" style={{ width: '100%' }}>
                <TextFieldLabel>Title</TextFieldLabel>
                <TextFieldInput value={title} onChange={(e) => setTitle(e.target.value)} required data-autofocus />
              </TextField>
              <TextField variant="outlined" style={{ width: '100%' }}>
                <TextFieldLabel>Location</TextFieldLabel>
                <TextFieldInput />
              </TextField>
            </Stack>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
