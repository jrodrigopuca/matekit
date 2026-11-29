import { Card, CardHeader, CardHeadline, CardMedia, CardPrimaryAction, CardSubhead } from '@matekit/react'

// The image goes on the side: at the end, or at the start if CardMedia is the first child.
// Below 320 px of its own width, the card stacks.
export default function Horizontal() {
  return (
    <Card variant="filled" orientation="horizontal" style={{ inlineSize: 'min(100%, 360px)' }}>
      <CardHeader>
        <CardHeadline>
          <CardPrimaryAction href="#card">Weekly recipe</CardPrimaryAction>
        </CardHeadline>
        <CardSubhead>15 minutes</CardSubhead>
      </CardHeader>
      <CardMedia>
        <div style={{ background: 'linear-gradient(135deg, var(--md-sys-color-tertiary-container), var(--md-sys-color-primary))' }} />
      </CardMedia>
    </Card>
  )
}
