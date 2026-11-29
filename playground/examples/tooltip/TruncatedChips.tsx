import { ChipGroup, FilterChip, Tooltip } from '@matekit/react'

// Chip labels are cut with an ellipsis; a tooltip without `text` shows the whole label, and
// screen readers already get the full name from the chip.
const OFFERS = ['Weekly deals on kitchen appliances', 'Free shipping nationwide', 'Interest-free installments']

export default function TruncatedChips() {
  return (
    <div style={{ inlineSize: 'min(100%, 260px)' }}>
      <ChipGroup aria-label="Offers">
        {OFFERS.map((label) => (
          <Tooltip key={label}>
            <FilterChip>{label}</FilterChip>
          </Tooltip>
        ))}
      </ChipGroup>
    </div>
  )
}
