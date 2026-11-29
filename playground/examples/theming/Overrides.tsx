import type { CSSProperties } from 'react'
import { Button, Stack } from '@matekit/react'

// Tokens and --mk-* variables are plain custom properties: set them on any container (or in
// your stylesheet, outside @layer) and everything inside follows. Keep on-X paired with X.
export default function Overrides() {
  return (
    <Stack direction="row" gap={200} wrap>
      <Button>Default</Button>
      <div
        style={
          {
            '--md-sys-color-primary': 'light-dark(#006a60, #53dbc9)',
            '--md-sys-color-on-primary': 'light-dark(#ffffff, #003731)',
          } as CSSProperties
        }
      >
        <Button>Overridden</Button>
      </div>
    </Stack>
  )
}
