import { Carousel, CarouselItem, CarouselItemText, CarouselNext, CarouselPrevious, Stack } from '@matekit/react'

const ITEMS = ['واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة']

// In a right-to-left container the row starts on the right, the arrow keys follow the visual
// direction (← goes to the next item) and the buttons' arrows are mirrored.
export default function RightToLeft() {
  return (
    <div dir="rtl" lang="ar" style={{ inlineSize: 'min(100%, 412px)' }}>
      <Carousel label="أمثلة">
        <Stack direction="row" justify="end" gap={100} style={{ paddingInline: 'var(--md-sys-space-200)' }}>
          <CarouselPrevious label="السابق" />
          <CarouselNext label="التالي" />
        </Stack>
        {ITEMS.map((item, i) => (
          <CarouselItem key={item} aria-label={item}>
            <a href={`#rtl-${i}`} style={{ background: 'var(--md-sys-color-secondary-container)' }}>
              <CarouselItemText>{item}</CarouselItemText>
            </a>
          </CarouselItem>
        ))}
      </Carousel>
    </div>
  )
}
