// Un elemento que llega como `React.lazy` (hallazgo 49 de mk-mail). Desde un Server Component, en una navegación
// del cliente, React puede entregar un elemento envuelto en un nodo `lazy` si lo que necesita todavía no está
// listo. React lo dibuja igual que al elemento, pero `isValidElement` da falso: los componentes que clonan un hijo
// o el elemento de `render` tienen que resolverlo antes.
//
// Acá el nodo es un `React.lazy` cuya promesa resuelve a un elemento (no a un componente): el mismo `$$typeof`, y
// pasa por los dos estados, pendiente (suspende) y resuelto.

import { lazy, startTransition, Suspense, useState, type ReactElement, type ReactNode } from 'react'
import { expect, test } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import {
  Button,
  Card,
  IconButton,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  MoreVertIcon,
  PaneScaffold,
  RichTooltip,
  RichTooltipContent,
  RichTooltipSupporting,
  RichTooltipTrigger,
  Stack,
  Tooltip,
} from '../index.ts'
import { assertRenderElement } from '../internal/interactive.tsx'
import { PaneElement } from '../organisms/PaneScaffold/PaneElement.tsx'
import { render } from './render.tsx'

const lazyElement = <P,>(element: ReactElement<P>) =>
  lazy(() => Promise.resolve({ default: element }) as never) as unknown as ReactElement<P>

const suspended = (ui: ReactNode) => <Suspense fallback="loading">{ui}</Suspense>

test('Tooltip: el hijo lazy es el disparador, con su nombre', async () => {
  await render(suspended(<Tooltip>{lazyElement(<IconButton label="Edit"><MoreVertIcon /></IconButton>)}</Tooltip>))
  await expect.element(page.getByRole('button', { name: 'Edit' })).toBeVisible()
  expect(document.querySelector('.mk-plain-tooltip')!.textContent).toBe('Edit')
})

test('MenuTrigger: el hijo lazy abre el menú', async () => {
  await render(
    suspended(
      <Menu>
        <MenuTrigger>{lazyElement(<Button>Sort</Button>)}</MenuTrigger>
        <MenuContent>
          <MenuItem>Name</MenuItem>
        </MenuContent>
      </Menu>,
    ),
  )
  const trigger = page.getByRole('button', { name: 'Sort' })
  await expect.element(trigger).toHaveAttribute('aria-haspopup', 'menu')
  await userEvent.click(trigger)
  await expect.element(page.getByRole('menuitem', { name: 'Name' })).toBeVisible()
})

test('MenuTrigger con un Tooltip y un botón, los dos lazy', async () => {
  await render(
    suspended(
      <Menu>
        <MenuTrigger>
          {lazyElement(<Tooltip>{lazyElement(<IconButton label="More"><MoreVertIcon /></IconButton>)}</Tooltip>)}
        </MenuTrigger>
        <MenuContent>
          <MenuItem>Name</MenuItem>
        </MenuContent>
      </Menu>,
    ),
  )
  await expect.element(page.getByRole('button', { name: 'More' })).toHaveAttribute('aria-haspopup', 'menu')
})

test('RichTooltipTrigger: el hijo lazy queda descrito por el tooltip', async () => {
  await render(
    suspended(
      <RichTooltip>
        <RichTooltipTrigger>{lazyElement(<Button>Info</Button>)}</RichTooltipTrigger>
        <RichTooltipContent>
          <RichTooltipSupporting>Details</RichTooltipSupporting>
        </RichTooltipContent>
      </RichTooltip>,
    ),
  )
  await expect.element(page.getByRole('button', { name: 'Info' })).toHaveAttribute('aria-describedby')
})

test('render: un elemento lazy en un control y en una pieza de disposición', async () => {
  await render(
    suspended(
      <Stack render={lazyElement(<nav aria-label="Places" className="own" />)}>
        <Button render={lazyElement(<a href="#home" className="link" />)}>Home</Button>
        <Card render={lazyElement(<article aria-label="Note" />)}>Text</Card>
      </Stack>,
    ),
  )
  await expect.element(page.getByRole('navigation', { name: 'Places' })).toHaveClass('mk-stack', 'own')
  await expect.element(page.getByRole('link', { name: 'Home' })).toHaveClass('mk-button', 'link')
  await expect.element(page.getByRole('article', { name: 'Note' })).toHaveClass('mk-card')
})

test('Pane: el panel actual es el main aunque su elemento llegue lazy', async () => {
  // Lo que recibe la parte cliente cuando `Pane` se dibuja en un Server Component: su elemento ya armado.
  await render(
    suspended(
      <PaneScaffold pane="list">
        <PaneElement name="list">{lazyElement(<section aria-label="Emails" className="mk-pane" data-pane="list" />)}</PaneElement>
      </PaneScaffold>,
    ),
  )
  await expect.element(page.getByRole('main', { name: 'Emails' })).toBeInTheDocument()
})

test('el disparador conserva su nodo si en un render llega lazy y en otro no', async () => {
  const element = <IconButton label="Edit"><MoreVertIcon /></IconButton>
  const asLazy = lazyElement(element)
  function App() {
    const [isLazy, setLazy] = useState(false)
    return (
      <>
        <Tooltip>{isLazy ? asLazy : element}</Tooltip>
        <button type="button" onClick={() => startTransition(() => setLazy(true))}>{isLazy ? 'lazy' : 'plain'}</button>
      </>
    )
  }
  await render(suspended(<App />))
  const before = document.querySelector('.mk-icon-button')
  await userEvent.click(page.getByRole('button', { name: 'plain' }))
  await expect.element(page.getByRole('button', { name: 'lazy' })).toBeVisible()
  expect(before).not.toBeNull()
  expect(document.querySelector('.mk-icon-button')).toBe(before)
})

test('un lazy sin un elemento adentro da el error de siempre', () => {
  const node = lazyElement(['a', 'b'] as never) as unknown as { _init: (p: unknown) => unknown; _payload: unknown }
  const resolved = { ...node, _init: () => ['a', 'b'] }
  expect(() => assertRenderElement('Button', resolved)).toThrow(expect.objectContaining({ code: 'MK_RENDER_NOT_ELEMENT' }))
})
