import { useState } from 'react'
import { AddIcon, IconButton, Menu, MenuContent, MenuItem, SplitButton, SplitButtonAction, SplitButtonTrigger, TextField, TextFieldInput, Toolbar } from '@matekit/react'

// A chat composer. The field keeps its own Tab stop and its arrow keys (the caret), and splits the
// toolbar in two runs with one Tab stop each: Tab goes Attach → field → Send. The split button's two
// buttons share the run's stop, so "More send options" is reached with → from Send (and ↓ opens its
// menu). A field with no visible label needs `aria-label`.
export default function WithATextField() {
  const [text, setText] = useState('')
  return (
    <Toolbar label="Message composer" variant="docked">
      <IconButton label="Attach a file"><AddIcon /></IconButton>
      <TextField>
        <TextFieldInput aria-label="Message" placeholder="Message" value={text} onChange={(e) => setText(e.target.value)} />
      </TextField>
      <SplitButton disabled={text.trim() === ''}>
        <SplitButtonAction onClick={() => setText('')}>Send</SplitButtonAction>
        <Menu>
          <SplitButtonTrigger label="More send options" />
          <MenuContent>
            <MenuItem>Schedule send…</MenuItem>
            <MenuItem>Send without notification</MenuItem>
          </MenuContent>
        </Menu>
      </SplitButton>
    </Toolbar>
  )
}
