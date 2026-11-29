import { useState } from 'react'
import { Button, Checkbox, SideSheet, SideSheetClose, SideSheetContent, SideSheetHeader, SideSheetTitle, Stack } from '@matekit/react'

// `modal={false}`: an <aside> in the page flow, at the end of a row, with a divider. `open={false}` hides it.
export default function StandardSideSheet() {
  const [open, setOpen] = useState(true)
  return (
    <Stack direction="row" style={{ inlineSize: '100%', blockSize: 320, overflow: 'hidden', border: '1px solid var(--md-sys-color-outline-variant)', borderRadius: 12 }}>
      <Stack gap={200} align="start" style={{ flex: 1, minInlineSize: 0, padding: 16 }}>
        <p style={{ margin: 0 }}>Main content.</p>
        <Button variant="outlined" onClick={() => setOpen((o) => !o)}>
          {open ? 'Hide' : 'Show'} details
        </Button>
      </Stack>
      <SideSheet modal={false} open={open} onClose={() => setOpen(false)} style={{ maxInlineSize: '60%' }}>
        <SideSheetHeader>
          <SideSheetTitle>Details</SideSheetTitle>
          <SideSheetClose />
        </SideSheetHeader>
        <SideSheetContent>
          <Stack gap={150} style={{ padding: 16 }}>
            <Checkbox defaultChecked>Open now</Checkbox>
            <Checkbox>Parking</Checkbox>
          </Stack>
        </SideSheetContent>
      </SideSheet>
    </Stack>
  )
}
