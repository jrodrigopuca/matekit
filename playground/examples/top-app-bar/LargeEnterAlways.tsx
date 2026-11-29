import { IconButton, MenuIcon, Stack, TopAppBar, TopAppBarLeading, TopAppBarTitle } from '@matekit/react'

// `enter-always`: the bar leaves when scrolling down and comes back as soon as you scroll up.
// Large and medium ones collapse to the small height; a small one hides entirely.
export default function LargeEnterAlways() {
  return (
    <div style={{ inlineSize: 'min(100%, 412px)', blockSize: 320, overflow: 'auto' }}>
      <TopAppBar size="lg" scrollBehavior="enter-always">
        <TopAppBarLeading>
          <IconButton label="Menu"><MenuIcon /></IconButton>
        </TopAppBarLeading>
        <TopAppBarTitle level={3}>Summary of the Patagonia trip notes</TopAppBarTitle>
      </TopAppBar>
      <Stack gap={200} style={{ padding: 16 }}>
        {Array.from({ length: 20 }, (_, i) => (
          <p key={i} style={{ margin: 0 }}>Day {i + 1}</p>
        ))}
      </Stack>
    </div>
  )
}
