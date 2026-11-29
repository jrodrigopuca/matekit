import { Button, Card, CardActions, CardContent, CardHeadline, CardPrimaryAction } from '@matekit/react'

const NOTES = ['Reading list', 'A much longer title that wraps over several lines without overflowing', 'Budget 2027']

// CSS grid is enough: cards in a row get the same height and their actions stay at the bottom.
// min(100%, 280px) keeps a single column from overflowing a narrow screen.
export default function Grid() {
  return (
    <div style={{ display: 'grid', gap: 16, inlineSize: '100%', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))' }}>
      {NOTES.map((title, i) => (
        <Card key={title} variant="filled">
          <CardContent>
            <CardHeadline>
              <CardPrimaryAction href="#card">{title}</CardPrimaryAction>
            </CardHeadline>
            <p>{i === 1 ? 'Short text.' : 'Some supporting text, a little longer so the cards in a row have content of different heights.'}</p>
            <CardActions>
              <Button size="sm">Open</Button>
            </CardActions>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
