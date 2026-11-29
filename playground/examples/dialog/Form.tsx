import { useState, type FormEvent } from 'react'
import { Button, Dialog, DialogActions, DialogContent, DialogHeadline, TextField, TextFieldInput, TextFieldLabel } from '@matekit/react'

// `data-autofocus` picks the first focused element; the submit button sits outside the form with `form`.
export default function Form() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('Groceries')
  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setOpen(false)
  }
  return (
    <>
      <Button variant="tonal" onClick={() => setOpen(true)}>Rename “{name}”</Button>
      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogHeadline>Rename list</DialogHeadline>
        <DialogContent>
          <form id="rename-list" onSubmit={save}>
            <TextField variant="outlined" style={{ width: '100%' }}>
              <TextFieldLabel>Name</TextFieldLabel>
              <TextFieldInput value={name} onChange={(e) => setName(e.target.value)} required data-autofocus />
            </TextField>
          </form>
        </DialogContent>
        <DialogActions>
          <Button variant="text" onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="text" type="submit" form="rename-list">Save</Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
