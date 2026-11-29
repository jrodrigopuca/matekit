import { AddIcon, CheckIcon, EditIcon, FabMenu, FabMenuContent, FabMenuItem, FabMenuTrigger, ShareIcon } from '@matekit/react'

// The FAB morphs into a close button and the actions appear above it, aligned to its end edge.
export default function Overview() {
  return (
    <FabMenu>
      <FabMenuTrigger label="Create">
        <AddIcon />
      </FabMenuTrigger>
      <FabMenuContent>
        <FabMenuItem><EditIcon />Note</FabMenuItem>
        <FabMenuItem><CheckIcon />List</FabMenuItem>
        <FabMenuItem><ShareIcon />Invite</FabMenuItem>
      </FabMenuContent>
    </FabMenu>
  )
}
