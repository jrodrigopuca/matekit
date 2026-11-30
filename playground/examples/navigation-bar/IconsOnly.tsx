import { BookmarkIcon, HomeIcon, NavigationBar, NavigationBarItem, NavigationBarItemIcon, NavigationBarItemLabel, StarIcon } from '@matekit/react'

// `labels="hidden"` shows icons only, with the indicator centered in the bar. Keep writing each
// label: it stays in the page, out of sight, as the destination's accessible name.
export default function IconsOnly() {
  return (
    <NavigationBar aria-label="Main" labels="hidden" style={{ width: 'min(400px, 100%)' }}>
      <NavigationBarItem current>
        <NavigationBarItemIcon><HomeIcon filled /></NavigationBarItemIcon>
        <NavigationBarItemLabel>Home</NavigationBarItemLabel>
      </NavigationBarItem>
      <NavigationBarItem>
        <NavigationBarItemIcon><StarIcon /></NavigationBarItemIcon>
        <NavigationBarItemLabel>Favorites</NavigationBarItemLabel>
      </NavigationBarItem>
      <NavigationBarItem>
        <NavigationBarItemIcon><BookmarkIcon /></NavigationBarItemIcon>
        <NavigationBarItemLabel>Saved</NavigationBarItemLabel>
      </NavigationBarItem>
    </NavigationBar>
  )
}
