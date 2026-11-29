import { useState } from 'react'
import {
  ButtonGroup,
  ButtonGroupItem,
  defaultStrings,
  InputChip,
  Search,
  SearchBar,
  SearchSuggestion,
  SearchView,
  Stack,
} from '@matekit/react'
import { es } from './es.ts'

const fruits = ['Mandarin', 'Mango', 'Melon', 'Orange', 'Pear']

// The strings come from one MatekitStrings object: defaultStrings (English) or es.
export default function LocalizedSearch() {
  const [lang, setLang] = useState('en')
  const [q, setQ] = useState('')
  const t = lang === 'es' ? es : defaultStrings
  const { clearLabel, ...viewStrings } = t.search
  const results = q ? fruits.filter((f) => f.toLowerCase().includes(q.toLowerCase())) : []
  return (
    <Stack gap={300} align="start">
      <ButtonGroup variant="connected" label="Language" selectionMode="single" required value={lang} onValueChange={(v) => v && setLang(v)}>
        <ButtonGroupItem value="en" size="xs" variant="tonal">English</ButtonGroupItem>
        <ButtonGroupItem value="es" size="xs" variant="tonal">Español</ButtonGroupItem>
      </ButtonGroup>
      <Search value={q} onValueChange={setQ}>
        <SearchBar label="Fruit" placeholder="Type “ma”, or “xyz”" clearLabel={clearLabel} />
        <SearchView {...viewStrings}>
          {results.map((f) => (
            <SearchSuggestion key={f} value={f} />
          ))}
        </SearchView>
      </Search>
      <InputChip removeLabel={t.inputChip.removeLabel} onRemove={() => {}}>
        Mate
      </InputChip>
    </Stack>
  )
}
