import { ArrowBackIcon, IconButton, StarIcon, TopAppBar, TopAppBarActions, TopAppBarLeading, TopAppBarSubtitle, TopAppBarTitle } from '@matekit/react'

// `centered` centers the title and the subtitle. `scrollBehavior="none"`:
// a bar outside a scrolling container, neither fixed nor changing color.
export default function Centered() {
  return (
    <div style={{ inlineSize: 'min(100%, 412px)' }}>
      <TopAppBar centered scrollBehavior="none">
        <TopAppBarLeading>
          <IconButton label="Back"><ArrowBackIcon /></IconButton>
        </TopAppBarLeading>
        <TopAppBarTitle level={3}>Settings</TopAppBarTitle>
        <TopAppBarSubtitle>Account</TopAppBarSubtitle>
        <TopAppBarActions>
          <IconButton label="Favorite"><StarIcon /></IconButton>
        </TopAppBarActions>
      </TopAppBar>
    </div>
  )
}
