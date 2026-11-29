import { HomeIcon, NavigationSuite, NavigationSuiteItem, NavigationSuiteItemIcon, NavigationSuiteItemLabel, StarIcon, Stack } from '@matekit/react'

function Destinations() {
  return (
    <>
      <NavigationSuiteItem current>
        <NavigationSuiteItemIcon><HomeIcon filled /></NavigationSuiteItemIcon>
        <NavigationSuiteItemLabel>Home</NavigationSuiteItemLabel>
      </NavigationSuiteItem>
      <NavigationSuiteItem>
        <NavigationSuiteItemIcon><StarIcon /></NavigationSuiteItemIcon>
        <NavigationSuiteItemLabel>Favorites</NavigationSuiteItemLabel>
      </NavigationSuiteItem>
    </>
  )
}

const frame = { display: 'flex', height: 240, border: '1px solid var(--md-sys-color-outline-variant)', borderRadius: 16, overflow: 'hidden' }

// `layout="bar"` or `layout="rail"` fixes the presentation in any window. The rail takes its
// container's height; the bar sits at the bottom (vertical destinations under 600 px, horizontal above).
export default function ForcedLayout() {
  return (
    <Stack direction="row" gap={300} wrap style={{ inlineSize: '100%' }}>
      <div style={{ ...frame, flex: '1 1 16rem', alignItems: 'flex-end' }}>
        <NavigationSuite aria-label="Main (bar)" layout="bar" style={{ flex: 1 }}>
          <Destinations />
        </NavigationSuite>
      </div>
      <div style={frame}>
        <NavigationSuite aria-label="Main (rail)" layout="rail">
          <Destinations />
        </NavigationSuite>
      </div>
    </Stack>
  )
}
