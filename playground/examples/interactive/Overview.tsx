import { useState, type CSSProperties } from 'react'
import { FocusRing, Interactive, Ripple, StarIcon, StateLayer, type InteractiveProps } from '@matekit/react'

// A control of your own that behaves like matekit's: Interactive picks the element (here a
// <button type="button">) and the atoms add the state layer, ripple and focus ring. Your CSS
// only sets shape and color, plus outline: none (FocusRing draws the ring).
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

export default function Overview() {
  const [following, setFollowing] = useState(false)
  return <Topic onClick={() => setFollowing(!following)}>{following ? 'Following Material 3' : 'Material 3'}</Topic>
}
