import { ArrowBackIcon, IconButton, LinearProgressIndicator, Stack, TopAppBar, TopAppBarLeading, TopAppBarTitle } from '@matekit/react'

// Something stuck right under the bar: a sibling after it that sticks at
// --mk-top-app-bar-collapsed-height, which the bar publishes on its parent (64px once a medium bar has
// collapsed; 0px for a bar that leaves). Here, a reading progress that follows the scroll with CSS.
export default function ContentUnderTheBar() {
  return (
    <div style={{ inlineSize: 'min(100%, 412px)', blockSize: 320, overflow: 'auto' }}>
      <TopAppBar size="md">
        <TopAppBarLeading>
          <IconButton label="Back"><ArrowBackIcon /></IconButton>
        </TopAppBarLeading>
        <TopAppBarTitle level={3}>Brewing mate</TopAppBarTitle>
      </TopAppBar>
      <div style={{ position: 'sticky', insetBlockStart: 'var(--mk-top-app-bar-collapsed-height, 0px)', zIndex: 1 }}>
        <LinearProgressIndicator timeline="scroll" />
      </div>
      <Stack gap={200} style={{ padding: 16 }}>
        {Array.from({ length: 16 }, (_, i) => (
          <p key={i} style={{ margin: 0 }}>Paragraph {i + 1} of the article.</p>
        ))}
      </Stack>
    </div>
  )
}
