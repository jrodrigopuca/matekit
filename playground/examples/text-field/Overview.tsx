import { useState } from 'react'
import { CancelIcon, IconButton, SearchIcon, TextField, TextFieldInput, TextFieldLabel, TextFieldLeading, TextFieldSupporting, TextFieldTrailing } from '@matekit/react'

// The label floats with focus or a value; the supporting text is the input's description.
export default function Overview() {
  const [query, setQuery] = useState('')
  return (
    <TextField variant="outlined">
      <TextFieldLeading>
        <SearchIcon />
      </TextFieldLeading>
      <TextFieldLabel>Search</TextFieldLabel>
      <TextFieldInput value={query} onChange={(e) => setQuery(e.target.value)} />
      <TextFieldTrailing>
        <IconButton label="Clear" disabled={query === ''} onClick={() => setQuery('')}>
          <CancelIcon />
        </IconButton>
      </TextFieldTrailing>
      <TextFieldSupporting>Search by name or email</TextFieldSupporting>
    </TextField>
  )
}
