import { List, ListItem, ListItemDetails, ListItemHeadline, ListItemSummary } from '@matekit/react'

const FAQ = [
  ['How long does shipping take?', 'Between 2 and 5 business days.'],
  ['Can I return it?', 'Yes, for free within 30 days.'],
  ['Which payment methods do you take?', 'Cards and bank transfers.'],
]

// Native <details> and <summary>: the same `name` on each keeps one open at a time.
export default function Accordion() {
  return (
    <List variant="segmented" aria-label="Frequently asked questions" style={{ inlineSize: 'min(100%, 360px)' }}>
      {FAQ.map(([question, answer], i) => (
        <ListItem key={question}>
          <ListItemDetails name="faq" open={i === 0 ? true : undefined}>
            <ListItemSummary>
              <ListItemHeadline>{question}</ListItemHeadline>
            </ListItemSummary>
            <p>{answer}</p>
          </ListItemDetails>
        </ListItem>
      ))}
    </List>
  )
}
