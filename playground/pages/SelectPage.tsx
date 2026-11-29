import { useState, type FormEvent, type ReactNode } from 'react'
import {
  Button,
  InfoIcon,
  Select,
  SelectGroup,
  SelectOption,
  type SelectOpenChangeReason,
  type SelectVariant,
} from '../../src/index.ts'

const VARIANTS: SelectVariant[] = ['filled', 'outlined']

const SUBJECTS = [
  { value: 'general', label: 'Consulta general' },
  { value: 'billing', label: 'Facturación' },
  { value: 'support', label: 'Soporte técnico' },
  { value: 'sales', label: 'Ventas' },
  { value: 'other', label: 'Otro (deshabilitado)', disabled: true },
]

// Lista larga para ver el desplazamiento y la búsqueda por letra (escribir "pa" va a Paraguay).
const COUNTRIES = [
  'Alemania', 'Argentina', 'Australia', 'Austria', 'Bélgica', 'Bolivia', 'Brasil', 'Canadá', 'Chile',
  'China', 'Colombia', 'Corea del Sur', 'Costa Rica', 'Cuba', 'Dinamarca', 'Ecuador', 'Egipto',
  'El Salvador', 'España', 'Estados Unidos', 'Finlandia', 'Francia', 'Grecia', 'Guatemala', 'Honduras',
  'India', 'Irlanda', 'Italia', 'Japón', 'México', 'Nicaragua', 'Noruega', 'Nueva Zelanda', 'Países Bajos',
  'Panamá', 'Paraguay', 'Perú', 'Portugal', 'Reino Unido', 'República Dominicana', 'Suecia', 'Suiza',
  'Uruguay', 'Venezuela',
]

export function SelectPage() {
  const [variant, setVariant] = useState<SelectVariant>('outlined')
  const [leading, setLeading] = useState(false)
  const [error, setError] = useState(false)
  const [disabled, setDisabled] = useState(false)
  const [subject, setSubject] = useState('')
  const [log, setLog] = useState<string[]>([])
  const note = (line: string) => setLog((l) => [line, ...l].slice(0, 4))

  return (
    <>
      <section className="pg-section">
        <h2>Interactivo</h2>
        <div className="pg-controls">
          <label className="pg-field">
            Variante
            <select value={variant} onChange={(e) => setVariant(e.target.value as SelectVariant)}>
              {VARIANTS.map((v) => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
          </label>
          <Check label="Icono inicial" value={leading} onChange={setLeading} />
          <Check label="Error" value={error} onChange={setError} />
          <Check label="Deshabilitado" value={disabled} onChange={setDisabled} />
        </div>
        <div className="pg-stage" style={{ placeItems: 'center start', padding: 24 }}>
          <Select
            variant={variant}
            label="Asunto"
            placeholder="Elegí uno"
            leadingIcon={leading ? <InfoIcon /> : undefined}
            supportingText={error ? 'Elegí un asunto para seguir' : 'Respondemos en 48 horas'}
            error={error}
            disabled={disabled}
            value={subject}
            onValueChange={(v, e) => {
              setSubject(v)
              note(`onValueChange("${v}", ${e.type})`)
            }}
            onOpenChange={(open: boolean, reason: SelectOpenChangeReason) => note(`onOpenChange(${open}, "${reason}")`)}
          >
            {SUBJECTS.map((s) => (
              <SelectOption key={s.value} value={s.value} disabled={s.disabled}>
                {s.label}
              </SelectOption>
            ))}
          </Select>
        </div>
        <pre className="pg-code" aria-live="polite">{log.join('\n') || 'Los avisos aparecen acá.'}</pre>
      </section>

      <section className="pg-section">
        <h2>Estados</h2>
        <div className="pg-grid" style={{ gridTemplateColumns: 'max-content repeat(2, max-content)', alignItems: 'start' }}>
          <span />
          {VARIANTS.map((v) => (
            <span key={v} className="pg-col-head">{v}</span>
          ))}
          {(
            [
              ['Vacío', {}],
              ['Con valor', { defaultValue: 'billing' }],
              ['Error', { defaultValue: 'billing', error: true, supportingText: 'Asunto no disponible' }],
              ['Deshabilitado', { defaultValue: 'billing', disabled: true }],
              ['Con icono', { defaultValue: 'support', leadingIcon: <InfoIcon /> }],
            ] as const
          ).map(([name, extra]) => (
            <Row key={name} name={name}>
              {VARIANTS.map((v) => (
                <Select key={v} variant={v} label="Asunto" {...extra}>
                  {SUBJECTS.map((s) => (
                    <SelectOption key={s.value} value={s.value} disabled={s.disabled}>
                      {s.label}
                    </SelectOption>
                  ))}
                </Select>
              ))}
            </Row>
          ))}
        </div>
      </section>

      <section className="pg-section">
        <h2>En un formulario</h2>
        <p className="pg-hint">
          <code>name</code> y <code>required</code>: enviar sin elegir lo frena la validación del navegador
          (el foco vuelve al campo); <strong>Reiniciar</strong> vuelve al valor inicial.
        </p>
        <FormDemo />
      </section>

      <section className="pg-section">
        <h2>Lista larga y grupos</h2>
        <div className="pg-row" style={{ alignItems: 'start' }}>
          <Select label="País" defaultValue="Uruguay" supportingText="Escribí para buscar">
            {COUNTRIES.map((c) => (
              <SelectOption key={c} value={c}>{c}</SelectOption>
            ))}
          </Select>
          <Select variant="outlined" label="Fruta o verdura">
            <SelectGroup label="Frutas">
              <SelectOption value="manzana">Manzana</SelectOption>
              <SelectOption value="pera">Pera</SelectOption>
              <SelectOption value="uva">Uva</SelectOption>
            </SelectGroup>
            <SelectGroup label="Verduras">
              <SelectOption value="zapallo">Zapallo</SelectOption>
              <SelectOption value="acelga">Acelga</SelectOption>
            </SelectGroup>
          </Select>
        </div>
      </section>

      <section className="pg-section">
        <h2>Derecha a izquierda</h2>
        <div dir="rtl" className="pg-stage" style={{ placeItems: 'center start', padding: 24 }}>
          <Select variant="outlined" label="الموضوع" leadingIcon={<InfoIcon />} defaultValue="b">
            <SelectOption value="a">استفسار عام</SelectOption>
            <SelectOption value="b">الفواتير</SelectOption>
            <SelectOption value="c">الدعم الفني</SelectOption>
          </Select>
        </div>
      </section>
    </>
  )
}

function FormDemo() {
  const [sent, setSent] = useState<string | null>(null)
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSent(JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))))
  }
  return (
    <form
      onSubmit={submit}
      onReset={() => setSent(null)}
      style={{ display: 'grid', gap: 16, justifyItems: 'start', gridTemplateColumns: 'minmax(0, 1fr)' }}
    >
      <Select variant="outlined" label="Asunto" name="subject" required supportingText="Obligatorio">
        {SUBJECTS.map((s) => (
          <SelectOption key={s.value} value={s.value} disabled={s.disabled}>
            {s.label}
          </SelectOption>
        ))}
      </Select>
      <Select variant="outlined" label="Prioridad" name="priority" defaultValue="normal">
        <SelectOption value="low">Baja</SelectOption>
        <SelectOption value="normal">Normal</SelectOption>
        <SelectOption value="high">Alta</SelectOption>
      </Select>
      <div className="pg-row">
        <Button type="submit">Enviar</Button>
        <Button type="reset" variant="text">Reiniciar</Button>
      </div>
      {sent && <pre className="pg-code">FormData: {sent}</pre>}
    </form>
  )
}

function Row({ name, children }: { name: string; children: ReactNode }) {
  return (
    <>
      <span className="pg-row-head" style={{ paddingTop: 20 }}>{name}</span>
      {children}
    </>
  )
}

function Check({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="pg-check">
      <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  )
}
