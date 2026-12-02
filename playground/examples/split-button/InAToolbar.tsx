import { AddIcon, IconButton, Menu, MenuContent, MenuItem, SplitButton, SplitButtonAction, SplitButtonTrigger, TextField, TextFieldInput, Toolbar } from '@matekit/react'

// Inside a Toolbar the split button joins the toolbar's roving focus: its two buttons share one Tab
// stop (the action), and the menu button is one → away. With a text field, Tab goes field → Send and
// the next Tab leaves the toolbar; → from Send reaches "More send options", and ↓ opens its menu.
export default function InAToolbar() {
  return (
    <Toolbar label="Message composer" variant="docked">
      <IconButton label="Attach a file"><AddIcon /></IconButton>
      <TextField>
        <TextFieldInput aria-label="Message" placeholder="Message" />
      </TextField>
      <SplitButton>
        <SplitButtonAction>Send</SplitButtonAction>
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
