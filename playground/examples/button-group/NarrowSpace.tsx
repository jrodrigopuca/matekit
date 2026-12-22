import { ButtonGroup, ButtonGroupItem } from '@matekit/react'

// 288 px is what a 320 px window leaves with 16 px margins: "High" moves to a second row.
export default function NarrowSpace() {
  return (
    <div style={{ inlineSize: 288, maxInlineSize: '100%' }}>
      <ButtonGroup variant="connected" label="Contrast" selectionMode="single" required defaultValue="system">
        <ButtonGroupItem value="system">System</ButtonGroupItem>
        <ButtonGroupItem value="standard">Standard</ButtonGroupItem>
        <ButtonGroupItem value="medium">Medium</ButtonGroupItem>
        <ButtonGroupItem value="high">High</ButtonGroupItem>
      </ButtonGroup>
    </div>
  )
}
