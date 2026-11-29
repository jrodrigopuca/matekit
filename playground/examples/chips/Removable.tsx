import { useState } from 'react'
import { Button, ChipAvatar, ChipGroup, InputChip, Stack } from '@matekit/react'

const PEOPLE = ['Ana Gómez', 'Bea Ruiz', 'Carla Pérez', 'Dani Sosa']
const initials = (name: string) => name.split(' ').map((part) => part[0]).join('')

// You manage the list: `onRemove` asks to remove it (button, Delete or Backspace).
export default function Removable() {
  const [people, setPeople] = useState(PEOPLE)
  return (
    <Stack gap={200} align="start">
      <ChipGroup aria-label="Recipients">
        {people.map((p) => (
          <InputChip key={p} onRemove={() => setPeople((list) => list.filter((x) => x !== p))}>
            <ChipAvatar>{initials(p)}</ChipAvatar>
            {p}
          </InputChip>
        ))}
      </ChipGroup>
      <Button variant="text" onClick={() => setPeople(PEOPLE)}>
        Restore
      </Button>
    </Stack>
  )
}
