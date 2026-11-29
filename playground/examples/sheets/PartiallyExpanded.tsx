import { useState } from 'react'
import { BottomSheet, BottomSheetContent, BottomSheetHandle, BottomSheetTitle, Button, List, ListItem, ListItemHeadline, Stack } from '@matekit/react'

const STOPS = Array.from({ length: 30 }, (_, i) => `Stop ${i + 1}`)

// Taller than half the window, it opens partially expanded; the handle or a drag up expands it.
// `skipPartiallyExpanded` opens it expanded and a drag down closes it.
export default function PartiallyExpanded() {
  const [open, setOpen] = useState<'partial' | 'skip' | null>(null)
  return (
    <Stack direction="row" gap={200} wrap>
      <Button variant="tonal" onClick={() => setOpen('partial')}>
        Long route
      </Button>
      <Button variant="outlined" onClick={() => setOpen('skip')}>
        Without partial state
      </Button>
      <BottomSheet open={open !== null} skipPartiallyExpanded={open === 'skip'} onClose={() => setOpen(null)}>
        <BottomSheetHandle />
        <BottomSheetTitle>Route</BottomSheetTitle>
        <BottomSheetContent>
          <List>
            {STOPS.map((stop) => (
              <ListItem key={stop}>
                <ListItemHeadline>{stop}</ListItemHeadline>
              </ListItem>
            ))}
          </List>
        </BottomSheetContent>
      </BottomSheet>
    </Stack>
  )
}
