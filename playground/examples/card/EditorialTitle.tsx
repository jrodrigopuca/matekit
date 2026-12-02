import type { CSSProperties } from 'react'
import { Card, CardContent, CardHeadline, CardMedia, CardPrimaryAction, CardSubhead } from '@matekit/react'

// Inside CardContent the headline is Body Large, as in the kit: in an editorial grid it weighs the same
// as the summary. Give it a title style yourself with the typescale tokens (a class in your stylesheet
// works the same: your unlayered CSS wins over matekit's layers).
const titleMedium: CSSProperties = {
  fontFamily: 'var(--md-sys-typescale-title-medium-font)',
  fontSize: 'var(--md-sys-typescale-title-medium-size)',
  lineHeight: 'var(--md-sys-typescale-title-medium-line-height)',
  fontWeight: 'var(--md-sys-typescale-title-medium-weight)',
  letterSpacing: 'var(--md-sys-typescale-title-medium-tracking)',
}

export default function EditorialTitle() {
  return (
    <Card variant="outlined" render={<article />} style={{ inlineSize: 'min(100%, 320px)' }}>
      <CardMedia>
        <div style={{ aspectRatio: '16 / 9', background: 'var(--md-sys-color-tertiary-container)' }} />
      </CardMedia>
      <CardContent style={{ '--mk-card-content-gap': '8px' } as CSSProperties}>
        <CardSubhead>Recipes · 4 min read</CardSubhead>
        <CardHeadline style={titleMedium}>
          <CardPrimaryAction href="#card">Brewing mate at 75 °C</CardPrimaryAction>
        </CardHeadline>
        <p>Why the water never boils, and what changes in the first gourd.</p>
      </CardContent>
    </Card>
  )
}
