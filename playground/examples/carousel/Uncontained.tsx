import { Carousel, CarouselItem, CarouselItemText } from '@matekit/react'

const PLACES = ['Lisbon', 'Kyoto', 'Montevideo', 'Oaxaca', 'Tbilisi', 'Hobart']
const COLORS = ['primary', 'secondary', 'tertiary']

// Uncontained: items of one width (154 by default) that run past the end edge, without resizing or
// snapping. It needs no JavaScript to look right.
export default function Uncontained() {
  return (
    <div style={{ inlineSize: 'min(100%, 412px)' }}>
      <Carousel label="Places" layout="uncontained">
        {PLACES.map((place, i) => (
          <CarouselItem key={place} aria-label={place}>
            <a href={`#${place.toLowerCase()}`} style={{ background: `var(--md-sys-color-${COLORS[i % 3]}-container)` }}>
              <CarouselItemText>{place}</CarouselItemText>
            </a>
          </CarouselItem>
        ))}
      </Carousel>
    </div>
  )
}
