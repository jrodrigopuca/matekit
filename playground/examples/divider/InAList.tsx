import { Divider, DividerSubhead } from '@matekit/react'

// Between rows of the same group the line is decorative; DividerSubhead starts a section
// with a real heading (its line is never announced).
export default function InAList() {
  const row = { margin: 0, padding: '12px 16px' }
  return (
    <div style={{ inlineSize: 'min(100%, 360px)', paddingBlock: 8, borderRadius: 16, background: 'var(--md-sys-color-surface)' }}>
      <p style={row}>Inbox</p>
      <Divider inset="start" decorative />
      <p style={row}>Sent</p>
      <DividerSubhead>
        <h3>Labels</h3>
      </DividerSubhead>
      <p style={row}>Work</p>
      <Divider inset="both" decorative />
      <p style={row}>Personal</p>
    </div>
  )
}
