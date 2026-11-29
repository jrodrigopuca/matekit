import { useState } from 'react'
import { BookmarkIcon, HomeIcon, IconButton, MenuIcon, ModalNavigationRail, ModalNavigationRailClose, NavigationRailHeader, NavigationRailItem, NavigationRailItemIcon, NavigationRailItemLabel, StarIcon } from '@matekit/react'

const DESTINATIONS = [
  { label: 'Home', Icon: HomeIcon },
  { label: 'Favorites', Icon: StarIcon },
  { label: 'Saved', Icon: BookmarkIcon },
]

// The expanded rail over the content, with a scrim. The app opens it; Escape, the scrim, the
// close button, a drag towards the edge or choosing a destination ask to close (`onClose(reason)`).
export default function Modal() {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState('Home')
  return (
    <>
      <IconButton label="Open navigation" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <MenuIcon />
      </IconButton>
      <ModalNavigationRail open={open} onClose={() => setOpen(false)}>
        <NavigationRailHeader>
          <ModalNavigationRailClose />
        </NavigationRailHeader>
        {DESTINATIONS.map(({ label, Icon }) => (
          <NavigationRailItem key={label} current={label === current} onClick={() => setCurrent(label)}>
            <NavigationRailItemIcon><Icon filled={label === current} /></NavigationRailItemIcon>
            <NavigationRailItemLabel>{label}</NavigationRailItemLabel>
          </NavigationRailItem>
        ))}
      </ModalNavigationRail>
    </>
  )
}
