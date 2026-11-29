import { useState } from 'react'
import {
  ListItemHeadline, ListItemLeading, ListItemSupporting, Search, SearchBar, SearchBarLeading,
  SearchIcon, SearchSuggestion, SearchSuggestionGroup, SearchSuggestionGroupLabel, SearchView, StarIcon,
} from '@matekit/react'

const FRUITS = [
  { id: 'f1', name: 'Mandarin', kind: 'Citrus' },
  { id: 'f2', name: 'Mango', kind: 'Tropical' },
  { id: 'f3', name: 'Passion fruit', kind: 'Tropical' },
  { id: 'f4', name: 'Orange', kind: 'Citrus' },
]

// Suggestions take the ListItem parts. `value` is what onSelect receives;
// `textValue`, the text that goes into the bar. Groups are named by their label.
export default function RichSuggestions() {
  const [q, setQ] = useState('')
  const matches = (s: string) => s.toLowerCase().includes(q.trim().toLowerCase())
  return (
    <Search value={q} onValueChange={setQ} style={{ inlineSize: '100%' }}>
      <SearchBar label="Search the market" placeholder="Search the market">
        <SearchBarLeading><SearchIcon /></SearchBarLeading>
      </SearchBar>
      <SearchView>
        {matches('Mate') && (
          <SearchSuggestionGroup>
            <SearchSuggestionGroupLabel>Favorites</SearchSuggestionGroupLabel>
            <SearchSuggestion value="mate">
              <ListItemLeading><StarIcon /></ListItemLeading>
              <ListItemHeadline>Mate</ListItemHeadline>
            </SearchSuggestion>
          </SearchSuggestionGroup>
        )}
        <SearchSuggestionGroup>
          <SearchSuggestionGroupLabel>Fruits</SearchSuggestionGroupLabel>
          {FRUITS.filter((f) => matches(f.name)).map((f) => (
            <SearchSuggestion key={f.id} value={f.id} textValue={f.name}>
              <ListItemHeadline>{f.name}</ListItemHeadline>
              <ListItemSupporting>{f.kind}</ListItemSupporting>
            </SearchSuggestion>
          ))}
        </SearchSuggestionGroup>
      </SearchView>
    </Search>
  )
}
