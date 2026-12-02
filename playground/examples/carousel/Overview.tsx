import { Carousel, CarouselItem, CarouselItemText, Shape, type ShapeName } from '@matekit/react'

const ALBUMS: { title: string; shape: ShapeName; color: string }[] = [
  { title: 'Morning walks', shape: 'cookie-9-sided', color: 'primary' },
  { title: 'Night trains', shape: 'sunny', color: 'secondary' },
  { title: 'Paper boats', shape: 'clover-4-leaf', color: 'tertiary' },
  { title: 'Slow rivers', shape: 'puffy', color: 'primary' },
  { title: 'City lights', shape: 'burst', color: 'secondary' },
  { title: 'Quiet rooms', shape: 'flower', color: 'tertiary' },
]

// Multi-browse: the large item shrinks into a medium and a small one as you scroll; the title shows
// only on the large item. Each item holds one link that covers it.
export default function Overview() {
  return (
    <div style={{ inlineSize: 'min(100%, 412px)' }}>
      <Carousel label="Albums">
        {ALBUMS.map((a) => (
          <CarouselItem key={a.title} aria-label={a.title}>
            <a href={`#${a.shape}`} style={{ display: 'grid', placeItems: 'center', background: `var(--md-sys-color-${a.color}-container)` }}>
              <Shape shape={a.shape} style={{ inlineSize: 120, blockSize: 120, background: `var(--md-sys-color-${a.color})` }} />
              <CarouselItemText>{a.title}</CarouselItemText>
            </a>
          </CarouselItem>
        ))}
      </Carousel>
    </div>
  )
}
