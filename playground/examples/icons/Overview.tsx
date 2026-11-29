import { AddIcon, Button, IconButton, SearchIcon, Stack } from '@matekit/react'

// Icons go in as children. Next to text, or in a control named by `label`, they are
// decorative and hidden from screen readers; the component sets their size.
export default function Overview() {
  return (
    <Stack direction="row" gap={200} align="center">
      <Button>
        <AddIcon />
        Create
      </Button>
      <IconButton label="Search">
        <SearchIcon />
      </IconButton>
    </Stack>
  )
}
