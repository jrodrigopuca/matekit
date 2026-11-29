import { useState } from 'react'
import { ChipGroup, FilterChip, Stack } from '@matekit/react'

// The group manages the selection of the FilterChips that have a `value`.
export default function Filters() {
  const [diet, setDiet] = useState<string[]>(['vegan'])
  return (
    <Stack gap={200} align="start">
      <ChipGroup aria-label="Diet" selectionMode="multiple" value={diet} onValueChange={setDiet}>
        <FilterChip value="vegan">Vegan</FilterChip>
        <FilterChip value="vegetarian">Vegetarian</FilterChip>
        <FilterChip value="gluten-free">Gluten-free</FilterChip>
        <FilterChip value="lactose-free">Lactose-free</FilterChip>
      </ChipGroup>
      <output>Diet: {diet.join(', ') || 'none'}</output>
    </Stack>
  )
}
