import { useState, type AnchorHTMLAttributes, type Ref } from 'react'
import { FocusRing, Interactive, Ripple, StateLayer } from '@matekit/react'

// render takes your router's Link as an element (render={<Link href="…" />}), not as a
// component. It is cloned with the classes, attributes and content; its own props win. This
// stand-in Link navigates without reloading, like Next.js's or React Router's.
export default function WithRouter() {
  const [path, setPath] = useState('/')
  return (
    <span style={{ display: 'grid', justifyItems: 'center', gap: 8 }}>
      <Interactive
        render={<Link to="/topics/material" onNavigate={setPath} />}
        style={{ position: 'relative', padding: '8px 16px', borderRadius: 8, outline: 'none', color: 'var(--md-sys-color-primary)' }}
      >
        <StateLayer />
        <Ripple />
        <FocusRing />
        Material topics
      </Interactive>
      <code>{path}</code>
    </span>
  )
}

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  to: string
  onNavigate: (to: string) => void
  ref?: Ref<HTMLAnchorElement> | undefined
}

// A router's Link passes className, aria-*, ref and the children on to its <a>, as it must.
function Link({ to, onNavigate, ...rest }: LinkProps) {
  return <a {...rest} href={to} onClick={(e) => { e.preventDefault(); onNavigate(to) }} />
}
