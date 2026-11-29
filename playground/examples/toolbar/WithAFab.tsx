import { AddIcon, EditIcon, Fab, IconButton, ShareIcon, Stack, StarIcon, Toolbar, ToolbarLayout } from '@matekit/react'

// ToolbarLayout places a floating toolbar with its FAB. With `scrollBehavior="collapse"`,
// scrolling down 40 px collapses the toolbar into the FAB; scrolling up expands it again.
export default function WithAFab() {
  return (
    <div style={{ width: 'min(100%, 360px)', height: 260, overflow: 'auto' }}>
      <Stack gap={200} style={{ padding: 16 }}>
        {Array.from({ length: 16 }, (_, i) => (
          <p key={i} style={{ margin: 0 }}>Note {i + 1}</p>
        ))}
      </Stack>
      <ToolbarLayout>
        <Toolbar label="Note actions" scrollBehavior="collapse">
          <IconButton label="Edit"><EditIcon /></IconButton>
          <IconButton label="Star"><StarIcon /></IconButton>
          <IconButton label="Share"><ShareIcon /></IconButton>
        </Toolbar>
        <Fab label="New note" color="secondary-container">
          <AddIcon />
        </Fab>
      </ToolbarLayout>
    </div>
  )
}
