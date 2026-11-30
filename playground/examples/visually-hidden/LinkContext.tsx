import { List, ListItem, ListItemAction, ListItemHeadline, VisuallyHidden } from '@matekit/react'

// "Download" three times is ambiguous when a screen reader lists the links: the hidden part
// completes each name ("Download the 2026 report"), the screen stays short.
export default function LinkContext() {
  return (
    <List aria-label="Reports" style={{ inlineSize: 'min(100%, 360px)' }}>
      {['2024', '2025', '2026'].map((year) => (
        <ListItem key={year}>
          <ListItemHeadline>
            <ListItemAction href={`#visually-hidden/report-${year}`}>
              Download<VisuallyHidden> the {year} report</VisuallyHidden>
            </ListItemAction>
          </ListItemHeadline>
        </ListItem>
      ))}
    </List>
  )
}
