import { Stack, TextField, TextFieldLabel, TextFieldTextarea } from '@matekit/react'

// `maxRows` grows the text area with what people type, up to 5 lines, then it scrolls (CSS, no
// script). The second field has no visible label, like a chat composer: its name is `aria-label`
// and the placeholder shows from the start (a placeholder is a hint, never the name).
export default function GrowingAndUnlabelled() {
  return (
    <Stack gap={300} style={{ inlineSize: '100%', maxInlineSize: 360 }}>
      <TextField variant="outlined" style={{ inlineSize: '100%' }}>
        <TextFieldLabel>Reply</TextFieldLabel>
        <TextFieldTextarea rows={1} maxRows={5} />
      </TextField>
      <TextField style={{ inlineSize: '100%' }}>
        <TextFieldTextarea aria-label="Message Ali Connors" placeholder="Message" rows={1} maxRows={5} />
      </TextField>
    </Stack>
  )
}
