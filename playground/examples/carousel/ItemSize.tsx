import { Carousel, CarouselItem } from '@matekit/react'

// itemSize is the width the large item aims for: the carousel picks the arrangement of large, medium
// and small items closest to it for the available width. Wider containers show more large items.
// Items without their own action make the row itself the Tab stop (the arrow keys scroll it).
export default function ItemSize() {
  return (
    <div style={{ inlineSize: 'min(100%, 640px)' }}>
      <Carousel label="Swatches" itemSize={240}>
        {Array.from({ length: 10 }, (_, i) => (
          <CarouselItem key={i}>
            <div style={{ blockSize: '100%', background: `var(--md-sys-color-${['primary', 'secondary', 'tertiary'][i % 3]}-container)` }} />
          </CarouselItem>
        ))}
      </Carousel>
    </div>
  )
}
