import { Button, EditIcon, ExtendedFab, Fab, HomeIcon, NavigationSuite, NavigationSuiteBarFab, NavigationSuiteHeader, NavigationSuiteItem, NavigationSuiteItemIcon, NavigationSuiteItemLabel, Pane, PaneScaffold, SnackbarHost, StarIcon, useSnackbar } from '@matekit/react'

// With the bar, the screen's FAB floats above it at the end (NavigationSuiteBarFab, Compose's
// primaryActionContent); as a rail, the header's Fab takes its place. A snackbar from SnackbarHost
// shows above the bar and its FAB, which does not move. Resize the window to switch.
function Save() {
  const snackbar = useSnackbar()
  return <Button variant="tonal" onClick={() => void snackbar.show('Draft saved')}>Save draft</Button>
}

// mainLandmark={false} only because this page already has its <main>; full screen, leave it out.
export default function BarFab() {
  return (
    <SnackbarHost>
      <PaneScaffold mainLandmark={false} style={{ height: 360, inlineSize: '100%', border: '1px solid var(--md-sys-color-outline-variant)', borderRadius: 24, overflow: 'hidden' }}>
        <NavigationSuite aria-label="Mail">
          <NavigationSuiteHeader>
            <Fab label="Compose" color="tertiary-container"><EditIcon /></Fab>
          </NavigationSuiteHeader>
          <NavigationSuiteBarFab>
            <ExtendedFab color="tertiary-container"><EditIcon />Compose</ExtendedFab>
          </NavigationSuiteBarFab>
          <NavigationSuiteItem current>
            <NavigationSuiteItemIcon><HomeIcon filled /></NavigationSuiteItemIcon>
            <NavigationSuiteItemLabel>Inbox</NavigationSuiteItemLabel>
          </NavigationSuiteItem>
          <NavigationSuiteItem>
            <NavigationSuiteItemIcon><StarIcon /></NavigationSuiteItemIcon>
            <NavigationSuiteItemLabel>Starred</NavigationSuiteItemLabel>
          </NavigationSuiteItem>
        </NavigationSuite>
        <Pane name="list">
          <div style={{ padding: 24 }}><Save /></div>
        </Pane>
      </PaneScaffold>
    </SnackbarHost>
  )
}
