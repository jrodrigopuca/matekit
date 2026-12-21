import { Carousel, CarouselItem, CarouselItemText, CarouselNext, CarouselPrevious, Stack, Text } from '@matekit/react'

const STORIES = ['Design systems at scale', 'A week without meetings', 'Typography on the web', 'Shipping on Fridays', 'Writing good errors']

// Previous and next buttons, here in a heading row inside the carousel. They scroll one item and stay
// focusable with aria-disabled at the ends; the heading names the carousel.
export default function WithButtons() {
  return (
    <div style={{ inlineSize: 'min(100%, 412px)' }}>
      <Carousel aria-labelledby="featured-title">
        <Stack direction="row" align="center" gap={100} style={{ paddingInline: 'var(--md-sys-space-200)' }}>
          <Text id="featured-title" variant="title-large" level={4} style={{ flex: 1 }}>
            Featured
          </Text>
          <CarouselPrevious />
          <CarouselNext />
        </Stack>
        {STORIES.map((title) => (
          <CarouselItem key={title} aria-label={title}>
            <a href="#featured">
              <CarouselItemText>{title}</CarouselItemText>
            </a>
          </CarouselItem>
        ))}
      </Carousel>
    </div>
  )
}
