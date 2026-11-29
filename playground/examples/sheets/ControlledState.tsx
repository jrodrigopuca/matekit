import { useState } from 'react'
import { BottomSheet, BottomSheetContent, BottomSheetHandle, BottomSheetTitle, Button, Stack, type BottomSheetState } from '@matekit/react'

// With `state`, the app is in charge: dragging, the handle and focus only ask with
// `onStateChange(state, reason)`; not updating `state` refuses the change.
export default function ControlledState() {
  const [open, setOpen] = useState(false)
  const [state, setState] = useState<BottomSheetState>('partial')
  return (
    <>
      <Button variant="tonal" onClick={() => setOpen(true)}>
        Open
      </Button>
      <BottomSheet open={open} onClose={() => setOpen(false)} state={state} onStateChange={(next) => setState(next)}>
        <BottomSheetHandle />
        <BottomSheetTitle>State: {state}</BottomSheetTitle>
        <BottomSheetContent>
          <Stack gap={200} style={{ padding: 16, minBlockSize: '120vh' }}>
            <Stack direction="row" gap={200}>
              <Button size="sm" variant="tonal" disabled={state === 'partial'} onClick={() => setState('partial')}>
                Partial
              </Button>
              <Button size="sm" variant="tonal" disabled={state === 'expanded'} onClick={() => setState('expanded')}>
                Expanded
              </Button>
            </Stack>
          </Stack>
        </BottomSheetContent>
      </BottomSheet>
    </>
  )
}
