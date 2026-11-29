import { DeleteIcon, EditIcon, IconButton, ShareIcon, Stack, Toolbar } from '@matekit/react'

// The toolbar goes last in the container that scrolls: `position: sticky` keeps it at the bottom.
export default function Overview() {
  return (
    <div style={{ width: 'min(100%, 360px)', height: 240, overflow: 'auto' }}>
      <Stack gap={200} style={{ padding: 16 }}>
        {Array.from({ length: 12 }, (_, i) => (
          <p key={i} style={{ margin: 0 }}>Paragraph {i + 1} of the note.</p>
        ))}
      </Stack>
      <Toolbar label="Note actions">
        <IconButton label="Edit"><EditIcon /></IconButton>
        <IconButton label="Share"><ShareIcon /></IconButton>
        <IconButton label="Delete"><DeleteIcon /></IconButton>
      </Toolbar>
    </div>
  )
}
