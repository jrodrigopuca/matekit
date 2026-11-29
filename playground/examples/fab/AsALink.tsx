import { AddIcon, ExtendedFab, Fab, Stack } from '@matekit/react'

// A FAB often opens a screen: with `href` it renders an <a>; with a router, use `render`
// (`render={<Link href="/new" />}`).
export default function AsALink() {
  return (
    <Stack direction="row" gap={300} wrap align="center">
      <Fab label="New message" href="#fab">
        <AddIcon />
      </Fab>
      <ExtendedFab href="#fab" lowered>
        <AddIcon />
        New message
      </ExtendedFab>
    </Stack>
  )
}
