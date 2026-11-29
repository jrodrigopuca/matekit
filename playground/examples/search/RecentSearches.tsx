import { useState } from 'react'
import { Button, ListItemHeadline, ListItemLeading, RefreshIcon, Search, SearchBar, SearchSuggestion, SearchView, Stack } from '@matekit/react'

// The search stores nothing: it notifies with onSubmit, onSelect and onRemove, and the app keeps
// the list (in memory here; localStorage in a real app). Delete on the active one removes it.
export default function RecentSearches() {
  const [q, setQ] = useState('')
  const [recent, setRecent] = useState(['yerba', 'thermos', 'gourd'])
  const add = (text: string) => setRecent((r) => [text, ...r.filter((x) => x !== text)].slice(0, 5))
  const remove = (text: string) => setRecent((r) => r.filter((x) => x !== text))
  return (
    <Stack gap={200} align="start" style={{ inlineSize: '100%' }}>
      <Search value={q} onValueChange={setQ} onSubmit={add} onSelect={add} style={{ inlineSize: '100%' }}>
        <SearchBar label="Search the shop" placeholder="Search the shop" />
        <SearchView>
          {recent
            .filter((r) => r.includes(q.trim().toLowerCase()))
            .map((r) => (
              <SearchSuggestion key={r} value={r} onRemove={remove}>
                <ListItemLeading><RefreshIcon /></ListItemLeading>
                <ListItemHeadline>{r}</ListItemHeadline>
              </SearchSuggestion>
            ))}
        </SearchView>
      </Search>
      <Button variant="text" size="sm" disabled={recent.length === 0} onClick={() => setRecent([])}>
        Clear history
      </Button>
    </Stack>
  )
}
