import {
  Button,
  IconButton,
  RichTooltip,
  RichTooltipActions,
  RichTooltipContent,
  RichTooltipSubhead,
  RichTooltipSupporting,
  RichTooltipTrigger,
  SettingsIcon,
} from '@matekit/react'

// With actions it is a non-modal dialog: a click on the trigger opens and closes it, Tab
// enters the actions and Escape closes it, returning focus to the trigger.
export default function RichWithActions() {
  return (
    <RichTooltip>
      <RichTooltipTrigger>
        <IconButton variant="tonal" label="Backup settings"><SettingsIcon /></IconButton>
      </RichTooltipTrigger>
      <RichTooltipContent>
        <RichTooltipSubhead>Automatic backups</RichTooltipSubhead>
        <RichTooltipSupporting>A copy is saved every night. You can change the time or turn them off.</RichTooltipSupporting>
        <RichTooltipActions>
          <Button variant="text" size="sm">Configure</Button>
          <Button variant="text" size="sm">Learn more</Button>
        </RichTooltipActions>
      </RichTooltipContent>
    </RichTooltip>
  )
}
