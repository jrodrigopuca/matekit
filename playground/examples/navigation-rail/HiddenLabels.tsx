import { Badge, BookmarkIcon, HomeIcon, NavigationRail, NavigationRailItem, NavigationRailItemIcon, NavigationRailItemLabel, StarIcon } from '@matekit/react'

// `collapsedLabels="hidden"` shows only the icon in a 56 × 56 indicator; the labels stay as
// the accessible names. `align="middle"` centers the destinations in the rail's height.
export default function HiddenLabels() {
  return (
    <div style={{ display: 'flex', height: 320, border: '1px solid var(--md-sys-color-outline-variant)', borderRadius: 24, background: 'var(--md-sys-color-surface)' }}>
      <NavigationRail aria-label="Main" collapsedLabels="hidden" align="middle">
        <NavigationRailItem current>
          <NavigationRailItemIcon><HomeIcon filled /></NavigationRailItemIcon>
          <NavigationRailItemLabel>Home</NavigationRailItemLabel>
        </NavigationRailItem>
        <NavigationRailItem>
          <NavigationRailItemIcon><StarIcon /></NavigationRailItemIcon>
          <NavigationRailItemLabel>Favorites</NavigationRailItemLabel>
          <Badge label="New" />
        </NavigationRailItem>
        <NavigationRailItem>
          <NavigationRailItemIcon><BookmarkIcon /></NavigationRailItemIcon>
          <NavigationRailItemLabel>Saved</NavigationRailItemLabel>
        </NavigationRailItem>
      </NavigationRail>
    </div>
  )
}
