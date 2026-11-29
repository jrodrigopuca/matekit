import { useId, useState } from 'react'
import { Badge, EditIcon, ExtendedFab, HomeIcon, IconButton, MenuIcon, MenuOpenIcon, NavigationRail, NavigationRailHeader, NavigationRailItem, NavigationRailItemIcon, NavigationRailItemLabel, SearchIcon, StarIcon } from '@matekit/react'

const DESTINATIONS = [
  { label: 'Home', Icon: HomeIcon },
  { label: 'Favorites', Icon: StarIcon, badge: <Badge label="3 new">3</Badge> },
  { label: 'Search', Icon: SearchIcon },
]

// The menu button toggles the rail: a fixed label, and aria-expanded tells the state.
// The ExtendedFab gets the same `expanded`. The rail takes its container's height.
export default function Overview() {
  const id = useId()
  const [expanded, setExpanded] = useState(false)
  const [current, setCurrent] = useState('Home')
  return (
    <div style={{ display: 'flex', width: 'min(560px, 100%)', height: 420, overflow: 'hidden', border: '1px solid var(--md-sys-color-outline-variant)', borderRadius: 24, background: 'var(--md-sys-color-surface)' }}>
      <NavigationRail id={id} aria-label="Main" expanded={expanded}>
        <NavigationRailHeader>
          <IconButton label="Navigation" aria-expanded={expanded} aria-controls={id} size="md" shape="square" onClick={() => setExpanded(!expanded)}>
            {expanded ? <MenuOpenIcon /> : <MenuIcon />}
          </IconButton>
          <ExtendedFab expanded={expanded}><EditIcon />Write</ExtendedFab>
        </NavigationRailHeader>
        {DESTINATIONS.map(({ label, Icon, badge }) => (
          <NavigationRailItem key={label} current={label === current} onClick={() => setCurrent(label)}>
            <NavigationRailItemIcon><Icon filled={label === current} /></NavigationRailItemIcon>
            <NavigationRailItemLabel>{label}</NavigationRailItemLabel>
            {badge}
          </NavigationRailItem>
        ))}
      </NavigationRail>
      <p style={{ flex: 1, display: 'grid', placeItems: 'center', margin: 0, minWidth: 0 }}>{current}</p>
    </div>
  )
}
