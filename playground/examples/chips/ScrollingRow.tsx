import { ChipGroup, FilterChip } from '@matekit/react'

const CATEGORIES = ['Pizza', 'Pasta', 'Salads', 'Burgers', 'Sushi', 'Desserts', 'Ice cream', 'Drinks', 'Coffee', 'Grill']

// `layout="scroll"`: one row that scrolls; the focused chip is scrolled into view.
export default function ScrollingRow() {
  return (
    <ChipGroup aria-label="Categories" layout="scroll" selectionMode="single" defaultValue="Pizza" style={{ inlineSize: '100%' }}>
      {CATEGORIES.map((c) => (
        <FilterChip key={c} value={c}>
          {c}
        </FilterChip>
      ))}
    </ChipGroup>
  )
}
