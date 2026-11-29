import { ArrowBackIcon, IconButton, Stack, TopAppBar, TopAppBarLeading, TopAppBarSubtitle, TopAppBarTitle } from '@matekit/react'

// Medium and large bars collapse to the small height when scrolling down
// (`exit-until-collapsed`, their default) and expand back at the top.
export default function MediumCollapses() {
  return (
    <div style={{ inlineSize: 'min(100%, 412px)', blockSize: 320, overflow: 'auto' }}>
      <TopAppBar size="md">
        <TopAppBarLeading>
          <IconButton label="Back"><ArrowBackIcon /></IconButton>
        </TopAppBarLeading>
        <TopAppBarTitle level={3}>Trip notes</TopAppBarTitle>
        <TopAppBarSubtitle>3 unread · updated 5 minutes ago</TopAppBarSubtitle>
      </TopAppBar>
      <Stack gap={200} style={{ padding: 16 }}>
        {Array.from({ length: 16 }, (_, i) => (
          <p key={i} style={{ margin: 0 }}>Note {i + 1}</p>
        ))}
      </Stack>
    </div>
  )
}
