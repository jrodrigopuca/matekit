import { FavoriteIcon, HomeIcon, Shape, Stack, StarIcon } from '@matekit/react'

// The content is centered. Pair on-X over X so the icon keeps its contrast; in forced colors
// the background goes away and the icon stays.
const ITEMS = [
  { shape: 'sunny', role: 'primary-container', Icon: StarIcon },
  { shape: 'cookie-4-sided', role: 'secondary-container', Icon: FavoriteIcon },
  { shape: 'clover-4-leaf', role: 'tertiary-container', Icon: HomeIcon },
] as const

export default function IconBackground() {
  return (
    <Stack direction="row" gap={300}>
      {ITEMS.map(({ shape, role, Icon }) => (
        <Shape
          key={shape}
          shape={shape}
          style={{ width: 72, height: 72, background: `var(--md-sys-color-${role})`, color: `var(--md-sys-color-on-${role})` }}
        >
          <Icon size={32} />
        </Shape>
      ))}
    </Stack>
  )
}
