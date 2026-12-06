import { AttachFileIcon, DownloadIcon, List, ListItem, ListItemAction, ListItemHeadline, ListItemLeading, ListItemSupporting, ListItemTrailing } from '@matekit/react'

const files = [
  { name: 'Itinerary.pdf', size: '220 KB', url: '/files/itinerary.pdf' },
  { name: 'Tickets.pdf', size: '84 KB', url: '/files/tickets.pdf' },
  { name: 'receipt-4821.pdf', size: '84 KB', url: null },
]

// Rows instead of chips. A file you can get is a link that covers the row (hover, press and focus
// show it) with a download icon at the end. One you can't is the same facts as text: no border,
// container, icon at the end or state, so nothing invites a tap.
export default function AttachmentRows() {
  return (
    <List aria-label="Attachments" style={{ inlineSize: 'min(100%, 400px)' }}>
      {files.map((f) => (
        <ListItem key={f.name}>
          <ListItemLeading><AttachFileIcon /></ListItemLeading>
          {f.url ? (
            <>
              <ListItemHeadline><ListItemAction href={f.url} download>{f.name}</ListItemAction></ListItemHeadline>
              <ListItemSupporting>{f.size}</ListItemSupporting>
              <ListItemTrailing><DownloadIcon /></ListItemTrailing>
            </>
          ) : (
            <>
              <ListItemHeadline>{f.name}</ListItemHeadline>
              <ListItemSupporting>{f.size} · The link has expired</ListItemSupporting>
            </>
          )}
        </ListItem>
      ))}
    </List>
  )
}
