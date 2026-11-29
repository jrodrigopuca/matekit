import { EditIcon, IconButton, SearchIcon, ShareIcon, Stack, Toolbar } from '@matekit/react'

// Vertical exists only in the floating toolbar. It goes first in the scrolling container,
// centered in what is visible, on the `side` you choose (`end` by default).
export default function Vertical() {
  return (
    <div style={{ width: 'min(100%, 360px)', height: 260, overflow: 'auto' }}>
      <Toolbar label="Tools" orientation="vertical" side="start">
        <IconButton label="Search"><SearchIcon /></IconButton>
        <IconButton label="Edit"><EditIcon /></IconButton>
        <IconButton label="Share"><ShareIcon /></IconButton>
      </Toolbar>
      {/* The toolbar floats over the content: leave room for it. */}
      <Stack gap={200} style={{ padding: 16, paddingInlineStart: 88 }}>
        {Array.from({ length: 16 }, (_, i) => (
          <p key={i} style={{ margin: 0 }}>Line {i + 1} of the document.</p>
        ))}
      </Stack>
    </div>
  )
}
