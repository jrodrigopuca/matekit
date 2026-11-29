// Controles de "Try it" (D9) con componentes de matekit: ButtonGroup connected xs para enumeraciones
// de hasta 5 valores, Select outlined para listas más largas, Switch para booleanos y TextField
// outlined para textos. Reemplazan los <select> y casillas nativos de las páginas viejas.
import { useId, type ReactNode } from 'react'
import {
  ButtonGroup,
  ButtonGroupItem,
  Select,
  SelectContent,
  SelectLabel,
  SelectOption,
  Slider,
  Switch,
  TextField,
  TextFieldInput,
  TextFieldLabel,
} from '@matekit/react'
import { CodeLine } from './CodeBlock.tsx'

export function Knobs({ children }: { children: ReactNode }) {
  return <div className="site-knobs">{children}</div>
}

export function EnumKnob<T extends string>({
  label,
  value,
  options,
  names,
  onChange,
}: {
  label: string
  value: T
  options: readonly T[]
  names?: Partial<Record<T, string>>
  onChange: (value: T) => void
}) {
  const labelId = useId()
  if (options.length > 5) {
    return (
      <Select variant="outlined" value={value} onValueChange={(v) => onChange(v as T)} className="site-knob-select">
        <SelectLabel>{label}</SelectLabel>
        <SelectContent>
          {options.map((o) => (
            <SelectOption key={o} value={o}>
              {names?.[o] ?? o}
            </SelectOption>
          ))}
        </SelectContent>
      </Select>
    )
  }
  return (
    <div className="site-knob">
      <span id={labelId} className="site-knob-label">
        {label}
      </span>
      <ButtonGroup
        variant="connected"
        aria-labelledby={labelId}
        selectionMode="single"
        required
        value={value}
        onValueChange={(v) => {
          if (v !== null) onChange(v as T)
        }}
      >
        {options.map((o) => (
          <ButtonGroupItem key={o} value={o} size="xs" variant="tonal">
            {names?.[o] ?? o}
          </ButtonGroupItem>
        ))}
      </ButtonGroup>
    </div>
  )
}

export function BoolKnob({ label, value, onChange }: { label: string; value: boolean; onChange: (value: boolean) => void }) {
  return (
    <Switch className="site-knob-switch" checked={value} onChange={(e) => onChange(e.target.checked)}>
      {label}
    </Switch>
  )
}

export function TextKnob({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <TextField variant="outlined" className="site-knob-text">
      <TextFieldLabel>{label}</TextFieldLabel>
      <TextFieldInput value={value} onChange={(e) => onChange(e.target.value)} />
    </TextField>
  )
}

/** Un número en un rango, con un Slider; la etiqueta muestra el valor (con `unit`, si lo tiene). */
export function RangeKnob({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  onChange: (value: number) => void
}) {
  const labelId = useId()
  return (
    <div className="site-knob">
      <span id={labelId} className="site-knob-label">
        {label}: {value}
        {unit}
      </span>
      <Slider
        className="site-knob-range"
        aria-labelledby={labelId}
        size="xs"
        min={min}
        max={max}
        step={step}
        value={value}
        onValueChange={(v) => onChange(v)}
      />
    </div>
  )
}

/** La vista de "Try it" y el código generado de los controles (no es un ejemplo para copiar). */
export function TryItStage({ code, children, log }: { code: string; children: ReactNode; log?: ReactNode }) {
  return (
    <div className="site-tryit">
      <div className="site-example-stage" data-align="center">
        {children}
      </div>
      {log}
      <p className="site-caption">Generated from the controls</p>
      <CodeLine code={code} label="Copy generated code" />
    </div>
  )
}
