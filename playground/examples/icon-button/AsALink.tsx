import { HomeIcon, IconButton, SettingsIcon, Stack } from '@matekit/react'

// With `href` it renders an <a> that looks the same. Links take no `selected` or `disabled`.
// With a router, pass its link instead: render={<Link href="/settings" />}.
export default function AsALink() {
  return (
    <Stack direction="row" gap={150} align="center">
      <IconButton label="Home" href="#introduction">
        <HomeIcon />
      </IconButton>
      <IconButton variant="tonal" label="Settings" href="#icon-button">
        <SettingsIcon />
      </IconButton>
    </Stack>
  )
}
