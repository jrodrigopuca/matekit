import { Card, CardContent, CardHeadline, Stack } from '@matekit/react'

// Three styles. Without CardPrimaryAction a card is a plain surface: it has no states.
export default function Variants() {
  return (
    <Stack direction="row" wrap gap={200} justify="center">
      {(['elevated', 'filled', 'outlined'] as const).map((variant) => (
        <Card key={variant} variant={variant} style={{ inlineSize: 'min(100%, 200px)' }}>
          <CardContent>
            <CardHeadline>{variant}</CardHeadline>
            <p>A surface that groups content about one subject.</p>
          </CardContent>
        </Card>
      ))}
    </Stack>
  )
}
