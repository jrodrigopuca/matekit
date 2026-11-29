import { HomeIcon, NavigationBar, NavigationBarItem, NavigationBarItemIcon, NavigationBarItemLabel, SearchIcon, StarIcon } from '@matekit/react'

// With `href` each destination is an <a> (these go to the other navigation pages);
// `current` adds aria-current="page".
// With a router, pass its link: `render={<Link href="/" />}` (the bar can stay a Server Component).
export default function Links() {
  return (
    <NavigationBar aria-label="Main" style={{ width: 'min(400px, 100%)' }}>
      <NavigationBarItem href="#navigation-bar" current>
        <NavigationBarItemIcon><HomeIcon filled /></NavigationBarItemIcon>
        <NavigationBarItemLabel>Bar</NavigationBarItemLabel>
      </NavigationBarItem>
      <NavigationBarItem href="#navigation-rail">
        <NavigationBarItemIcon><StarIcon /></NavigationBarItemIcon>
        <NavigationBarItemLabel>Rail</NavigationBarItemLabel>
      </NavigationBarItem>
      <NavigationBarItem href="#navigation-suite">
        <NavigationBarItemIcon><SearchIcon /></NavigationBarItemIcon>
        <NavigationBarItemLabel>Suite</NavigationBarItemLabel>
      </NavigationBarItem>
    </NavigationBar>
  )
}
