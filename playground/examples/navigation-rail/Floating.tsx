import { BookmarkIcon, HomeIcon, NavigationRail, NavigationRailItem, NavigationRailItemIcon, NavigationRailItemLabel, StarIcon } from '@matekit/react'

// `floating` gives the expanded rail a surface-container background with radius 16.
// Collapsed, docked and floating look the same.
export default function Floating() {
  return (
    <div style={{ display: 'flex', width: 'min(480px, 100%)', height: 300, padding: 8, boxSizing: 'border-box', border: '1px solid var(--md-sys-color-outline-variant)', borderRadius: 24, background: 'var(--md-sys-color-surface)' }}>
      <NavigationRail aria-label="Main" expanded variant="floating">
        <NavigationRailItem current href="#navigation-rail">
          <NavigationRailItemIcon><HomeIcon filled /></NavigationRailItemIcon>
          <NavigationRailItemLabel>Home</NavigationRailItemLabel>
        </NavigationRailItem>
        <NavigationRailItem href="#navigation-rail">
          <NavigationRailItemIcon><StarIcon /></NavigationRailItemIcon>
          <NavigationRailItemLabel>Favorites</NavigationRailItemLabel>
        </NavigationRailItem>
        <NavigationRailItem href="#navigation-rail">
          <NavigationRailItemIcon><BookmarkIcon /></NavigationRailItemIcon>
          <NavigationRailItemLabel>Saved</NavigationRailItemLabel>
        </NavigationRailItem>
      </NavigationRail>
    </div>
  )
}
