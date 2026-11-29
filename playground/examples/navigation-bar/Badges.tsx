import { Badge, HomeIcon, BookmarkIcon, NavigationBar, NavigationBarItem, NavigationBarItemIcon, NavigationBarItemLabel, StarIcon } from '@matekit/react'

// A Badge is a direct child of the item. Its `label` follows the item's label in the accessible
// name ("Saved 3 new"); a small badge without text still needs one.
export default function Badges() {
  return (
    <NavigationBar aria-label="Main" style={{ width: 'min(400px, 100%)' }}>
      <NavigationBarItem current>
        <NavigationBarItemIcon><HomeIcon filled /></NavigationBarItemIcon>
        <NavigationBarItemLabel>Home</NavigationBarItemLabel>
      </NavigationBarItem>
      <NavigationBarItem>
        <NavigationBarItemIcon><StarIcon /></NavigationBarItemIcon>
        <NavigationBarItemLabel>Favorites</NavigationBarItemLabel>
        <Badge label="New" />
      </NavigationBarItem>
      <NavigationBarItem>
        <NavigationBarItemIcon><BookmarkIcon /></NavigationBarItemIcon>
        <NavigationBarItemLabel>Saved</NavigationBarItemLabel>
        <Badge label="3 new">3</Badge>
      </NavigationBarItem>
    </NavigationBar>
  )
}
