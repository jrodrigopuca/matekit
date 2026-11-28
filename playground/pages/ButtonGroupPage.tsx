import { useState } from 'react'
import {
  BookmarkIcon,
  Button,
  ButtonGroup,
  ButtonGroupIconItem,
  ButtonGroupItem,
  DeleteIcon,
  EditIcon,
  FavoriteIcon,
  HomeIcon,
  IconButton,
  SearchIcon,
  ShareIcon,
  StarIcon,
  Tooltip,
  type ButtonShape,
  type ButtonSize,
} from '../../src/index.ts'

const SIZES: ButtonSize[] = ['xs', 'sm', 'md', 'lg', 'xl']

export function ButtonGroupPage() {
  const [size, setSize] = useState<ButtonSize>('sm')
  const [shape, setShape] = useState<ButtonShape>('round')
  const [rtl, setRtl] = useState(false)
  const [disabled, setDisabled] = useState(false)
  const [view, setView] = useState<string | null>('week')
  const [format, setFormat] = useState<string[]>(['bold'])
  const [place, setPlace] = useState<string | null>('home')

  return (
    <div dir={rtl ? 'rtl' : undefined}>
      <section className="pg-section">
        <h2>Connected</h2>
        <div className="pg-controls">
          <label className="pg-field">
            Tamaño
            <select value={size} onChange={(e) => setSize(e.target.value as ButtonSize)}>
              {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          <label className="pg-field">
            Forma
            <select value={shape} onChange={(e) => setShape(e.target.value as ButtonShape)}>
              <option value="round">round</option>
              <option value="square">square</option>
            </select>
          </label>
          <label className="pg-check"><input type="checkbox" checked={disabled} onChange={(e) => setDisabled(e.target.checked)} />Un segmento deshabilitado</label>
          <label className="pg-check"><input type="checkbox" checked={rtl} onChange={(e) => setRtl(e.target.checked)} />RTL</label>
        </div>
        <p className="pg-hint">
          Selección simple con <code>required</code> (siempre uno elegido): {view ?? 'ninguno'}. Las esquinas interiores se
          achican al presionar y el elegido queda redondo entero. Una parada de Tab y flechas.
        </p>
        <div className="pg-grid">
          <ButtonGroup variant="connected" label="Vista del calendario" selectionMode="single" required value={view} onValueChange={setView}>
            <ButtonGroupItem value="day" size={size} shape={shape}>Día</ButtonGroupItem>
            <ButtonGroupItem value="week" size={size} shape={shape}>Semana</ButtonGroupItem>
            <ButtonGroupItem value="month" size={size} shape={shape} disabled={disabled}>Mes</ButtonGroupItem>
          </ButtonGroup>
        </div>
        <h3 className="pg-subhead">Selección múltiple, solo iconos (con Tooltip)</h3>
        <p className="pg-hint">Elegidos: {format.join(', ') || 'ninguno'}.</p>
        <div className="pg-grid">
          <ButtonGroup variant="connected" label="Formato" selectionMode="multiple" value={format} onValueChange={setFormat}>
            {([
              ['bold', 'Negrita', EditIcon],
              ['star', 'Destacar', StarIcon],
              ['save', 'Guardar', BookmarkIcon],
              ['like', 'Me gusta', FavoriteIcon],
            ] as const).map(([value, label, Icon]) => (
              <Tooltip key={value}>
                <ButtonGroupIconItem value={value} label={label} size={size} shape={shape}>
                  <Icon filled={format.includes(value)} />
                </ButtonGroupIconItem>
              </Tooltip>
            ))}
          </ButtonGroup>
        </div>
        <h3 className="pg-subhead">Icono y texto</h3>
        <div className="pg-grid">
          <ButtonGroup variant="connected" label="Lugar" selectionMode="single" value={place} onValueChange={setPlace}>
            <ButtonGroupItem value="home" size={size} shape={shape}><HomeIcon filled={place === 'home'} />Casa</ButtonGroupItem>
            <ButtonGroupItem value="search" size={size} shape={shape}><SearchIcon />Buscar</ButtonGroupItem>
          </ButtonGroup>
        </div>
        <h3 className="pg-subhead">Todos los tamaños</h3>
        <div className="pg-grid" style={{ justifyItems: 'start' }}>
          {SIZES.map((s) => (
            <ButtonGroup key={s} variant="connected" label={`Vista ${s}`} selectionMode="single" defaultValue="b">
              <ButtonGroupItem value="a" size={s} shape={shape}>A</ButtonGroupItem>
              <ButtonGroupItem value="b" size={s} shape={shape}>B</ButtonGroupItem>
              <ButtonGroupItem value="c" size={s} shape={shape}>C</ButtonGroupItem>
            </ButtonGroup>
          ))}
        </div>
        <h3 className="pg-subhead">Vertical</h3>
        <ButtonGroup variant="connected" orientation="vertical" label="Orden" selectionMode="single" defaultValue="name" style={{ maxWidth: 200 }}>
          <ButtonGroupItem value="name" size={size} shape={shape}>Nombre</ButtonGroupItem>
          <ButtonGroupItem value="date" size={size} shape={shape}>Fecha</ButtonGroupItem>
          <ButtonGroupItem value="size" size={size} shape={shape}>Tamaño</ButtonGroupItem>
        </ButtonGroup>
      </section>

      <section className="pg-section">
        <h2>Standard</h2>
        <p className="pg-hint">
          Botones separados (18, 12 u 8 según el tamaño) que conservan su forma. El que se presiona se ensancha un 15 % y sus
          vecinos ceden, como en Compose; con movimiento reducido, sin animación.
        </p>
        <div className="pg-grid" style={{ justifyItems: 'start' }}>
          <ButtonGroup label="Acciones del texto">
            <Button variant="tonal" size={size} shape={shape}>Copiar</Button>
            <Button variant="tonal" size={size} shape={shape}>Pegar</Button>
            <Button variant="tonal" size={size} shape={shape} disabled={disabled}>Cortar</Button>
          </ButtonGroup>
          <ButtonGroup label="Acciones">
            <IconButton variant="filled" size={size} shape={shape} label="Editar"><EditIcon /></IconButton>
            <IconButton variant="tonal" size={size} shape={shape} label="Compartir"><ShareIcon /></IconButton>
            <IconButton variant="outlined" size={size} shape={shape} label="Borrar"><DeleteIcon /></IconButton>
          </ButtonGroup>
          <ButtonGroup label="Filtros" selectionMode="multiple" defaultValue={['fav']}>
            <ButtonGroupItem value="fav" variant="outlined" size={size} shape={shape}>Favoritos</ButtonGroupItem>
            <ButtonGroupItem value="new" variant="outlined" size={size} shape={shape}>Nuevos</ButtonGroupItem>
          </ButtonGroup>
        </div>
      </section>
    </div>
  )
}
