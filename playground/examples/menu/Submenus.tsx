import { useState } from 'react'
import {
  CheckIcon,
  EditIcon,
  IconButton,
  Menu,
  MenuContent,
  MenuItem,
  MenuItemLeading,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
  MoreVertIcon,
  ShareIcon,
} from '@matekit/react'

// MenuSub groups the item that opens a submenu (MenuSubTrigger) and the submenu (MenuSubContent).
// Right Arrow, a click or resting the pointer opens it; Left Arrow or Escape goes back.
export default function Submenus() {
  const [sort, setSort] = useState('name')
  return (
    <Menu>
      <MenuTrigger>
        <IconButton label="More options"><MoreVertIcon /></IconButton>
      </MenuTrigger>
      <MenuContent>
        <MenuItem><MenuItemLeading><EditIcon /></MenuItemLeading>Rename</MenuItem>
        <MenuSub>
          <MenuSubTrigger><MenuItemLeading><ShareIcon /></MenuItemLeading>Share</MenuSubTrigger>
          <MenuSubContent>
            <MenuItem>Copy link</MenuItem>
            <MenuItem>Email</MenuItem>
          </MenuSubContent>
        </MenuSub>
        <MenuSub>
          <MenuSubTrigger><MenuItemLeading />Sort by</MenuSubTrigger>
          <MenuSubContent>
            {['name', 'date', 'size'].map((value) => (
              <MenuItem key={value} type="radio" selected={sort === value} onSelect={() => setSort(value)}>
                <MenuItemLeading>{sort === value ? <CheckIcon /> : null}</MenuItemLeading>
                {value[0]!.toUpperCase() + value.slice(1)}
              </MenuItem>
            ))}
          </MenuSubContent>
        </MenuSub>
      </MenuContent>
    </Menu>
  )
}
