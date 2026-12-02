import { LinearProgressIndicator, Stack } from '@matekit/react'

// `timeline="scroll"`: the indicator follows the scroll of its nearest scrolling ancestor with CSS
// only (no scroll listener, no re-render). It is decorative (aria-hidden), so it takes no label: the
// scrolling container already tells assistive technology where the reader is.
export default function FollowsScroll() {
  return (
    <div style={{ inlineSize: 'min(100%, 412px)', blockSize: 240, overflow: 'auto', border: '1px solid var(--md-sys-color-outline-variant)' }}>
      <div style={{ position: 'sticky', insetBlockStart: 0, zIndex: 1, background: 'var(--md-sys-color-surface)' }}>
        <LinearProgressIndicator timeline="scroll" />
      </div>
      <Stack gap={200} style={{ padding: 16 }}>
        {Array.from({ length: 14 }, (_, i) => (
          <p key={i} style={{ margin: 0 }}>Paragraph {i + 1}: scroll to move the indicator.</p>
        ))}
      </Stack>
    </div>
  )
}
