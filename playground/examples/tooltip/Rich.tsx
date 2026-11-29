import {
  IconButton,
  InfoIcon,
  RichTooltip,
  RichTooltipContent,
  RichTooltipSubhead,
  RichTooltipSupporting,
  RichTooltipTrigger,
} from '@matekit/react'

// Without actions, a rich tooltip is still a tooltip: it describes the trigger and shows
// with the pointer and keyboard focus, like the plain one.
export default function Rich() {
  return (
    <RichTooltip>
      <RichTooltipTrigger>
        <IconButton label="About backups"><InfoIcon /></IconButton>
      </RichTooltipTrigger>
      <RichTooltipContent>
        <RichTooltipSubhead>Automatic backups</RichTooltipSubhead>
        <RichTooltipSupporting>
          A copy of your projects is saved every night. The last 30 days are kept.
        </RichTooltipSupporting>
      </RichTooltipContent>
    </RichTooltip>
  )
}
