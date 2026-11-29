import { useEffect, useState } from 'react'
import { Search, SearchBar, SearchSuggestion, SearchView } from '@matekit/react'

const CITIES = ['Bariloche', 'Buenos Aires', 'Córdoba', 'Mendoza', 'Rosario', 'Salta', 'Ushuaia']

// A remote search: `loading` shows a progress bar and announces "Searching…".
// With text and no results, the view shows "No results".
export default function Loading() {
  const [q, setQ] = useState('')
  const [state, setState] = useState({ loading: false, results: [] as string[] })
  useEffect(() => {
    if (!q.trim()) {
      setState({ loading: false, results: [] })
      return
    }
    setState((s) => ({ ...s, loading: true }))
    const timer = setTimeout(() => {
      const results = CITIES.filter((c) => c.toLowerCase().startsWith(q.trim().toLowerCase()))
      setState({ loading: false, results })
    }, 600)
    return () => clearTimeout(timer)
  }, [q])
  return (
    <Search value={q} onValueChange={setQ} style={{ inlineSize: '100%' }}>
      <SearchBar label="Search cities" placeholder="Search cities" />
      <SearchView loading={state.loading}>
        {state.results.map((c) => (
          <SearchSuggestion key={c} value={c} />
        ))}
      </SearchView>
    </Search>
  )
}
