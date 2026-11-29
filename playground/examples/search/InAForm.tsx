import { useState } from 'react'
import { IconButton, Search, SearchBar, SearchBarLeading, SearchBarTrailing, SearchIcon, Stack, StarIcon } from '@matekit/react'

// Without a SearchView it is a plain search field. Inside a <form>, Enter submits it,
// and with `name` the text is sent like any other field.
export default function InAForm() {
  const [sent, setSent] = useState('')
  return (
    <Stack gap={200} style={{ inlineSize: '100%' }}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          setSent(String(new FormData(e.currentTarget).get('q')))
        }}
      >
        <Search>
          <SearchBar label="Search the site" name="q" placeholder="Search the site">
            <SearchBarLeading><SearchIcon /></SearchBarLeading>
            <SearchBarTrailing>
              <IconButton label="Favorites"><StarIcon /></IconButton>
            </SearchBarTrailing>
          </SearchBar>
        </Search>
      </form>
      <p>{sent ? `Sent: q=${sent}` : 'Not sent yet.'}</p>
    </Stack>
  )
}
