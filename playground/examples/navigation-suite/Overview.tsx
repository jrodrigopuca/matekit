import { useState } from 'react'
import { BookmarkIcon, EditIcon, Fab, HomeIcon, NavigationSuite, NavigationSuiteHeader, NavigationSuiteItem, NavigationSuiteItemIcon, NavigationSuiteItemLabel, Pane, PaneScaffold, StarIcon } from '@matekit/react'

const DESTINATIONS = [
  { label: 'Home', Icon: HomeIcon },
  { label: 'Favorites', Icon: StarIcon },
  { label: 'Saved', Icon: BookmarkIcon },
]

// The WINDOW decides, not this frame: under 600 px wide (or under 480 px tall) a bar,
// otherwise a collapsed rail. Resize the window to see it change. PaneScaffold places the
// suite: the rail at the start, the bar at the bottom.
// mainLandmark={false} only because this page already has its <main>; full screen, leave it out.
export default function Overview() {
  const [current, setCurrent] = useState('Home')
  return (
    <PaneScaffold mainLandmark={false} style={{ height: 360, inlineSize: '100%', border: '1px solid var(--md-sys-color-outline-variant)', borderRadius: 24, overflow: 'hidden' }}>
      <NavigationSuite aria-label="Main">
        <NavigationSuiteHeader>
          <Fab label="Write"><EditIcon /></Fab>
        </NavigationSuiteHeader>
        {DESTINATIONS.map(({ label, Icon }) => (
          <NavigationSuiteItem key={label} current={label === current} onClick={() => setCurrent(label)}>
            <NavigationSuiteItemIcon><Icon filled={label === current} /></NavigationSuiteItemIcon>
            <NavigationSuiteItemLabel>{label}</NavigationSuiteItemLabel>
          </NavigationSuiteItem>
        ))}
      </NavigationSuite>
      <Pane name="list">
        <p style={{ margin: 0, padding: 24 }}>{current}</p>
      </Pane>
    </PaneScaffold>
  )
}
