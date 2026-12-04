import { DatePicker, Stack } from '@matekit/react'

// The first day of the week and the names follow the locale (Intl); firstDayOfWeek overrides the first day.
export default function FirstDayAndLocale() {
  return (
    <Stack direction="row" gap={300} wrap align="start">
      <DatePicker aria-label="Fecha" locale="es-AR" defaultValue="2026-12-15" />
      <DatePicker aria-label="Date, week from Monday" locale="en-US" firstDayOfWeek="mon" defaultValue="2026-12-15" />
    </Stack>
  )
}
