import { IconButton, SettingsIcon, Stack } from '@matekit/react'

// From least to most emphasis: standard has no container.
export default function Variants() {
  return (
    <Stack direction="row" gap={150} wrap align="center">
      <IconButton label="Settings">
        <SettingsIcon />
      </IconButton>
      <IconButton variant="outlined" label="Settings">
        <SettingsIcon />
      </IconButton>
      <IconButton variant="tonal" label="Settings">
        <SettingsIcon />
      </IconButton>
      <IconButton variant="filled" label="Settings">
        <SettingsIcon />
      </IconButton>
    </Stack>
  )
}
