import { VisuallyHidden } from '@matekit/react'

// A skip link is hidden until it gets focus (press Tab from the address bar): with
// `revealOnFocus` it shows while focus is inside, then hides again. Place it with your own class.
export default function SkipLink() {
  return (
    <div>
      <VisuallyHidden revealOnFocus>
        <a href="#visually-hidden/examples" style={{ display: 'inline-block', padding: 12, borderRadius: 8, background: 'var(--md-sys-color-inverse-surface)', color: 'var(--md-sys-color-inverse-on-surface)' }}>
          Skip to the examples
        </a>
      </VisuallyHidden>
      <p style={{ margin: 0, paddingBlockStart: 12, color: 'var(--md-sys-color-on-surface-variant)' }}>Focus this frame with Tab to see the link.</p>
    </div>
  )
}
