import type { CSSProperties } from 'react'
import { FocusRing, Interactive, Ripple, StarIcon, StateLayer, type InteractiveProps } from '@matekit/react'

// With href, Interactive renders a real <a href>: it opens in a new tab, can be copied, and
// screen readers announce a link. The same atoms work on it.
function Topic({ children, ...props }: InteractiveProps) {
  return (
    <Interactive {...props} style={topicStyle}>
      <StateLayer />
      <Ripple />
      <FocusRing />
      <StarIcon />
      {children}
    </Interactive>
  )
}

const topicStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  blockSize: 36,
  paddingInline: '12px 16px',
  border: 0,
  outline: 'none',
  borderRadius: 'var(--md-sys-shape-corner-small)',
  background: 'var(--md-sys-color-tertiary-container)',
  color: 'var(--md-sys-color-on-tertiary-container)',
  font: 'inherit',
  textDecoration: 'none',
  cursor: 'pointer',
  '--mk-icon-size': '18px',
} as CSSProperties

export default function AsLink() {
  return <Topic href="https://m3.material.io/">Material 3</Topic>
}
