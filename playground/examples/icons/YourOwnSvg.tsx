import { Button, Icon } from '@matekit/react'

// Any SVG works inside Icon: yours or another library's. It gets the size and the color
// (currentColor) of the component around it, like the included icons.
export default function YourOwnSvg() {
  return (
    <Button variant="tonal">
      <Icon>
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2 4 6v6c0 5 3.4 9.4 8 10 4.6-.6 8-5 8-10V6l-8-4Z" />
        </svg>
      </Icon>
      Protect
    </Button>
  )
}
