import { useState } from 'react'
import { AddIcon, BookmarkIcon, EditIcon, FabMenu, FabMenuContent, FabMenuItem, FabMenuTrigger, ShareIcon, Stack } from '@matekit/react'

// `open` and `onOpenChange(open, reason)`, like Menu. A disabled item is announced and
// focusable with the arrows, but does not activate.
export default function Controlled() {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [chosen, setChosen] = useState('nothing')
  return (
    <Stack gap={300} align="end">
      <FabMenu
        open={open}
        onOpenChange={(next, why) => {
          setOpen(next)
          setReason(why)
        }}
      >
        <FabMenuTrigger label="Create">
          <AddIcon />
        </FabMenuTrigger>
        <FabMenuContent>
          <FabMenuItem onSelect={() => setChosen('Note')}><EditIcon />Note</FabMenuItem>
          <FabMenuItem disabled><ShareIcon />Share</FabMenuItem>
          <FabMenuItem onSelect={() => setChosen('Bookmark')}><BookmarkIcon />Bookmark</FabMenuItem>
        </FabMenuContent>
      </FabMenu>
      <p>
        {open ? 'Open' : 'Closed'}
        {reason && ` (${reason})`} · Chosen: {chosen}
      </p>
    </Stack>
  )
}
