import { BottomSheet, BottomSheetContent, BottomSheetHandle, BottomSheetTitle, List, ListItem, ListItemHeadline, ListItemTrailing, Pane, PaneScaffold, TopAppBar, TopAppBarTitle } from '@matekit/react'

const STOPS = Array.from({ length: 12 }, (_, i) => ({ name: `Stop ${i + 1}`, distance: `${(i + 1) * 120} m` }))

// `BottomSheet modal={false}` as a child of the scaffold: it peeks over the panes with no scrim and
// the panes get that much padding at the bottom. The handle toggles peeking and expanded.
export default function StandardBottomSheet() {
  return (
    <PaneScaffold variant="supporting" style={{ blockSize: 400, inlineSize: '100%', border: '1px solid var(--md-sys-color-outline-variant)', borderRadius: 16 }}>
      <Pane name="main" render={<section aria-label="Map" />}>
        <TopAppBar><TopAppBarTitle level={2}>Nearby stops</TopAppBarTitle></TopAppBar>
        <p style={{ margin: 0, padding: 16 }}>The map stays usable behind the sheet.</p>
      </Pane>
      <BottomSheet modal={false}>
        <BottomSheetHandle />
        <BottomSheetTitle>Stops</BottomSheetTitle>
        <BottomSheetContent>
          <List>
            {STOPS.map((s) => (
              <ListItem key={s.name}>
                <ListItemHeadline>{s.name}</ListItemHeadline>
                <ListItemTrailing>{s.distance}</ListItemTrailing>
              </ListItem>
            ))}
          </List>
        </BottomSheetContent>
      </BottomSheet>
    </PaneScaffold>
  )
}
