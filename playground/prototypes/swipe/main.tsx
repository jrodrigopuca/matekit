// Prototipo del ADR-0061 para probar en un teléfono. No es parte del sitio: `pnpm docs:build` solo compila
// playground/index.html. Uso: pnpm exec vite --config playground/vite.config.ts --host, y /prototypes/swipe/
import { StrictMode, useCallback, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArchiveIcon,
  Avatar,
  Button,
  DeleteIcon,
  IconButton,
  List,
  ListItem,
  ListItemAction,
  ListItemHeadline,
  ListItemLeading,
  ListItemSupporting,
  SnackbarHost,
  Stack,
  Switch,
  Text,
  useSnackbar,
} from '@matekit/react'
import '../../../src/styles.css'
import './swipe.css'
import { SwipeActions } from './SwipeActions.tsx'

const PEOPLE = ['Ana Ruiz', 'Bruno Díaz', 'Carla Núñez', 'Diego Paz', 'Elena Sosa', 'Fabián Gil', 'Gala Ortiz', 'Hugo Vera', 'Inés Roca', 'Julián Mora', 'Karen Luz', 'Leo Campos']
const MAILS = PEOPLE.map((name, id) => ({ id, name, initials: name.split(' ').map((w) => w[0]).join('') }))

// Fuera del componente: sobrevive a ir y volver entre las dos pantallas.
const lines: string[] = []

// Si la página arranca en un correo (una pestaña recargada), no hay lista detrás y "Volver" no tiene adónde ir: se
// pone la lista antes en el historial.
if (location.hash.startsWith('#correo-')) {
  const mail = location.hash
  history.replaceState(null, '', location.pathname)
  history.pushState(null, '', mail)
}

const goBack = () => {
  history.back()
  // Respaldo: si el navegador no volvió, a la lista igual. Así no queda página adelante, y el registro lo dice.
  setTimeout(() => {
    if (!location.hash.startsWith('#correo-')) return
    lines.unshift('"Volver" no volvió: se fue a la lista por el respaldo')
    location.hash = ''
  }, 600)
}

// Sin una página adelante, deslizar desde el borde no prueba nada. Navigation API: puede faltar.
const forward = () => {
  const can = (window as { navigation?: { canGoForward?: boolean } }).navigation?.canGoForward
  return can === undefined ? 'sin dato' : can ? 'sí' : 'no'
}

function Inbox() {
  const snackbar = useSnackbar()
  const [mails, setMails] = useState(MAILS)
  const [two, setTwo] = useState(true)
  const [rtl, setRtl] = useState(false)
  const [, refresh] = useState(0)
  const log = useCallback((line: string) => {
    lines.unshift(`${new Date().toLocaleTimeString('es')} ${line} · página adelante: ${forward()}`)
    lines.splice(40)
    refresh((n) => n + 1)
  }, [])

  const takeOut = async (id: number, message: string) => {
    log(`${message}: ${MAILS[id]!.name}`)
    setMails((list) => list.filter((m) => m.id !== id))
    if ((await snackbar.show({ message, action: 'Deshacer' })) === 'action') {
      setMails((list) => MAILS.filter((m) => m.id === id || list.some((x) => x.id === m.id)))
    }
  }

  return (
    <Stack gap={200} style={{ padding: 16 }}>
      <Text variant="headline-small" level={1}>Deslizar para actuar</Text>
      <Text>Deslizá una fila hacia el inicio: un poco muestra los botones, más de la mitad archiva.</Text>
      <Stack gap={100}>
        <Switch checked={two} onChange={(e) => setTwo(e.target.checked)}>Dos botones</Switch>
        <Switch checked={rtl} onChange={(e) => setRtl(e.target.checked)}>De derecha a izquierda</Switch>
      </Stack>
      <List variant="segmented" className="proto-list" aria-label="Correos" dir={rtl ? 'rtl' : 'ltr'}>
        {mails.map((m) => (
          <ListItem key={m.id}>
            <ListItemLeading variant="avatar"><Avatar>{m.initials}</Avatar></ListItemLeading>
            <ListItemHeadline><ListItemAction href={`#correo-${m.id}`}>{m.name}</ListItemAction></ListItemHeadline>
            <ListItemSupporting>Tocar la fila abre el correo</ListItemSupporting>
            <SwipeActions onLog={log}>
              {two && <IconButton label={`Borrar ${m.name}`} onClick={() => void takeOut(m.id, 'Borrado')}><DeleteIcon /></IconButton>}
              <IconButton label={`Archivar ${m.name}`} onClick={() => void takeOut(m.id, 'Archivado')}><ArchiveIcon /></IconButton>
            </SwipeActions>
          </ListItem>
        ))}
      </List>
      <Text variant="title-medium" level={2}>Registro</Text>
      <pre className="proto-log">{lines.join('\n') || 'Todavía nada'}</pre>
      <Button variant="tonal" onClick={() => setMails(MAILS)}>Restaurar los correos</Button>
    </Stack>
  )
}

function App() {
  const [hash, setHash] = useState(location.hash)
  useEffect(() => {
    const update = () => setHash(location.hash)
    addEventListener('hashchange', update)
    return () => removeEventListener('hashchange', update)
  }, [])
  const mail = /^#correo-(\d+)$/.exec(hash)
  return (
    <SnackbarHost>
      {mail ? (
        <Stack gap={200} style={{ padding: 16 }}>
          <Text variant="headline-small" level={1}>{MAILS[Number(mail[1])]?.name}</Text>
          <Text>Volvé con el gesto o el botón del navegador. Así queda una página "adelante", y se puede probar si deslizar una fila desde el borde la abre.</Text>
          <Button onClick={goBack}>Volver</Button>
        </Stack>
      ) : (
        <Inbox />
      )}
    </SnackbarHost>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
