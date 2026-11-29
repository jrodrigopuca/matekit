import { Checkbox, Stack } from '@matekit/react'

// `error` sets the error colors and aria-invalid; `disabled` is the native attribute.
export default function ErrorAndDisabled() {
  return (
    <Stack direction="row" gap={300} wrap>
      <Stack>
        <Checkbox error>Unchecked, error</Checkbox>
        <Checkbox error defaultChecked>Checked, error</Checkbox>
      </Stack>
      <Stack>
        <Checkbox disabled>Unchecked, disabled</Checkbox>
        <Checkbox disabled defaultChecked>Checked, disabled</Checkbox>
      </Stack>
    </Stack>
  )
}
