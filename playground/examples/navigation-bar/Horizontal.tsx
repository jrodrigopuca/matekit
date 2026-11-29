import { BookmarkIcon, HomeIcon, NavigationBar, NavigationBarItem, NavigationBarItemIcon, NavigationBarItemLabel, StarIcon } from '@matekit/react'

// `layout="horizontal"` puts the icon next to the label, for medium windows. Choosing the layout
// by window size is up to the app (or use NavigationSuite, which decides by itself).
export default function Horizontal() {
  return (
    <NavigationBar aria-label="Main" layout="horizontal" style={{ width: 'min(600px, 100%)' }}>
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
