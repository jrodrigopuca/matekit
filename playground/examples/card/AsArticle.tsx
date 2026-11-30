import { Button, Card, CardActions, CardContent, CardHeader, CardHeadline, CardSubhead, Stack } from '@matekit/react'

// `render` swaps the card's <div> for another element: each message of a thread is an <article>,
// named by its headline. The card stays a surface; the buttons inside work as usual.
const messages = [
  { id: 'm1', from: 'Ana', when: '9:12', body: 'Are we still on for Friday?' },
  { id: 'm2', from: 'Luis', when: '9:40', body: 'Yes! I booked a table for six.' },
]

export default function AsArticle() {
  return (
    <Stack gap={200} render={<section aria-label="Thread" />}>
      {messages.map((m) => (
        <Card key={m.id} variant="outlined" render={<article aria-labelledby={`${m.id}-from`} />}>
          <CardHeader>
            <CardHeadline id={`${m.id}-from`}>{m.from}</CardHeadline>
            <CardSubhead>{m.when}</CardSubhead>
          </CardHeader>
          <CardContent>
            <p>{m.body}</p>
            <CardActions>
              <Button variant="text" size="sm">Reply</Button>
            </CardActions>
          </CardContent>
        </Card>
      ))}
    </Stack>
  )
}
