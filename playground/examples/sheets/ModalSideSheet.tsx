import { useState } from 'react'
import {
  Button,
  Checkbox,
  SideSheet,
  SideSheetActions,
  SideSheetBack,
  SideSheetClose,
  SideSheetContent,
  SideSheetHeader,
  SideSheetTitle,
  Stack,
} from '@matekit/react'

const FILTERS = ['Open now', 'Parking', 'Pets allowed', 'Accessible']

// From the end edge, with a scrim. SideSheetBack is optional; what it does is up to its onClick.
export default function ModalSideSheet() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="tonal" onClick={() => setOpen(true)}>
        Filters
      </Button>
      <SideSheet open={open} onClose={() => setOpen(false)}>
        <SideSheetHeader>
          <SideSheetBack onClick={() => setOpen(false)} />
          <SideSheetTitle>Filters</SideSheetTitle>
          <SideSheetClose />
        </SideSheetHeader>
        <SideSheetContent>
          <Stack gap={150} style={{ padding: 16 }}>
            {FILTERS.map((f) => (
              <Checkbox key={f}>{f}</Checkbox>
            ))}
          </Stack>
        </SideSheetContent>
        <SideSheetActions>
          <Button size="sm" onClick={() => setOpen(false)}>Apply</Button>
          <Button size="sm" variant="outlined" onClick={() => setOpen(false)}>Cancel</Button>
        </SideSheetActions>
      </SideSheet>
    </>
  )
}
