import { useState } from 'react'
import { HomeIcon, IconButton, MenuIcon, ModalNavigationRail, ModalNavigationRailClose, NavigationRailHeader, NavigationRailItem, NavigationRailItemIcon, NavigationRailItemLabel, NavigationSuite, NavigationSuiteHeader, NavigationSuiteItem, NavigationSuiteItemIcon, NavigationSuiteItemLabel, StarIcon } from '@matekit/react'

const DESTINATIONS = [
  { label: 'Home', Icon: HomeIcon },
  { label: 'Favorites', Icon: StarIcon },
]

// There is no expanded suite: the menu button in the header (shown only as a rail) opens a
// ModalNavigationRail with the same destinations, written once as data.
export default function WithModalRail() {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState('Home')
  const icon = (Icon: typeof HomeIcon, label: string) => <Icon filled={label === current} />
  return (
    <div style={{ display: 'flex', height: 280, border: '1px solid var(--md-sys-color-outline-variant)', borderRadius: 16 }}>
      <NavigationSuite aria-label="Main" layout="rail">
        <NavigationSuiteHeader>
          <IconButton label="Open navigation" aria-haspopup="dialog" size="md" shape="square" onClick={() => setOpen(true)}>
            <MenuIcon />
          </IconButton>
        </NavigationSuiteHeader>
        {DESTINATIONS.map(({ label, Icon }) => (
          <NavigationSuiteItem key={label} current={label === current} onClick={() => setCurrent(label)}>
            <NavigationSuiteItemIcon>{icon(Icon, label)}</NavigationSuiteItemIcon>
            <NavigationSuiteItemLabel>{label}</NavigationSuiteItemLabel>
          </NavigationSuiteItem>
        ))}
      </NavigationSuite>
      <ModalNavigationRail open={open} onClose={() => setOpen(false)}>
        <NavigationRailHeader>
          <ModalNavigationRailClose />
        </NavigationRailHeader>
        {DESTINATIONS.map(({ label, Icon }) => (
          <NavigationRailItem key={label} current={label === current} onClick={() => setCurrent(label)}>
            <NavigationRailItemIcon>{icon(Icon, label)}</NavigationRailItemIcon>
            <NavigationRailItemLabel>{label}</NavigationRailItemLabel>
          </NavigationRailItem>
        ))}
      </ModalNavigationRail>
    </div>
  )
}
