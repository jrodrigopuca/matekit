import { useState } from 'react'
import {
  AddIcon,
  BookmarkIcon,
  DeleteIcon,
  EditIcon,
  FabMenu,
  FabMenuContent,
  FabMenuItem,
  FabMenuTrigger,
  ShareIcon,
  StarIcon,
  type FabMenuColor,
  type FabSize,
} from '../../src/index.ts'
import { es } from '../strings-es.ts'

const COLORS: FabMenuColor[] = ['primary-container', 'secondary-container', 'tertiary-container']
const SIZES: FabSize[] = ['sm', 'md', 'lg']
const MAILS = ['Ana: Reunión del lunes', 'Bruno: Fotos del viaje', 'Carla: Factura de octubre', 'Diego: ¿Almorzamos?', 'Eva: Borrador del informe', 'Facu: Entradas', 'Gabi: Cumpleaños']

export function FabMenuPage() {
  const [color, setColor] = useState<FabMenuColor>('primary-container')
  const [size, setSize] = useState<FabSize>('sm')
  const [rtl, setRtl] = useState(false)
  const [disabled, setDisabled] = useState(false)
  const [last, setLast] = useState('ninguna')

  return (
    <div dir={rtl ? 'rtl' : undefined}>
      <section className="pg-section">
        <h2>FAB menu</h2>
        <div className="pg-controls">
          <label className="pg-field">
            Color
            <select value={color} onChange={(e) => setColor(e.target.value as FabMenuColor)}>
              {COLORS.map((v) => <option key={v} value={v}>{v}</option>)}
            </select>
          </label>
          <label className="pg-field">
            Tamaño del FAB
            <select value={size} onChange={(e) => setSize(e.target.value as FabSize)}>
              {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          <label className="pg-check"><input type="checkbox" checked={disabled} onChange={(e) => setDisabled(e.target.checked)} />Un elemento deshabilitado</label>
          <label className="pg-check"><input type="checkbox" checked={rtl} onChange={(e) => setRtl(e.target.checked)} />RTL</label>
        </div>
        <p className="pg-hint">
          El FAB se transforma en el botón de cerrar (56, redondo, en el color fuerte) y las acciones aparecen encima,
          alineadas a su borde final, desde el FAB hacia arriba. Teclado del Menu: Enter, Espacio o flecha abajo abren en
          la de arriba; flecha arriba, en la más cercana al FAB; Escape cierra y vuelve al FAB. Última acción: {last}.
        </p>
        <figure className="pg-phone pg-fab-phone">
          <div className="pg-phone-screen pg-fab-screen">
            <ul className="pg-fab-list">
              {MAILS.map((m) => <li key={m}>{m}</li>)}
            </ul>
            <FabMenu color={color}>
              <FabMenuTrigger label="Crear" size={size} className="pg-fab-menu-corner"><AddIcon /></FabMenuTrigger>
              <FabMenuContent>
                <FabMenuItem onSelect={() => setLast('Nota')}><EditIcon />Nota</FabMenuItem>
                <FabMenuItem onSelect={() => setLast('Favorito')}><StarIcon />Favorito</FabMenuItem>
                <FabMenuItem disabled={disabled} onSelect={() => setLast('Compartir')}><ShareIcon />Compartir</FabMenuItem>
                <FabMenuItem onSelect={() => setLast('Marcador')}><BookmarkIcon />Marcador</FabMenuItem>
              </FabMenuContent>
            </FabMenu>
          </div>
        </figure>
      </section>

      <section className="pg-section">
        <h2>Colores</h2>
        <p className="pg-hint">
          Uno por color, con un elemento deshabilitado. Nombre del FAB por defecto, en español desde{' '}
          <code>strings-es.ts</code>: «{es.fabMenu.label}».
        </p>
        <div className="pg-grid" style={{ justifyItems: 'end' }}>
          {COLORS.map((v) => (
            <FabMenu key={v} color={v}>
              <FabMenuTrigger label={es.fabMenu.label}><AddIcon /></FabMenuTrigger>
              <FabMenuContent>
                <FabMenuItem><EditIcon />Editar</FabMenuItem>
                <FabMenuItem disabled><DeleteIcon />Borrar</FabMenuItem>
              </FabMenuContent>
            </FabMenu>
          ))}
        </div>
      </section>
    </div>
  )
}
