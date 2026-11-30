import { useState } from 'react'
import { AddIcon, Button, ChipGroup, IconButton, Stack, SuggestionChip, TextField, TextFieldInput, Toolbar, ToolbarDock } from '@matekit/react'

// ToolbarDock holds what goes right above a docked toolbar (suggested replies, "New messages") and
// sticks to the bottom with it. It has no background: the chips get the pane's color here, so the
// messages that scroll under them don't show through.
export default function WithContentAbove() {
  const [text, setText] = useState('')
  return (
    <div style={{ width: 'min(100%, 420px)', height: 300, overflow: 'auto' }}>
      <Stack gap={200} style={{ padding: 16 }}>
        {Array.from({ length: 12 }, (_, i) => (
          <p key={i} style={{ margin: 0 }}>Message {i + 1}</p>
        ))}
      </Stack>
      <ToolbarDock>
        <ChipGroup layout="scroll" aria-label="Suggested replies" style={{ padding: 8, background: 'var(--md-sys-color-surface)' }}>
          {['Sounds good', 'On my way', 'Thanks!'].map((reply) => (
            <SuggestionChip key={reply} onClick={() => setText(reply)}>{reply}</SuggestionChip>
          ))}
        </ChipGroup>
        <Toolbar label="Message composer" variant="docked">
          <IconButton label="Attach a file"><AddIcon /></IconButton>
          <TextField style={{ flex: 1, minWidth: 0 }}>
            <TextFieldInput aria-label="Message" placeholder="Message" value={text} onChange={(e) => setText(e.target.value)} />
          </TextField>
          <Button disabled={text.trim() === ''} onClick={() => setText('')}>Send</Button>
        </Toolbar>
      </ToolbarDock>
    </div>
  )
}
