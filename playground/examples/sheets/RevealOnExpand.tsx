import { useState } from 'react'
import { BottomSheet, BottomSheetContent, BottomSheetHandle, BottomSheetTitle, Button, Stack } from '@matekit/react'

// `--mk-bottom-sheet-progress` goes from 0 (closed) to 1 (expanded) while dragging and animating,
// without re-rendering. The content inherits it: here a note fades in near the top.
export default function RevealOnExpand() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="tonal" onClick={() => setOpen(true)}>
        Open and drag up
      </Button>
      <BottomSheet open={open} onClose={() => setOpen(false)}>
        <BottomSheetHandle />
        <BottomSheetTitle>Trip details</BottomSheetTitle>
        <BottomSheetContent>
          <Stack gap={200} style={{ padding: 16, minBlockSize: '120vh' }}>
            <p style={{ margin: 0, opacity: 'clamp(0, (var(--mk-bottom-sheet-progress, 0) - 0.6) * 2.5, 1)' }}>
              Expanded: this note follows the drag.
            </p>
            <p style={{ margin: 0 }}>Departure 9:40 from platform 2.</p>
          </Stack>
        </BottomSheetContent>
      </BottomSheet>
    </>
  )
}
