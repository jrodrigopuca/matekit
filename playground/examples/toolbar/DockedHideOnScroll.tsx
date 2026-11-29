import { HomeIcon, IconButton, SearchIcon, SettingsIcon, Stack, StarIcon, Toolbar } from '@matekit/react'

// `docked` spans the width at the bottom (it replaces the bottom app bar). With
// `scrollBehavior="exit-always"` it leaves when scrolling down and comes back when scrolling up.
export default function DockedHideOnScroll() {
  return (
    <div style={{ width: 'min(100%, 360px)', height: 260, overflow: 'auto' }}>
      <Stack gap={200} style={{ padding: 16 }}>
        {Array.from({ length: 16 }, (_, i) => (
          <p key={i} style={{ margin: 0 }}>Item {i + 1}</p>
        ))}
      </Stack>
      <Toolbar label="Main" variant="docked" scrollBehavior="exit-always">
        <IconButton label="Home"><HomeIcon /></IconButton>
        <IconButton label="Search"><SearchIcon /></IconButton>
        <IconButton label="Favorites"><StarIcon /></IconButton>
        <IconButton label="Settings"><SettingsIcon /></IconButton>
      </Toolbar>
    </div>
  )
}
