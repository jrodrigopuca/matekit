import { Badge, HomeIcon, NavigationBar, NavigationBarItem, NavigationBarItemIcon, NavigationBarItemLabel, StarIcon } from '@matekit/react'

// As a direct child of a navigation destination, the badge sits on the icon's corner. The
// small one is a dot; with a number it is the large one. `label` is what screen readers hear.
export default function Overview() {
  return (
    <NavigationBar aria-label="Main" style={{ inlineSize: 'min(100%, 360px)' }}>
      <NavigationBarItem href="#badge" current>
        <NavigationBarItemIcon><HomeIcon /></NavigationBarItemIcon>
        <NavigationBarItemLabel>Home</NavigationBarItemLabel>
        <Badge label="New activity" />
      </NavigationBarItem>
      <NavigationBarItem href="#badge">
        <NavigationBarItemIcon><StarIcon /></NavigationBarItemIcon>
        <NavigationBarItemLabel>Favorites</NavigationBarItemLabel>
        <Badge label="3 new">3</Badge>
      </NavigationBarItem>
    </NavigationBar>
  )
}
