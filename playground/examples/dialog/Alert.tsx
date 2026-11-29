import { useState } from 'react'
import { Button, Dialog, DialogActions, DialogContent, DialogHeadline, DialogIcon, DialogSupporting, WarningIcon } from '@matekit/react'

// `alert` makes it role="alertdialog"; without the scrim click, only Escape or an action closes it.
export default function Alert() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return (
    <>
      <Button variant="outlined" onClick={() => setOpen(true)}>
        Reset settings
      </Button>
      <Dialog open={open} onClose={close} alert closeOnScrimClick={false}>
        <DialogIcon>
          <WarningIcon />
        </DialogIcon>
        <DialogHeadline>Reset settings?</DialogHeadline>
        <DialogContent>
          <DialogSupporting>Changes in every account will be lost. This cannot be undone.</DialogSupporting>
        </DialogContent>
        <DialogActions>
          <Button variant="text" onClick={close}>Cancel</Button>
          <Button variant="text" onClick={close}>Reset</Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
