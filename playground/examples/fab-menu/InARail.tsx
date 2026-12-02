import {
  AddIcon,
  EditIcon,
  FabMenu,
  FabMenuContent,
  FabMenuItem,
  FabMenuTrigger,
  GroupIcon,
  HomeIcon,
  NavigationRail,
  NavigationRailHeader,
  NavigationRailItem,
  NavigationRailItemIcon,
  NavigationRailItemLabel,
  ScheduleIcon,
} from '@matekit/react'

// In the header of a rail the FAB sits at the top: the column opens below it, aligned to its start
// edge, and the items appear from the FAB down. The same holds in NavigationSuiteHeader while the suite
// is a rail; with the bar, put the menu in NavigationSuiteBarFab, where it opens upwards.
export default function InARail() {
  return (
    <div style={{ blockSize: 360 }}>
      <NavigationRail aria-label="Main">
        <NavigationRailHeader>
          <FabMenu color="tertiary-container">
            <FabMenuTrigger label="Create"><AddIcon /></FabMenuTrigger>
            <FabMenuContent>
              <FabMenuItem><GroupIcon />New group</FabMenuItem>
              <FabMenuItem><ScheduleIcon />New event</FabMenuItem>
              <FabMenuItem><EditIcon />New post</FabMenuItem>
            </FabMenuContent>
          </FabMenu>
        </NavigationRailHeader>
        <NavigationRailItem href="#fab-menu/in-a-rail" current>
          <NavigationRailItemIcon><HomeIcon filled /></NavigationRailItemIcon>
          <NavigationRailItemLabel>Home</NavigationRailItemLabel>
        </NavigationRailItem>
      </NavigationRail>
    </div>
  )
}
