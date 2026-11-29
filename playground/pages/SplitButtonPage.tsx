import { useState } from 'react'
import {
  BookmarkIcon,
  DeleteIcon,
  EditIcon,
  Menu,
  MenuContent,
  MenuDivider,
  MenuItem,
  MenuItemLeading,
  ShareIcon,
  SplitButton,
  SplitButtonAction,
  SplitButtonTrigger,
  type SplitButtonSize,
  type SplitButtonVariant,
} from '../../src/index.ts'
import { es } from '../strings-es.ts'

const SIZES: SplitButtonSize[] = ['xs', 'sm', 'md', 'lg', 'xl']
const VARIANTS: SplitButtonVariant[] = ['filled', 'tonal', 'elevated', 'outlined']

export function SplitButtonPage() {
  const [size, setSize] = useState<SplitButtonSize>('sm')
  const [variant, setVariant] = useState<SplitButtonVariant>('filled')
  const [rtl, setRtl] = useState(false)
  const [disabled, setDisabled] = useState<'none' | 'all' | 'action' | 'trigger'>('none')
  const [last, setLast] = useState('ninguna')

  return (
    <div dir={rtl ? 'rtl' : undefined}>
      <section className="pg-section">
        <h2>Split button</h2>
        <div className="pg-controls">
          <label className="pg-field">
            Tamaño
            <select value={size} onChange={(e) => setSize(e.target.value as SplitButtonSize)}>
              {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          <label className="pg-field">
            Estilo
            <select value={variant} onChange={(e) => setVariant(e.target.value as SplitButtonVariant)}>
              {VARIANTS.map((v) => <option key={v} value={v}>{v}</option>)}
            </select>
          </label>
          <label className="pg-field">
            Deshabilitado
            <select value={disabled} onChange={(e) => setDisabled(e.target.value as typeof disabled)}>
              <option value="none">ninguno</option>
              <option value="all">todo</option>
              <option value="action">la acción</option>
              <option value="trigger">el del menú</option>
            </select>
          </label>
          <label className="pg-check"><input type="checkbox" checked={rtl} onChange={(e) => setRtl(e.target.checked)} />RTL</label>
        </div>
        <p className="pg-hint">
          Dos botones, dos paradas de Tab. Las esquinas interiores crecen con hover y al presionar; con el menú abierto, el
          de la flecha queda redondo y la flecha gira. En el de la flecha, Enter, Espacio o flecha abajo abren el menú.
          Última acción: {last}.
        </p>
        <div className="pg-grid" style={{ justifyItems: 'start' }}>
          <SplitButton variant={variant} size={size} disabled={disabled === 'all'}>
            <SplitButtonAction disabled={disabled === 'action'} onClick={() => setLast('Enviar')}>
              <ShareIcon />Enviar
            </SplitButtonAction>
            <Menu>
              <SplitButtonTrigger label="Más opciones de envío" disabled={disabled === 'trigger'} />
              <MenuContent>
                <MenuItem onSelect={() => setLast('Programar envío')}>
                  <MenuItemLeading><BookmarkIcon /></MenuItemLeading>Programar envío
                </MenuItem>
                <MenuItem onSelect={() => setLast('Editar antes de enviar')}>
                  <MenuItemLeading><EditIcon /></MenuItemLeading>Editar antes de enviar
                </MenuItem>
                <MenuDivider />
                <MenuItem onSelect={() => setLast('Descartar')}>
                  <MenuItemLeading><DeleteIcon /></MenuItemLeading>Descartar
                </MenuItem>
              </MenuContent>
            </Menu>
          </SplitButton>
        </div>
      </section>

      <section className="pg-section">
        <h2>Estilos y tamaños</h2>
        <p className="pg-hint">
          Nombre del botón de la flecha por defecto, en español desde <code>strings-es.ts</code>: «{es.splitButton.label}».
        </p>
        <div className="pg-grid" style={{ justifyItems: 'start' }}>
          {VARIANTS.map((v) => (
            <SplitButton key={v} variant={v} size={size}>
              <SplitButtonAction>Guardar</SplitButtonAction>
              <Menu>
                <SplitButtonTrigger label={es.splitButton.label} />
                <MenuContent>
                  <MenuItem>Guardar como</MenuItem>
                  <MenuItem>Guardar una copia</MenuItem>
                </MenuContent>
              </Menu>
            </SplitButton>
          ))}
        </div>
        <h3 className="pg-subhead">Todos los tamaños ({variant})</h3>
        <div className="pg-grid" style={{ justifyItems: 'start' }}>
          {SIZES.map((s) => (
            <SplitButton key={s} variant={variant} size={s}>
              <SplitButtonAction><EditIcon />Editar</SplitButtonAction>
              <Menu>
                <SplitButtonTrigger label={es.splitButton.label} />
                <MenuContent>
                  <MenuItem>Duplicar</MenuItem>
                  <MenuItem>Renombrar</MenuItem>
                </MenuContent>
              </Menu>
            </SplitButton>
          ))}
        </div>
        <h3 className="pg-subhead">Deshabilitado entero</h3>
        <div className="pg-grid" style={{ justifyItems: 'start' }}>
          {VARIANTS.map((v) => (
            <SplitButton key={v} variant={v} disabled>
              <SplitButtonAction>Publicar</SplitButtonAction>
              <Menu>
                <SplitButtonTrigger label={es.splitButton.label} />
                <MenuContent><MenuItem>Publicar más tarde</MenuItem></MenuContent>
              </Menu>
            </SplitButton>
          ))}
        </div>
      </section>
    </div>
  )
}
