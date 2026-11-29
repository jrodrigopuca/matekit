import { useState, type FormEvent } from 'react'
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogHeadline,
  DialogIcon,
  DialogSupporting,
  DeleteIcon,
  TextField,
  TextFieldInput,
  TextFieldLabel,
  TextFieldSupporting,
  WarningIcon,
} from '../../src/index.ts'

type Case = 'basic' | 'icon' | 'confirm' | 'long' | 'form'

const CASES: Record<Case, string> = {
  basic: 'Básico',
  icon: 'Con icono',
  confirm: 'Confirmación (alerta)',
  long: 'Lista larga con scroll',
  form: 'Formulario',
}

/** Caso abierto al cargar, desde la URL (`#dialog?open=icon`): solo para capturas. */
function initialCase(): Case | null {
  const value = new URLSearchParams(location.hash.split('?')[1] ?? '').get('open')
  return value && value in CASES ? (value as Case) : null
}

const COUNTRIES = [
  'Argentina', 'Bolivia', 'Brasil', 'Chile', 'Colombia', 'Costa Rica', 'Cuba', 'Ecuador', 'El Salvador',
  'Guatemala', 'Honduras', 'México', 'Nicaragua', 'Panamá', 'Paraguay', 'Perú', 'República Dominicana',
  'Uruguay', 'Venezuela',
]

export function DialogPage() {
  const [openCase, setOpenCase] = useState<Case | null>(initialCase)
  const [log, setLog] = useState<string[]>([])
  const [name, setName] = useState('Mate amargo')
  const [country, setCountry] = useState('Uruguay')

  const note = (text: string) => setLog((l) => [text, ...l].slice(0, 5))
  const close = (why: string) => {
    note(why)
    setOpenCase(null)
  }
  const isOpen = (c: Case) => openCase === c

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    close(`Guardado: "${name}"`)
  }

  return (
    <>
      <section className="pg-section">
        <h2>Casos</h2>
        <div className="pg-controls">
          {(Object.keys(CASES) as Case[]).map((c) => (
            <Button key={c} variant="tonal" onClick={() => setOpenCase(c)}>
              {CASES[c]}
            </Button>
          ))}
        </div>
        <p className="pg-hint">
          Escape o un clic en el fondo llaman a <code>onClose(reason)</code> con el motivo; el diálogo se
          cierra porque la página cambia <code>open</code>. La confirmación es una alerta (<code>role="alertdialog"</code>) que no se cierra con el
          fondo. Al cerrar, el foco vuelve al botón que la abrió. Últimos eventos: {log.length ? log.join(' · ') : '—'}
        </p>
      </section>

      <Dialog open={isOpen('basic')} onClose={(reason) => close(`Básico: ${reason}`)}>
        <DialogHeadline>¿Descartar el borrador?</DialogHeadline>
        <DialogContent>
          <DialogSupporting>El mensaje se va a borrar de este dispositivo y no se puede recuperar.</DialogSupporting>
        </DialogContent>
        <DialogActions>
          <Button variant="text" onClick={() => close('Básico: Cancelar')}>Cancelar</Button>
          <Button variant="text" onClick={() => close('Básico: Descartar')}>Descartar</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={isOpen('icon')} onClose={(reason) => close(`Con icono: ${reason}`)}>
        <DialogIcon>
          <DeleteIcon />
        </DialogIcon>
        <DialogHeadline>¿Eliminar el archivo?</DialogHeadline>
        <DialogContent>
          <DialogSupporting>"presupuesto-2026.pdf" se va a eliminar de forma permanente de todos tus dispositivos.</DialogSupporting>
        </DialogContent>
        <DialogActions>
          <Button variant="text" onClick={() => close('Con icono: Cancelar')}>Cancelar</Button>
          <Button variant="text" onClick={() => close('Con icono: Eliminar')}>Eliminar</Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={isOpen('confirm')}
        alert
        closeOnScrimClick={false}
        onClose={(reason) => close(`Confirmación: ${reason}`)}
      >
        <DialogIcon>
          <WarningIcon />
        </DialogIcon>
        <DialogHeadline>¿Restablecer la configuración?</DialogHeadline>
        <DialogContent>
          <DialogSupporting>Se van a perder los cambios de todas las cuentas. Esta acción no se puede deshacer.</DialogSupporting>
        </DialogContent>
        <DialogActions>
          <Button variant="text" onClick={() => close('Confirmación: Cancelar')}>Cancelar</Button>
          <Button variant="text" onClick={() => close('Confirmación: Restablecer')}>Restablecer</Button>
        </DialogActions>
      </Dialog>

      {/* Contenido largo sin DialogSupporting: el diálogo no tiene descripción (no se lee la lista entera al abrir). */}
      <Dialog open={isOpen('long')} onClose={(reason) => close(`Lista: ${reason}`)}>
        <DialogHeadline>Elegí un país</DialogHeadline>
        <DialogContent>
          <div role="radiogroup" aria-label="País" className="pg-dialog-list">
            {COUNTRIES.map((c) => (
              <label key={c} className="pg-dialog-option">
                <input
                  type="radio"
                  name="country"
                  checked={country === c}
                  onChange={() => setCountry(c)}
                  {...(country === c ? { 'data-autofocus': '' } : {})}
                />
                {c}
              </label>
            ))}
          </div>
        </DialogContent>
        <DialogActions>
          <Button variant="text" onClick={() => close('Lista: Cancelar')}>Cancelar</Button>
          <Button variant="text" onClick={() => close(`Lista: ${country}`)}>Aceptar</Button>
        </DialogActions>
      </Dialog>

      {/* Formulario: DialogSupporting describe solo la introducción, no el campo. */}
      <Dialog open={isOpen('form')} onClose={(reason) => close(`Formulario: ${reason}`)}>
        <DialogHeadline>Renombrar lista</DialogHeadline>
        <DialogContent>
          <DialogSupporting>Si la lista está compartida, también cambia para quienes la ven.</DialogSupporting>
          <form id="pg-rename" onSubmit={onSubmit}>
            <TextField variant="outlined" error={name.trim() === ''} style={{ width: '100%', marginTop: 8 }}>
              <TextFieldLabel>Nombre</TextFieldLabel>
              <TextFieldInput value={name} onChange={(e) => setName(e.target.value)} required data-autofocus />
              <TextFieldSupporting>{name.trim() === '' ? 'Escribí un nombre' : 'Se ve en la pantalla principal'}</TextFieldSupporting>
            </TextField>
          </form>
        </DialogContent>
        <DialogActions>
          <Button variant="text" onClick={() => close('Formulario: Cancelar')}>Cancelar</Button>
          <Button variant="text" type="submit" form="pg-rename" disabled={name.trim() === ''}>Guardar</Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
