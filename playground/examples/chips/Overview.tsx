import { AddIcon, AssistChip, ChipAvatar, ChipGroup, FilterChip, InputChip, StarIcon, SuggestionChip } from '@matekit/react'

// One of each type in a group: a single Tab stop, arrows between chips.
export default function Overview() {
  return (
    <ChipGroup aria-label="Chip types" selectionMode="multiple" defaultValue={['favorites']}>
      <AssistChip>
        <AddIcon />
        Add to calendar
      </AssistChip>
      <SuggestionChip>Sounds good</SuggestionChip>
      <FilterChip value="favorites">
        <StarIcon />
        Favorites
      </FilterChip>
      <InputChip onRemove={() => {}}>
        <ChipAvatar>AG</ChipAvatar>
        Ana Gómez
      </InputChip>
    </ChipGroup>
  )
}
