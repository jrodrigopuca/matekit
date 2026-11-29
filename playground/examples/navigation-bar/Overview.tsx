import { useState } from 'react'
import { BookmarkIcon, HomeIcon, NavigationBar, NavigationBarItem, NavigationBarItemIcon, NavigationBarItemLabel, SearchIcon, StarIcon } from '@matekit/react'

const DESTINATIONS = [
  { label: 'Home', Icon: HomeIcon },
  { label: 'Favorites', Icon: StarIcon },
  { label: 'Search', Icon: SearchIcon },
  { label: 'Saved', Icon: BookmarkIcon },
]

// The app says which destination is current; the bar does not read the URL.
// The frame stands in for a phone screen: the app places the bar at the bottom.
export default function Overview() {
  const [current, setCurrent] = useState('Home')
  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: 'min(400px, 100%)', height: 240, overflow: 'hidden', border: '1px solid var(--md-sys-color-outline-variant)', borderRadius: 24, background: 'var(--md-sys-color-surface)' }}>
      <p style={{ flex: 1, display: 'grid', placeItems: 'center', margin: 0 }}>{current}</p>
      <NavigationBar aria-label="Main">
        {DESTINATIONS.map(({ label, Icon }) => (
          <NavigationBarItem key={label} current={label === current} onClick={() => setCurrent(label)}>
            <NavigationBarItemIcon>
              <Icon filled={label === current} />
            </NavigationBarItemIcon>
            <NavigationBarItemLabel>{label}</NavigationBarItemLabel>
          </NavigationBarItem>
        ))}
      </NavigationBar>
    </div>
  )
}
