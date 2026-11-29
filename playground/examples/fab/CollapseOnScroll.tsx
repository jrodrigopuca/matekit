import { useState } from 'react'
import { EditIcon, ExtendedFab, Stack } from '@matekit/react'

// The FAB does not position itself: the app places it in the corner, 16 px from the edges.
// Scrolling the list collapses it with `expanded={false}`; its text stays the accessible name.
export default function CollapseOnScroll() {
  const [atTop, setAtTop] = useState(true)
  return (
    <div style={{ position: 'relative', width: 'min(100%, 320px)', height: 260 }}>
      <Stack
        gap={200}
        style={{ height: '100%', overflow: 'auto', padding: 16 }}
        onScroll={(e) => setAtTop(e.currentTarget.scrollTop < 8)}
      >
        {Array.from({ length: 14 }, (_, i) => (
          <p key={i} style={{ margin: 0 }}>Message {i + 1}</p>
        ))}
      </Stack>
      <ExtendedFab expanded={atTop} style={{ position: 'absolute', insetInlineEnd: 16, insetBlockEnd: 16 }}>
        <EditIcon />
        Write
      </ExtendedFab>
    </div>
  )
}
