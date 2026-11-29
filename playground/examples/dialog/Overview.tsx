import { useState } from 'react'
import { Button, Dialog, DialogActions, DialogContent, DialogHeadline, DialogSupporting } from '@matekit/react'

// The app opens the dialog with `open`; the dialog asks to close with `onClose(reason)`.
export default function Overview() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="tonal" onClick={() => setOpen(true)}>
        Discard draft
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogHeadline>Discard draft?</DialogHeadline>
        <DialogContent>
          <DialogSupporting>The message will be deleted from this device.</DialogSupporting>
        </DialogContent>
        <DialogActions>
          <Button variant="text" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button variant="text" onClick={() => setOpen(false)}>
            Discard
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
