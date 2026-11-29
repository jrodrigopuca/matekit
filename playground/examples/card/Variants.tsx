import { Card, CardContent, CardHeadline, Stack } from '@matekit/react'

// Three styles. Without CardPrimaryAction a card is a plain surface: it has no states.
// A card sizes itself by its container (container queries), not by its content: give it a width.
export default function Variants() {
  return (
    <Stack direction="row" wrap gap={200} justify="center">
      {(['elevated', 'filled', 'outlined'] as const).map((variant) => (
        <Card key={variant} variant={variant} style={{ inlineSize: 200, maxInlineSize: '100%' }}>
          <CardContent>
            <CardHeadline>{variant}</CardHeadline>
            <p>A surface that groups content about one subject.</p>
          </CardContent>
        </Card>
      ))}
    </Stack>
  )
}
