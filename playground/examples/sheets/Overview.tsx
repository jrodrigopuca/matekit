import { useState } from 'react'
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetHandle,
  BottomSheetTitle,
  Button,
  DownloadIcon,
  EditIcon,
  List,
  ListItem,
  ListItemAction,
  ListItemHeadline,
  ListItemLeading,
  ShareIcon,
} from '@matekit/react'

const ACTIONS = [
  { label: 'Share', Icon: ShareIcon },
  { label: 'Edit', Icon: EditIcon },
  { label: 'Download', Icon: DownloadIcon },
]

// Modal by default: the app opens it with `open`, the sheet asks to close with `onClose(reason)`.
export default function Overview() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="tonal" onClick={() => setOpen(true)}>
        Show actions
      </Button>
      <BottomSheet open={open} onClose={() => setOpen(false)}>
        <BottomSheetHandle />
        <BottomSheetTitle>Actions</BottomSheetTitle>
        <BottomSheetContent>
          <List>
            {ACTIONS.map(({ label, Icon }) => (
              <ListItem key={label}>
                <ListItemLeading><Icon /></ListItemLeading>
                <ListItemHeadline>
                  <ListItemAction onClick={() => setOpen(false)}>{label}</ListItemAction>
                </ListItemHeadline>
              </ListItem>
            ))}
          </List>
        </BottomSheetContent>
      </BottomSheet>
    </>
  )
}
