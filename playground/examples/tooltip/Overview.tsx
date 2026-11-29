import { BookmarkIcon, DeleteIcon, EditIcon, IconButton, ShareIcon, Stack, Tooltip } from '@matekit/react'

// Without `text`, the tooltip shows the button's label and stays hidden from screen readers,
// which already announce that name. Once one is visible, the next shows right away.
export default function Overview() {
  return (
    <Stack direction="row" gap={50}>
      <Tooltip>
        <IconButton label="Edit"><EditIcon /></IconButton>
      </Tooltip>
      <Tooltip>
        <IconButton label="Share"><ShareIcon /></IconButton>
      </Tooltip>
      <Tooltip>
        <IconButton label="Add to bookmarks"><BookmarkIcon /></IconButton>
      </Tooltip>
      <Tooltip>
        <IconButton label="Delete"><DeleteIcon /></IconButton>
      </Tooltip>
    </Stack>
  )
}
