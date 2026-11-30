import { useState } from 'react'
import { Button, DialogActions, DialogContent, DialogHeadline, List, ListItem, ListItemAction, ListItemHeadline, ListItemSupporting, Stack, TextField, TextFieldInput, TextFieldLabel, TimeInput, TimePickerDialog } from '@matekit/react'

// TimeInput has a single, large size (the kit's and Compose's). In a settings row, show the time
// and open the dialog, as Android does; in a dense form, a native time input in a TextField.
export default function CompactRows() {
  const [time, setTime] = useState('22:00')
  const [draft, setDraft] = useState(time)
  const [open, setOpen] = useState(false)
  return (
    <Stack gap={300} align="start">
      <List style={{ inlineSize: '100%', maxInlineSize: 360 }}>
        <ListItem>
          <ListItemHeadline>
            <ListItemAction onClick={() => { setDraft(time); setOpen(true) }}>Quiet hours start</ListItemAction>
          </ListItemHeadline>
          <ListItemSupporting>{time}</ListItemSupporting>
        </ListItem>
      </List>
      <TextField variant="outlined">
        <TextFieldLabel>Quiet hours end</TextFieldLabel>
        <TextFieldInput type="time" defaultValue="07:00" />
      </TextField>
      <TimePickerDialog open={open} onClose={() => setOpen(false)}>
        <DialogHeadline>Quiet hours start</DialogHeadline>
        <DialogContent>
          <TimeInput value={draft} onValueChange={setDraft} />
        </DialogContent>
        <DialogActions>
          <Button variant="text" onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="text" disabled={draft === ''} onClick={() => { setTime(draft); setOpen(false) }}>OK</Button>
        </DialogActions>
      </TimePickerDialog>
    </Stack>
  )
}
