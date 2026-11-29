import {
  BookmarkIcon, IconButton, Menu, MenuContent, MenuItem, MenuTrigger, MoreVertIcon,
  SearchIcon, ShareIcon, Tooltip, TopAppBar, TopAppBarActions, TopAppBarTitle,
} from '@matekit/react'

// Up to three visible actions on small screens; the rest in a more-options Menu.
// A Tooltip shows the icon button's name to pointer users.
export default function ActionsAndMenu() {
  const actions = [
    { label: 'Search', icon: <SearchIcon /> },
    { label: 'Save', icon: <BookmarkIcon /> },
    { label: 'Share', icon: <ShareIcon /> },
  ]
  return (
    <div style={{ inlineSize: 'min(100%, 412px)' }}>
      <TopAppBar scrollBehavior="none">
        <TopAppBarTitle level={3}>Photos</TopAppBarTitle>
        <TopAppBarActions>
          {actions.map((a) => (
            <Tooltip key={a.label}>
              <IconButton label={a.label}>{a.icon}</IconButton>
            </Tooltip>
          ))}
          <Menu>
            <MenuTrigger>
              <IconButton label="More options"><MoreVertIcon /></IconButton>
            </MenuTrigger>
            <MenuContent>
              <MenuItem>Delete</MenuItem>
              <MenuItem>Settings</MenuItem>
            </MenuContent>
          </Menu>
        </TopAppBarActions>
      </TopAppBar>
    </div>
  )
}
