import { ArrowBackIcon, IconButton, MoreVertIcon, Search, SearchBar, Stack, TopAppBar, TopAppBarActions, TopAppBarLeading } from '@matekit/react'

// As a direct child of a TopAppBar, the search takes the title's place.
export default function InTopAppBar() {
  return (
    <div style={{ inlineSize: 'min(100%, 600px)', blockSize: 280, overflow: 'auto' }}>
      <TopAppBar>
        <TopAppBarLeading>
          <IconButton label="Back"><ArrowBackIcon /></IconButton>
        </TopAppBarLeading>
        <Search>
          <SearchBar label="Search mail" placeholder="Search mail" />
        </Search>
        <TopAppBarActions>
          <IconButton label="More options"><MoreVertIcon /></IconButton>
        </TopAppBarActions>
      </TopAppBar>
      <Stack gap={200} style={{ padding: 16 }}>
        {Array.from({ length: 12 }, (_, i) => (
          <p key={i} style={{ margin: 0 }}>Message {i + 1}</p>
        ))}
      </Stack>
    </div>
  )
}
