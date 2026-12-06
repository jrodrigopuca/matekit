import { useState } from 'react'
import { ArrowBackIcon, IconButton, InfoIcon, List, ListItem, ListItemHeadline, Pane, PaneScaffold, TopAppBar, TopAppBarActions, TopAppBarLeading, TopAppBarTitle } from '@matekit/react'

// `variant="supporting"`: the main pane first and, from 840 px, the 360 px supporting one at the end.
// Here `pane` is state; in an app, give each pane its URL so the browser's back button returns too
// (see "Reaching the supporting pane on a phone" above).
// mainLandmark={false} only because this page already has its <main>; full screen, leave it out.
export default function Supporting() {
  const [pane, setPane] = useState<'main' | 'supporting'>('main')
  return (
    <div style={{ inlineSize: '100%', overflow: 'hidden', border: '1px solid var(--md-sys-color-outline-variant)', borderRadius: 16 }}>
      <PaneScaffold variant="supporting" pane={pane} mainLandmark={false} style={{ blockSize: 360 }}>
        <Pane name="main" render={<section aria-label="Article" />}>
          <TopAppBar>
            <TopAppBarTitle level={2}>Brewing mate</TopAppBarTitle>
            <TopAppBarActions>
              <IconButton label="Related" onClick={() => setPane('supporting')}><InfoIcon /></IconButton>
            </TopAppBarActions>
          </TopAppBar>
          <p style={{ margin: 0, padding: 16 }}>Heat the water to about 75 °C, never boiling.</p>
        </Pane>
        <Pane name="supporting" render={<aside aria-label="Related" />}>
          <TopAppBar>
            <TopAppBarLeading>
              <IconButton label="Back to the article" onClick={() => setPane('main')}><ArrowBackIcon /></IconButton>
            </TopAppBarLeading>
            <TopAppBarTitle level={2}>Related</TopAppBarTitle>
          </TopAppBar>
          <List>
            {['Yerba and water', 'Bombillas', 'Gourds'].map((t) => (
              <ListItem key={t}><ListItemHeadline>{t}</ListItemHeadline></ListItem>
            ))}
          </List>
        </Pane>
      </PaneScaffold>
    </div>
  )
}
