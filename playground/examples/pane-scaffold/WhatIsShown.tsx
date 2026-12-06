import { useState } from 'react'
import { List, ListItem, ListItemAction, ListItemHeadline, Pane, PaneScaffold, Stack, Switch, TopAppBar, TopAppBarTitle, usePaneScaffold } from '@matekit/react'

const MESSAGES = ['Thursday meeting', 'Trip photos', 'November invoice']

// A row is `current` only while its detail is on screen. usePaneScaffold() reads that from the
// scaffold's CSS (no breakpoints in JavaScript); it is null on the server and during hydration.
function Row({ subject, open, onOpen }: { subject: string; open: boolean; onOpen: () => void }) {
  const scaffold = usePaneScaffold()
  const detailShown = scaffold?.isShown('detail') ?? false
  return (
    <ListItem>
      <ListItemHeadline>
        <ListItemAction current={detailShown && open} onClick={onOpen}>{subject}</ListItemAction>
      </ListItemHeadline>
    </ListItem>
  )
}

// One pane in the column's width, so no row is marked; a 900 px frame (scroll sideways) shows both.
// mainLandmark={false} only because this page already has its <main>; full screen, leave it out.
export default function WhatIsShown() {
  const [open, setOpen] = useState(MESSAGES[0]!)
  const [wide, setWide] = useState(false)
  return (
    <Stack gap={200} style={{ inlineSize: '100%' }}>
      <Switch checked={wide} onChange={(e) => setWide(e.target.checked)}>900 px frame</Switch>
      <div style={{ inlineSize: '100%', overflowX: 'auto' }}>
        <div style={{ inlineSize: wide ? 900 : '100%', overflow: 'hidden', border: '1px solid var(--md-sys-color-outline-variant)', borderRadius: 16 }}>
          <PaneScaffold mainLandmark={false} style={{ blockSize: 260 }}>
            <Pane name="list" render={<section aria-label="Messages" />}>
              <TopAppBar><TopAppBarTitle level={2}>Inbox</TopAppBarTitle></TopAppBar>
              <List aria-label="Messages">
                {MESSAGES.map((m) => <Row key={m} subject={m} open={m === open} onOpen={() => setOpen(m)} />)}
              </List>
            </Pane>
            <Pane name="detail" render={<section aria-label="Message" />}>
              <TopAppBar><TopAppBarTitle level={2}>{open}</TopAppBarTitle></TopAppBar>
            </Pane>
          </PaneScaffold>
        </div>
      </div>
    </Stack>
  )
}
