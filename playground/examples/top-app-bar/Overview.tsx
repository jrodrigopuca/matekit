import { ArrowBackIcon, IconButton, SearchIcon, Stack, TopAppBar, TopAppBarActions, TopAppBarLeading, TopAppBarTitle } from '@matekit/react'

// The bar goes first in the element that scrolls (here the box; in an app, often the page).
// `level` is the heading level that fits your page: it defaults to 1.
export default function Overview() {
  return (
    <div style={{ inlineSize: 'min(100%, 412px)', blockSize: 280, overflow: 'auto' }}>
      <TopAppBar>
        <TopAppBarLeading>
          <IconButton label="Back"><ArrowBackIcon /></IconButton>
        </TopAppBarLeading>
        <TopAppBarTitle level={3}>Inbox</TopAppBarTitle>
        <TopAppBarActions>
          <IconButton label="Search"><SearchIcon /></IconButton>
        </TopAppBarActions>
      </TopAppBar>
      <Stack gap={200} style={{ padding: 16 }}>
        {Array.from({ length: 16 }, (_, i) => (
          <p key={i} style={{ margin: 0 }}>Message {i + 1}. Scroll: the bar turns surface-container.</p>
        ))}
      </Stack>
    </div>
  )
}
