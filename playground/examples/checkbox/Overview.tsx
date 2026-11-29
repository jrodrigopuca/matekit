import { Checkbox, Stack } from '@matekit/react'

// A native checkbox: the label toggles it too, and Space checks it from the keyboard.
export default function Overview() {
  return (
    <Stack>
      <Checkbox defaultChecked>Remember me</Checkbox>
      <Checkbox>Send me product updates</Checkbox>
    </Stack>
  )
}
