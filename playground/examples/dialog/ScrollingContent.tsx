import { useState } from 'react'
import { Button, Dialog, DialogActions, DialogContent, DialogHeadline, RadioButton, RadioGroup } from '@matekit/react'

const ringtones = ['Callisto', 'Ganymede', 'Luna', 'Oberon', 'Phobos', 'Pyxis', 'Sedna', 'Titania', 'Triton', 'Umbriel']

// Long content scrolls inside DialogContent. No DialogSupporting: the list is not read on open.
export default function ScrollingContent() {
  const [open, setOpen] = useState(false)
  const [tone, setTone] = useState('Luna')
  return (
    <>
      <Button variant="tonal" onClick={() => setOpen(true)}>Ringtone: {tone}</Button>
      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogHeadline>Phone ringtone</DialogHeadline>
        <DialogContent>
          <RadioGroup aria-label="Ringtone" value={tone} onValueChange={setTone}>
            {ringtones.map((t) => (
              <RadioButton key={t} value={t}>{t}</RadioButton>
            ))}
          </RadioGroup>
        </DialogContent>
        <DialogActions>
          <Button variant="text" onClick={() => setOpen(false)}>Done</Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
