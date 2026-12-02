import { Carousel, CarouselItem, CarouselItemText, CarouselNext, CarouselPrevious, Stack } from '@matekit/react'

const EVENTS = ['Opening night', 'Jazz on the roof', 'Night market', 'Open studios', 'Closing concert']
const COLORS = ['primary', 'secondary', 'tertiary']

// Center-aligned hero: the large item (252 by default) in the middle with a small one on each side.
// The arrow keys and the buttons bring each item to the middle; the first and the last are large at
// the ends of the row.
export default function CenterAlignedHero() {
  return (
    <div style={{ inlineSize: 'min(100%, 412px)' }}>
      <Carousel label="This week" layout="center-aligned-hero">
        <Stack direction="row" justify="end" gap={100} style={{ paddingInline: 'var(--md-sys-space-200)' }}>
          <CarouselPrevious />
          <CarouselNext />
        </Stack>
        {EVENTS.map((name, i) => (
          <CarouselItem key={name} aria-label={name}>
            <a href={`#event-${i}`} style={{ background: `var(--md-sys-color-${COLORS[i % 3]}-container)` }}>
              <CarouselItemText>{name}</CarouselItemText>
            </a>
          </CarouselItem>
        ))}
      </Carousel>
    </div>
  )
}
