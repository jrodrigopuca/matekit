import { BookmarkIcon, HomeIcon, NavigationSuite, NavigationSuiteItem, NavigationSuiteItemIcon, NavigationSuiteItemLabel, StarIcon, Stack } from '@matekit/react'

const DESTINATIONS = [
  { label: 'Inbox', Icon: HomeIcon },
  { label: 'Starred', Icon: StarIcon },
  { label: 'Saved', Icon: BookmarkIcon },
]

const frame = { display: 'flex', height: 240, border: '1px solid var(--md-sys-color-outline-variant)', borderRadius: 16, overflow: 'hidden' }

// `labels="hidden"` shows icons only (Reply does). Keep writing each label: it stays in the page,
// out of sight, as the destination's accessible name.
export default function IconsOnly() {
  const items = DESTINATIONS.map(({ label, Icon }, i) => (
    <NavigationSuiteItem key={label} current={i === 0}>
      <NavigationSuiteItemIcon><Icon filled={i === 0} /></NavigationSuiteItemIcon>
      <NavigationSuiteItemLabel>{label}</NavigationSuiteItemLabel>
    </NavigationSuiteItem>
  ))
  return (
    <Stack direction="row" gap={300} wrap style={{ inlineSize: '100%' }}>
      <div style={{ ...frame, flex: '1 1 16rem', alignItems: 'flex-end' }}>
        <NavigationSuite aria-label="Icons only (bar)" layout="bar" labels="hidden" style={{ flex: 1 }}>
          {items}
        </NavigationSuite>
      </div>
      <div style={frame}>
        <NavigationSuite aria-label="Icons only (rail)" layout="rail" labels="hidden">
          {items}
        </NavigationSuite>
      </div>
    </Stack>
  )
}
