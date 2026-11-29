import { Button, ButtonGroup, DeleteIcon, EditIcon, IconButton, ShareIcon, Stack } from '@matekit/react'

// Separate buttons that keep their shape; the pressed one widens and its neighbors give way.
export default function Standard() {
  return (
    <Stack gap={300} align="start">
      <ButtonGroup label="Text actions">
        <Button variant="tonal">Copy</Button>
        <Button variant="tonal">Paste</Button>
        <Button variant="tonal">Cut</Button>
      </ButtonGroup>
      <ButtonGroup label="Item actions">
        <IconButton variant="filled" label="Edit">
          <EditIcon />
        </IconButton>
        <IconButton variant="tonal" label="Share">
          <ShareIcon />
        </IconButton>
        <IconButton variant="outlined" label="Delete">
          <DeleteIcon />
        </IconButton>
      </ButtonGroup>
    </Stack>
  )
}
