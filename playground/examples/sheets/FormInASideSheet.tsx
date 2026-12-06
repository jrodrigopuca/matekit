import { useId, useState, type FormEvent } from 'react'
import {
  Button, Select, SelectContent, SelectLabel, SelectOption, SideSheet, SideSheetActions, SideSheetClose, SideSheetContent,
  SideSheetHeader, SideSheetTitle, Stack, TextField, TextFieldInput, TextFieldLabel, TextFieldSupporting, TextFieldTextarea,
} from '@matekit/react'

// SideSheetContent has no padding: 24 at the sides lines the fields up with the actions. The form is in
// the content and its submit button in SideSheetActions, so the button names the form with `form`.
export default function FormInASideSheet() {
  const formId = useId()
  const [open, setOpen] = useState(false)
  const [sent, setSent] = useState('')
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSent(`Invitation sent to ${String(new FormData(e.currentTarget).get('email'))}`)
    setOpen(false)
  }
  return (
    <Stack gap={200} align="start">
      <Button variant="tonal" onClick={() => setOpen(true)}>Invite people</Button>
      <output>{sent}</output>
      <SideSheet open={open} onClose={() => setOpen(false)}>
        <SideSheetHeader>
          <SideSheetTitle>Invite people</SideSheetTitle>
          <SideSheetClose />
        </SideSheetHeader>
        <SideSheetContent>
          <form id={formId} onSubmit={submit}>
            <Stack gap={200} style={{ paddingBlock: 'var(--md-sys-space-100) var(--md-sys-space-300)', paddingInline: 'var(--md-sys-space-300)' }}>
              <TextField variant="outlined" style={{ inlineSize: '100%' }}>
                <TextFieldLabel>Email</TextFieldLabel>
                <TextFieldInput type="email" name="email" autoComplete="email" required />
                <TextFieldSupporting>They get a link to join</TextFieldSupporting>
              </TextField>
              <Select variant="outlined" name="group" defaultValue="hiking" style={{ inlineSize: '100%' }}>
                <SelectLabel>Group</SelectLabel>
                <SelectContent>
                  <SelectOption value="hiking">Weekend hiking</SelectOption>
                  <SelectOption value="books">Book club</SelectOption>
                </SelectContent>
              </Select>
              <TextField variant="outlined" style={{ inlineSize: '100%' }}>
                <TextFieldLabel>Message</TextFieldLabel>
                <TextFieldTextarea name="message" rows={3} />
              </TextField>
            </Stack>
          </form>
        </SideSheetContent>
        <SideSheetActions>
          <Button size="sm" type="submit" form={formId}>Send invite</Button>
          <Button size="sm" variant="outlined" onClick={() => setOpen(false)}>Cancel</Button>
        </SideSheetActions>
      </SideSheet>
    </Stack>
  )
}
