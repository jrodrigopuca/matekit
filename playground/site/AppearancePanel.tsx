// El panel "Appearance" (D10): en ventanas anchas, un SideSheet standard (no modal: el cambio se ve
// mientras se elige y empuja el contenido); en compactas, un BottomSheet modal. El mismo contenido.
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetHandle,
  BottomSheetTitle,
  Select,
  SelectContent,
  SelectLabel,
  SelectOption,
  SideSheet,
  SideSheetClose,
  SideSheetContent,
  SideSheetHeader,
  SideSheetTitle,
  Stack,
} from '@matekit/react'
import type { Appearance, Contrast, Direction, Motion, Theme } from './appearance.ts'
import { EnumKnob } from './Knobs.tsx'

function Settings({ value, onChange, palettes }: { value: Appearance; onChange: (patch: Partial<Appearance>) => void; palettes: Record<string, string> }) {
  return (
    <Stack gap={300} className="site-appearance">
      <EnumKnob<Theme>
        label="Theme"
        value={value.theme}
        options={['system', 'light', 'dark']}
        names={{ system: 'System', light: 'Light', dark: 'Dark' }}
        onChange={(theme) => onChange({ theme })}
      />
      <EnumKnob<Contrast>
        label="Contrast"
        value={value.contrast}
        options={['system', 'standard', 'medium', 'high']}
        names={{ system: 'System', standard: 'Standard', medium: 'Medium', high: 'High' }}
        onChange={(contrast) => onChange({ contrast })}
      />
      <Select variant="outlined" value={value.palette} onValueChange={(palette) => onChange({ palette })} className="site-knob-select">
        <SelectLabel>Palette</SelectLabel>
        <SelectContent>
          {Object.entries(palettes).map(([id, label]) => (
            <SelectOption key={id} value={id}>
              {label}
            </SelectOption>
          ))}
        </SelectContent>
      </Select>
      <div>
        <EnumKnob<Motion>
          label="Motion scheme"
          value={value.motion}
          options={['expressive', 'standard']}
          names={{ expressive: 'Expressive', standard: 'Standard' }}
          onChange={(motion) => onChange({ motion })}
        />
        <p className="site-caption">Reduced motion follows the system setting.</p>
      </div>
      <EnumKnob<Direction>
        label="Direction"
        value={value.dir}
        options={['ltr', 'rtl']}
        names={{ ltr: 'LTR', rtl: 'RTL' }}
        onChange={(dir) => onChange({ dir })}
      />
    </Stack>
  )
}

export function AppearancePanel({
  wide,
  open,
  onClose,
  ...settings
}: {
  wide: boolean
  open: boolean
  onClose: () => void
  value: Appearance
  onChange: (patch: Partial<Appearance>) => void
  palettes: Record<string, string>
}) {
  if (wide) {
    return (
      <SideSheet modal={false} open={open} onClose={onClose} className="site-appearance-side">
        <SideSheetHeader>
          <SideSheetTitle>Appearance</SideSheetTitle>
          <SideSheetClose label="Close appearance" />
        </SideSheetHeader>
        <SideSheetContent>
          <Settings {...settings} />
        </SideSheetContent>
      </SideSheet>
    )
  }
  return (
    <BottomSheet open={open} onClose={onClose}>
      <BottomSheetHandle />
      <BottomSheetTitle>Appearance</BottomSheetTitle>
      <BottomSheetContent>
        <Settings {...settings} />
      </BottomSheetContent>
    </BottomSheet>
  )
}
