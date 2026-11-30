import { useState } from 'react'
import { IconButton, MenuIcon, MenuOpenIcon, NavigationRail, NavigationRailHeader, NavigationRailItem, NavigationRailItemIcon, NavigationRailItemLabel, NavigationRailSection, NavigationRailSectionLabel, HomeIcon, SearchIcon, StarIcon, BookmarkIcon } from '@matekit/react'

const SECTIONS = [
  { title: 'Library', items: [{ label: 'Home', Icon: HomeIcon }, { label: 'Search', Icon: SearchIcon }] },
  { title: 'Collections', items: [{ label: 'Favorites', Icon: StarIcon }, { label: 'Saved', Icon: BookmarkIcon }] },
]

// Each section is a group named by its title; the rail draws the divider between sections.
// Collapse the rail: the titles hide (they still name the groups) and the dividers stay.
export default function Sections() {
  const [expanded, setExpanded] = useState(true)
  const [current, setCurrent] = useState('Home')
  return (
    <div style={{ display: 'flex', width: 'min(480px, 100%)', height: 520, border: '1px solid var(--md-sys-color-outline-variant)', borderRadius: 24, background: 'var(--md-sys-color-surface)' }}>
      <NavigationRail id="sections-rail" aria-label="Main" expanded={expanded}>
        <NavigationRailHeader>
          <IconButton label="Navigation" aria-expanded={expanded} aria-controls="sections-rail" size="md" shape="square" onClick={() => setExpanded(!expanded)}>
            {expanded ? <MenuOpenIcon /> : <MenuIcon />}
          </IconButton>
        </NavigationRailHeader>
        {SECTIONS.map(({ title, items }) => (
          <NavigationRailSection key={title}>
            <NavigationRailSectionLabel>{title}</NavigationRailSectionLabel>
            {items.map(({ label, Icon }) => (
              <NavigationRailItem key={label} current={label === current} onClick={() => setCurrent(label)}>
                <NavigationRailItemIcon><Icon filled={label === current} /></NavigationRailItemIcon>
                <NavigationRailItemLabel>{label}</NavigationRailItemLabel>
              </NavigationRailItem>
            ))}
          </NavigationRailSection>
        ))}
      </NavigationRail>
    </div>
  )
}
