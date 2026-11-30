import { useState } from 'react'
import { AddIcon, Button, IconButton, Menu, MenuContent, MenuItem, MenuTrigger, MoreVertIcon, TextField, TextFieldInput, Toolbar } from '@matekit/react'

// A chat composer. The field keeps its own Tab stop and its arrow keys (the caret), and splits the
// toolbar in two runs: Tab goes Attach → field → Send, and the arrow keys move among the buttons of
// both runs, skipping the field. A field with no visible label needs `aria-label`.
export default function WithATextField() {
  const [text, setText] = useState('')
  return (
    <Toolbar label="Message composer" variant="docked">
      <IconButton label="Attach a file"><AddIcon /></IconButton>
      <TextField style={{ flex: 1, minWidth: 0 }}>
        <TextFieldInput aria-label="Message" placeholder="Message" value={text} onChange={(e) => setText(e.target.value)} />
      </TextField>
      <Button disabled={text.trim() === ''} onClick={() => setText('')}>Send</Button>
      <Menu>
        <MenuTrigger>
          <IconButton label="More send options"><MoreVertIcon /></IconButton>
        </MenuTrigger>
        <MenuContent>
          <MenuItem>Schedule send…</MenuItem>
          <MenuItem>Send without notification</MenuItem>
        </MenuContent>
      </Menu>
    </Toolbar>
  )
}
