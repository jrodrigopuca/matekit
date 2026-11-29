import { Shape } from '@matekit/react'

// Shape clips its content to one of the 35 Expressive shapes. The image inside carries the
// alt text; here a gradient from the color tokens stands in for a photo.
export default function Overview() {
  return (
    <Shape
      shape="cookie-9-sided"
      role="img"
      aria-label="Ana's profile picture"
      style={{
        width: 96,
        height: 96,
        background: 'linear-gradient(135deg, var(--md-sys-color-primary), var(--md-sys-color-tertiary))',
      }}
    />
  )
}
