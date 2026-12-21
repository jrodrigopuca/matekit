import { Stack, Text } from '@matekit/react'

// The same title in three containers: display-small from 840 px, headline-medium from 600 and
// title-large below, as the titles of the kit's top app bars. The width is the nearest
// container's (here each box; in a PaneScaffold, its pane), or the window's if there is none.
// The boxes keep their real width, so the group scrolls sideways when they do not fit.
const box = (width: number) => ({
  containerType: 'inline-size' as const,
  inlineSize: width,
  padding: 'var(--md-sys-space-150)',
  border: '1px dashed var(--md-sys-color-outline-variant)',
  borderRadius: 'var(--md-sys-shape-corner-medium)',
  boxSizing: 'content-box' as const,
})

export default function Adaptive() {
  return (
    <Stack gap={150} role="group" aria-label="Three container widths" tabIndex={0} style={{ inlineSize: '100%', overflowX: 'auto' }}>
      {[880, 640, 320].map((width) => (
        <div key={width} style={box(width)}>
          <Text variant="display-small" level={4} adaptive emphasized>
            Library
          </Text>
          <Text variant="label-medium">{width} px container</Text>
        </div>
      ))}
    </Stack>
  )
}
