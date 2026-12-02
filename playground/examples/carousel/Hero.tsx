import { Carousel, CarouselItem, CarouselItemText, Shape, type ShapeName } from '@matekit/react'

const FILMS: { title: string; shape: ShapeName; color: string }[] = [
  { title: 'The long summer', shape: 'sunny', color: 'tertiary' },
  { title: 'Harbor lights', shape: 'clover-8-leaf', color: 'primary' },
  { title: 'Small hours', shape: 'gem', color: 'secondary' },
  { title: 'North by north', shape: 'soft-burst', color: 'tertiary' },
  { title: 'Paper moon', shape: 'cookie-12-sided', color: 'primary' },
]

// Hero: one large item (316 by default) and a small one after it, to feature content.
export default function Hero() {
  return (
    <div style={{ inlineSize: 'min(100%, 412px)' }}>
      <Carousel label="New releases" layout="hero">
        {FILMS.map((f) => (
          <CarouselItem key={f.title} aria-label={f.title}>
            <a href={`#${f.shape}`} style={{ display: 'grid', placeItems: 'center', background: `var(--md-sys-color-${f.color}-container)` }}>
              <Shape shape={f.shape} style={{ inlineSize: 128, blockSize: 128, background: `var(--md-sys-color-${f.color})` }} />
              <CarouselItemText>{f.title}</CarouselItemText>
            </a>
          </CarouselItem>
        ))}
      </Carousel>
    </div>
  )
}
