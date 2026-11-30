import { AssistChip, ChipGroup, DownloadIcon } from '@matekit/react'

// Material chips are always interactive. An attachment chip opens or downloads the file: a link
// with `download`. A value with nothing to do (a read-only tag) is text, not a chip.
const files = [
  { name: 'Itinerary.pdf', size: '220 KB', url: '/files/itinerary.pdf' },
  { name: 'Tickets.pdf', size: '84 KB', url: '/files/tickets.pdf' },
]

export default function Attachments() {
  return (
    <ChipGroup aria-label="Attachments">
      {files.map((f) => (
        <AssistChip key={f.name} href={f.url} download aria-label={`Download ${f.name}, ${f.size}`}>
          <DownloadIcon />
          {f.name}
        </AssistChip>
      ))}
    </ChipGroup>
  )
}
