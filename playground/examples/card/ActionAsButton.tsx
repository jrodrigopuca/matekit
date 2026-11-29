import { useState } from 'react'
import { Card, CardContent, CardHeadline, CardPrimaryAction, Stack } from '@matekit/react'

// Without href, the primary action is a <button>. Disabled, the card stops reacting to the
// pointer; cards have no disabled look of their own.
export default function ActionAsButton() {
  const [opened, setOpened] = useState(0)
  return (
    <Stack gap={200} style={{ inlineSize: 'min(100%, 360px)' }}>
      <Card variant="outlined">
        <CardContent>
          <CardHeadline>
            <CardPrimaryAction onClick={() => setOpened((n) => n + 1)}>Open the budget</CardPrimaryAction>
          </CardHeadline>
          <p>Opened {opened} times.</p>
        </CardContent>
      </Card>
      <Card variant="outlined">
        <CardContent>
          <CardHeadline>
            <CardPrimaryAction disabled>Archived budget</CardPrimaryAction>
          </CardHeadline>
          <p>Not available.</p>
        </CardContent>
      </Card>
    </Stack>
  )
}
