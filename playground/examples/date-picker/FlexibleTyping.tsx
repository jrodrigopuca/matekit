import { useState } from 'react'
import { DateInput, DateInputSupporting, Stack } from '@matekit/react'

// Try 2.12.2026, 2-12-26, 02122026 or a pasted 2026-12-02: any separator works, and a two-digit year is read
// within 80 years back and 19 ahead. Leave the field to see the full date.
export default function FlexibleTyping() {
  const [us, setUs] = useState('')
  const [ar, setAr] = useState('')
  return (
    <Stack direction="row" gap={300} wrap align="start">
      <DateInput locale="en-US" value={us} onValueChange={setUs}>
        <DateInputSupporting>en-US: {us || 'none'}</DateInputSupporting>
      </DateInput>
      <DateInput locale="es-AR" label="Fecha" yearPlaceholder="aaaa" value={ar} onValueChange={setAr}>
        <DateInputSupporting>es-AR: {ar || 'none'}</DateInputSupporting>
      </DateInput>
    </Stack>
  )
}
