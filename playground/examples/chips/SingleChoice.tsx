import { useState } from 'react'
import { ArrowDropDownIcon, ChipGroup, FilterChip, Stack } from '@matekit/react'

// `single`: choosing one deselects the previous one; tapping the chosen one deselects it.
export default function SingleChoice() {
  const [order, setOrder] = useState<string | null>('nearest')
  return (
    <Stack gap={200} align="start">
      <ChipGroup aria-label="Sort by" selectionMode="single" value={order} onValueChange={setOrder}>
        <FilterChip value="nearest">Nearest</FilterChip>
        <FilterChip value="price">
          Price
          <ArrowDropDownIcon />
        </FilterChip>
        <FilterChip value="rating">Rating</FilterChip>
      </ChipGroup>
      <output>Sort by: {order ?? 'none'}</output>
    </Stack>
  )
}
