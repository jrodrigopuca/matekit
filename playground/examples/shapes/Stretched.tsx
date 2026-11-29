import { Shape } from '@matekit/react'

// The shape stretches to the element's size, as in Compose: on a square it looks as in the
// kit, on a wide element it widens. The pointer area is still the whole rectangle.
export default function Stretched() {
  return (
    <Shape
      shape="arch"
      role="img"
      aria-label="Landscape photo"
      style={{
        width: 'min(240px, 100%)',
        height: 160,
        background: 'linear-gradient(160deg, var(--md-sys-color-tertiary-container), var(--md-sys-color-primary))',
      }}
    />
  )
}
