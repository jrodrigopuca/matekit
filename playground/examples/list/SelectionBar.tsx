import { useRef, useState, type KeyboardEvent } from 'react'
import { flushSync } from 'react-dom'
import {
  ArchiveIcon, CloseIcon, DeleteIcon, IconButton, List, ListItem, ListItemAction, ListItemCheckbox, ListItemHeadline,
  ListItemLeading, ListItemSupporting, SearchIcon, TopAppBar, TopAppBarActions, TopAppBarLeading, TopAppBarTitle, VisuallyHidden,
} from '@matekit/react'

const INBOX = [
  { id: 1, initials: 'AC', subject: 'Brunch this weekend?', from: 'Ali Connors' },
  { id: 2, initials: 'SA', subject: 'Summer BBQ', from: 'Sandra Adams' },
  { id: 3, initials: 'TH', subject: 'Oui oui', from: 'Trevor Hansen' },
]

// While rows are selected, the list's top bar becomes the selection's: clear, count and actions.
// Escape clears too. The status is always in the page, so the count is announced as it changes.
export default function SelectionBar() {
  const [emails, setEmails] = useState(INBOX)
  const [selected, setSelected] = useState<number[]>([])
  const list = useRef<HTMLUListElement>(null)
  const toggle = (id: number) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
  // The bar's buttons leave with the selection: the focus goes back to the list, not to the page.
  const finish = (update = () => {}, keepFocus = false) => {
    flushSync(() => { update(); setSelected([]) })
    if (!keepFocus) list.current?.querySelector('input')?.focus()
  }
  const remove = () => finish(() => setEmails((all) => all.filter((m) => !selected.includes(m.id))))
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && selected.length > 0) finish(undefined, list.current?.contains(e.target as Node))
  }
  return (
    <div onKeyDown={onKeyDown} style={{ inlineSize: 'min(100%, 412px)' }}>
      <TopAppBar scrollBehavior="none">
        {selected.length > 0 && (
          <TopAppBarLeading><IconButton label="Clear selection" onClick={() => finish()}><CloseIcon /></IconButton></TopAppBarLeading>
        )}
        <TopAppBarTitle level={4}>{selected.length > 0 ? `${selected.length} selected` : 'Inbox'}</TopAppBarTitle>
        <TopAppBarActions>
          {selected.length > 0 ? (
            <>
              <IconButton label="Archive" onClick={remove}><ArchiveIcon /></IconButton>
              <IconButton label="Delete" onClick={remove}><DeleteIcon /></IconButton>
            </>
          ) : (
            <IconButton label="Search"><SearchIcon /></IconButton>
          )}
        </TopAppBarActions>
      </TopAppBar>
      <VisuallyHidden role="status">{selected.length > 0 ? `${selected.length} selected` : ''}</VisuallyHidden>
      <List aria-label="Emails" ref={list}>
        {emails.map((m) => (
          <ListItem key={m.id}>
            <ListItemLeading variant="avatar">
              <ListItemCheckbox label={`Select "${m.subject}"`} checked={selected.includes(m.id)} onChange={() => toggle(m.id)}>{m.initials}</ListItemCheckbox>
            </ListItemLeading>
            <ListItemHeadline><ListItemAction href={`#list/email-${m.id}`}>{m.subject}</ListItemAction></ListItemHeadline>
            <ListItemSupporting>{m.from}</ListItemSupporting>
          </ListItem>
        ))}
      </List>
    </div>
  )
}
