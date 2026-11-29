import { List, ListItem, ListItemHeadline, ListItemSupporting, RadioButton, RadioGroup, RadioGroupLabel } from '@matekit/react'

// A list of options with radios goes inside a RadioGroup, which names it and moves with the arrows.
export default function Radios() {
  return (
    <RadioGroup name="shipping" defaultValue="mail" style={{ inlineSize: 'min(100%, 360px)' }}>
      <RadioGroupLabel>Shipping</RadioGroupLabel>
      <List>
        <ListItem>
          <RadioButton value="mail">
            <ListItemHeadline>Mail</ListItemHeadline>
            <ListItemSupporting>3 to 5 days</ListItemSupporting>
          </RadioButton>
        </ListItem>
        <ListItem>
          <RadioButton value="pickup">
            <ListItemHeadline>Store pickup</ListItemHeadline>
            <ListItemSupporting>Tomorrow</ListItemSupporting>
          </RadioButton>
        </ListItem>
      </List>
    </RadioGroup>
  )
}
