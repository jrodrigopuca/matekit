import { HomeIcon, NavigationSuite, NavigationSuiteItem, NavigationSuiteItemIcon, NavigationSuiteItemLabel, Pane, PaneScaffold, SettingsIcon, StarIcon, TopAppBar, TopAppBarTitle } from '@matekit/react'

// A NavigationSuite child places itself: the rail at the start, the bar at the bottom. Rail or bar is
// decided by the window, not by the scaffold: resize the browser window to see it change.
// mainLandmark={false} only because this page already has its <main>; full screen, leave it out.
export default function WithNavigation() {
  return (
    <PaneScaffold mainLandmark={false} style={{ blockSize: 360, inlineSize: '100%', border: '1px solid var(--md-sys-color-outline-variant)', borderRadius: 16 }}>
      <NavigationSuite aria-label="Main">
        <NavigationSuiteItem current>
          <NavigationSuiteItemIcon><HomeIcon filled /></NavigationSuiteItemIcon>
          <NavigationSuiteItemLabel>Inbox</NavigationSuiteItemLabel>
        </NavigationSuiteItem>
        <NavigationSuiteItem>
          <NavigationSuiteItemIcon><StarIcon /></NavigationSuiteItemIcon>
          <NavigationSuiteItemLabel>Starred</NavigationSuiteItemLabel>
        </NavigationSuiteItem>
        <NavigationSuiteItem>
          <NavigationSuiteItemIcon><SettingsIcon /></NavigationSuiteItemIcon>
          <NavigationSuiteItemLabel>Settings</NavigationSuiteItemLabel>
        </NavigationSuiteItem>
      </NavigationSuite>
      <Pane name="list">
        <TopAppBar><TopAppBarTitle level={2}>Inbox</TopAppBarTitle></TopAppBar>
      </Pane>
      <Pane name="detail">
        <TopAppBar><TopAppBarTitle level={2}>Message</TopAppBarTitle></TopAppBar>
      </Pane>
    </PaneScaffold>
  )
}
