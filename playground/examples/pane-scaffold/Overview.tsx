import { useState } from 'react'
import { ArrowBackIcon, IconButton, List, ListItem, ListItemAction, ListItemHeadline, Pane, PaneScaffold, TopAppBar, TopAppBarLeading, TopAppBarTitle } from '@matekit/react'

const MESSAGES = ['Thursday meeting', 'Trip photos', 'November invoice', 'Team lunch']

// One pane below 840 px of scaffold width (as in this frame), two from 840. The back button is only
// needed with one pane: hide it with a container query on the scaffold.
export default function Overview() {
  const [pane, setPane] = useState<'list' | 'detail'>('list')
  const [open, setOpen] = useState(MESSAGES[0]!)
  return (
    <div style={{ inlineSize: '100%', overflow: 'hidden', border: '1px solid var(--md-sys-color-outline-variant)', borderRadius: 16 }}>
      <style>{'@container mk-pane-scaffold (width >= 52.5rem) { .inbox-back { display: none } }'}</style>
      <PaneScaffold pane={pane} style={{ blockSize: 400 }}>
        <Pane name="list" render={<section aria-label="Messages" />}>
          <TopAppBar><TopAppBarTitle level={2}>Inbox</TopAppBarTitle></TopAppBar>
          <List aria-label="Messages">
            {MESSAGES.map((m) => (
              <ListItem key={m}>
                <ListItemHeadline>
                  <ListItemAction current={m === open} onClick={() => { setOpen(m); setPane('detail') }}>{m}</ListItemAction>
                </ListItemHeadline>
              </ListItem>
            ))}
          </List>
        </Pane>
        <Pane name="detail" render={<section aria-label="Message" />}>
          <TopAppBar>
            <TopAppBarLeading className="inbox-back">
              <IconButton label="Back to the list" onClick={() => setPane('list')}><ArrowBackIcon /></IconButton>
            </TopAppBarLeading>
            <TopAppBarTitle level={2}>{open}</TopAppBarTitle>
          </TopAppBar>
          <p style={{ margin: 0, padding: 16 }}>The body of “{open}”.</p>
        </Pane>
      </PaneScaffold>
    </div>
  )
}
