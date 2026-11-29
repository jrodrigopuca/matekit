import { useState } from 'react'
import { Search, SearchBar, SearchBarLeading, SearchIcon, SearchSuggestion, SearchView, Stack } from '@matekit/react'

const FRUITS = ['Mandarin', 'Mango', 'Melon', 'Orange', 'Pear', 'Pomelo', 'Grape', 'Strawberry']

// The search does not filter: the app does, with the text from `value`/`onValueChange`.
// Docked below the bar from 600 px; full screen in a compact window.
export default function Overview() {
  const [q, setQ] = useState('')
  const [chosen, setChosen] = useState('')
  const results = q.trim() ? FRUITS.filter((f) => f.toLowerCase().includes(q.trim().toLowerCase())) : []
  return (
    <Stack gap={200} style={{ inlineSize: '100%' }}>
      <Search value={q} onValueChange={setQ} onSelect={setChosen} onSubmit={setChosen}>
        <SearchBar label="Search fruits" placeholder="Search fruits">
          <SearchBarLeading><SearchIcon /></SearchBarLeading>
        </SearchBar>
        <SearchView>
          {results.map((f) => (
            <SearchSuggestion key={f} value={f} />
          ))}
        </SearchView>
      </Search>
      <p>{chosen ? `Searched for "${chosen}"` : 'Type "m" and choose a suggestion.'}</p>
    </Stack>
  )
}
