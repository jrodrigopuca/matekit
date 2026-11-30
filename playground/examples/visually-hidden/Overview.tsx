import { Search, SearchBar, SearchView, Stack, TopAppBar, VisuallyHidden } from '@matekit/react'

// The search bar replaces the screen's title, but screen readers still need a heading to land on:
// an h1 that is not shown. It stays in the accessibility tree and adds no Tab stop.
export default function Overview() {
  return (
    <Stack gap={100} style={{ inlineSize: 'min(100%, 420px)' }}>
      <section aria-labelledby="vh-inbox-title" style={{ border: '1px solid var(--md-sys-color-outline-variant)', borderRadius: 16 }}>
        <TopAppBar>
          <VisuallyHidden render={<h1 id="vh-inbox-title" />}>Inbox</VisuallyHidden>
          <Search>
            <SearchBar label="Search emails" placeholder="Search emails" />
            <SearchView />
          </Search>
        </TopAppBar>
      </section>
    </Stack>
  )
}
