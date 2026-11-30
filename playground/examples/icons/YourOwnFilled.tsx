import {
  Icon,
  NavigationBar,
  NavigationBarItem,
  NavigationBarItemIcon,
  NavigationBarItemLabel,
  type IconProps,
} from '@matekit/react'

// An icon that is not in the set, with a filled version for the current destination: take
// `filled` like the included icons and pick the path (Icon cannot guess the filled shape of an
// arbitrary SVG). Paths: Material Symbols "label", outlined and fill 1 (Apache-2.0).
const OUTLINE =
  'M840-480 666-234q-11 16-28.5 25t-37.5 9H200q-33 0-56.5-23.5T120-280v-400q0-33 23.5-56.5T200-760h400q20 0 37.5 9t28.5 25l174 246Zm-98 0L600-680H200v400h400l142-200Zm-542 0v200-400 200Z'
const FILLED =
  'M840-480 666-234q-11 16-28.5 25t-37.5 9H200q-33 0-56.5-23.5T120-280v-400q0-33 23.5-56.5T200-760h400q20 0 37.5 9t28.5 25l174 246Z'

function LabelIcon({ filled = false, ...props }: IconProps & { filled?: boolean | undefined }) {
  return (
    <Icon {...props}>
      <svg viewBox="0 -960 960 960" fill="currentColor">
        <path d={filled ? FILLED : OUTLINE} />
      </svg>
    </Icon>
  )
}

export default function YourOwnFilled() {
  const labels = ['Work', 'Personal', 'Travel']
  return (
    <NavigationBar aria-label="Labels" style={{ width: 'min(400px, 100%)' }}>
      {labels.map((name, i) => (
        <NavigationBarItem key={name} href="#icons/your-own-filled" current={i === 0}>
          <NavigationBarItemIcon>
            <LabelIcon filled={i === 0} />
          </NavigationBarItemIcon>
          <NavigationBarItemLabel>{name}</NavigationBarItemLabel>
        </NavigationBarItem>
      ))}
    </NavigationBar>
  )
}
