import { AssistChip, ChipGroup, ShareIcon, SuggestionChip } from '@matekit/react'

// Assist and suggestion chips take `href` (or `render` for a router link) and become links.
export default function Links() {
  return (
    <ChipGroup aria-label="Shortcuts">
      <AssistChip variant="elevated" href="#chips">
        <ShareIcon />
        Share recipe
      </AssistChip>
      <SuggestionChip href="#chips">Empanadas near me</SuggestionChip>
    </ChipGroup>
  )
}
