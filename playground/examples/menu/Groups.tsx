import { useState } from 'react'
import {
  CheckIcon,
  DeleteIcon,
  EditIcon,
  IconButton,
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuItemLeading,
  MenuTrigger,
  MoreVertIcon,
  ShareIcon,
} from '@matekit/react'

// Each MenuGroup is its own surface, 2 px apart; MenuGroupLabel names the group.
// The arrows still move through every item, across groups.
export default function Groups() {
  const [sort, setSort] = useState('name')
  return (
    <Menu>
      <MenuTrigger>
        <IconButton label="More options"><MoreVertIcon /></IconButton>
      </MenuTrigger>
      <MenuContent>
        <MenuGroup>
          <MenuItem><MenuItemLeading><EditIcon /></MenuItemLeading>Rename</MenuItem>
          <MenuItem><MenuItemLeading><ShareIcon /></MenuItemLeading>Share</MenuItem>
        </MenuGroup>
        <MenuGroup>
          <MenuGroupLabel>Sort by</MenuGroupLabel>
          {['name', 'date'].map((value) => (
            <MenuItem key={value} type="radio" selected={sort === value} onSelect={() => setSort(value)}>
              <MenuItemLeading>{sort === value ? <CheckIcon /> : null}</MenuItemLeading>
              {value === 'name' ? 'Name' : 'Date modified'}
            </MenuItem>
          ))}
        </MenuGroup>
        <MenuGroup>
          <MenuItem><MenuItemLeading><DeleteIcon /></MenuItemLeading>Delete</MenuItem>
        </MenuGroup>
      </MenuContent>
    </Menu>
  )
}
