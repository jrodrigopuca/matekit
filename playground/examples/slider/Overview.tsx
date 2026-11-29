import { Slider } from '@matekit/react'

// Room above for the value indicator, which shows while pressing, dragging and with keyboard focus.
export default function Overview() {
  return <Slider label="Volume" defaultValue={40} style={{ inlineSize: '100%', maxInlineSize: 320, paddingBlockStart: 48 }} />
}
