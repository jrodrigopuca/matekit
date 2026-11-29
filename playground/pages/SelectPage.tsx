import { useState, type FormEvent, type ReactNode } from 'react'
import {
  Button,
  InfoIcon,
  Select,
  SelectContent,
  SelectGroup,
  SelectLabel,
  SelectLeading,
  SelectOption,
  SelectSupporting,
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

const subjectOptions = (
  <SelectContent>
    {SUBJECTS.map((s) => (
      <SelectOption key={s.value} value={s.value} disabled={s.disabled}>
        {s.label}
      </SelectOption>
    ))}
  </SelectContent>
)

interface StateCase {
  name: string
  defaultValue?: string
  error?: boolean
  disabled?: boolean
  supporting?: string
  leading?: boolean
}

const STATES: StateCase[] = [
  { name: 'Vacío' },
  { name: 'Con valor', defaultValue: 'billing' },
  { name: 'Error', defaultValue: 'billing', error: true, supporting: 'Asunto no disponible' },
  { name: 'Deshabilitado', defaultValue: 'billing', disabled: true },
  { name: 'Con icono', defaultValue: 'support', leading: true },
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
            placeholder="Elegí uno"
            error={error}
            disabled={disabled}
            value={subject}
            onValueChange={(v, e) => {
              setSubject(v)
              note(`onValueChange("${v}", ${e.type})`)
            }}
            onOpenChange={(open: boolean, reason: SelectOpenChangeReason) => note(`onOpenChange(${open}, "${reason}")`)}
          >
            {leading && (
              <SelectLeading>
                <InfoIcon />
              </SelectLeading>
            )}
            <SelectLabel>Asunto</SelectLabel>
            {subjectOptions}
            <SelectSupporting>{error ? 'Elegí un asunto para seguir' : 'Respondemos en 48 horas'}</SelectSupporting>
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
          {STATES.map((s) => (
            <Row key={s.name} name={s.name}>
              {VARIANTS.map((v) => (
                <Select
                  key={v}
                  variant={v}
                  defaultValue={s.defaultValue}
                  error={s.error}
                  disabled={s.disabled}
                >
                  {s.leading && (
                    <SelectLeading>
                      <InfoIcon />
                    </SelectLeading>
                  )}
                  <SelectLabel>Asunto</SelectLabel>
                  {subjectOptions}
                  {s.supporting && <SelectSupporting>{s.supporting}</SelectSupporting>}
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
          <Select defaultValue="Uruguay">
            <SelectLabel>País</SelectLabel>
            <SelectContent>
              {COUNTRIES.map((c) => (
                <SelectOption key={c} value={c}>{c}</SelectOption>
              ))}
            </SelectContent>
            <SelectSupporting>Escribí para buscar</SelectSupporting>
          </Select>
          <Select variant="outlined">
            <SelectLabel>Fruta o verdura</SelectLabel>
            <SelectContent>
              <SelectGroup label="Frutas">
                <SelectOption value="manzana">Manzana</SelectOption>
                <SelectOption value="pera">Pera</SelectOption>
                <SelectOption value="uva">Uva</SelectOption>
              </SelectGroup>
              <SelectGroup label="Verduras">
                <SelectOption value="zapallo">Zapallo</SelectOption>
                <SelectOption value="acelga">Acelga</SelectOption>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </section>

      <section className="pg-section">
        <h2>Derecha a izquierda</h2>
        <div dir="rtl" className="pg-stage" style={{ placeItems: 'center start', padding: 24 }}>
          <Select variant="outlined" defaultValue="b">
            <SelectLeading>
              <InfoIcon />
            </SelectLeading>
            <SelectLabel>الموضوع</SelectLabel>
            <SelectContent>
              <SelectOption value="a">استفسار عام</SelectOption>
              <SelectOption value="b">الفواتير</SelectOption>
              <SelectOption value="c">الدعم الفني</SelectOption>
            </SelectContent>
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
      <Select variant="outlined" name="subject" required>
        <SelectLabel>Asunto</SelectLabel>
        {subjectOptions}
        <SelectSupporting>Obligatorio</SelectSupporting>
      </Select>
      <Select variant="outlined" name="priority" defaultValue="normal">
        <SelectLabel>Prioridad</SelectLabel>
        <SelectContent>
          <SelectOption value="low">Baja</SelectOption>
          <SelectOption value="normal">Normal</SelectOption>
          <SelectOption value="high">Alta</SelectOption>
        </SelectContent>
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
