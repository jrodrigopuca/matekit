import { Checkbox, List, ListItem, ListItemHeadline, ListItemLeading, ListItemSupporting, SettingsIcon, Switch } from '@matekit/react'

// The control wraps the item's text: its <label> is the whole row and the text is its name.
// A checked checkbox makes the item look selected.
export default function Selection() {
  return (
    <List variant="segmented" aria-label="Shopping list" style={{ inlineSize: 'min(100%, 360px)' }}>
      {['Milk', 'Bread', 'Yerba mate'].map((item, i) => (
        <ListItem key={item}>
          <Checkbox name="shopping" value={item} defaultChecked={i === 2} disabled={i === 1}>
            <ListItemHeadline>{item}</ListItemHeadline>
            <ListItemSupporting>{i === 1 ? 'Out of stock' : '1 unit'}</ListItemSupporting>
          </Checkbox>
        </ListItem>
      ))}
      <ListItem>
        <ListItemLeading><SettingsIcon /></ListItemLeading>
        <Switch defaultChecked>
          <ListItemHeadline>Sync</ListItemHeadline>
          <ListItemSupporting>Every 15 minutes</ListItemSupporting>
        </Switch>
      </ListItem>
    </List>
  )
}
