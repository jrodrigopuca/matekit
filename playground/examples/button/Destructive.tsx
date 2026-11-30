import { Button, Dialog, DialogActions, DialogHeadline, DialogSupporting, Stack } from '@matekit/react'
import { useState } from 'react'

// color="error" for an action that deletes or signs out. Material 3 has no destructive style:
// the same style takes the error color roles. Keep the confirmation in the dialog.
export default function Destructive() {
  const [open, setOpen] = useState(false)
  return (
    <Stack direction="row" gap={150} wrap align="center">
      <Button variant="outlined" color="error" onClick={() => setOpen(true)}>
        Sign out
      </Button>
      <Button variant="tonal" color="error">Delete draft</Button>
      <Button color="error">Delete account</Button>
      <Dialog open={open} onClose={() => setOpen(false)} alert>
        <DialogHeadline>Sign out?</DialogHeadline>
        <DialogSupporting>Drafts saved on this device are removed.</DialogSupporting>
        <DialogActions>
          <Button variant="text" onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="text" color="error" onClick={() => setOpen(false)}>Sign out</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}
