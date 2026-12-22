import { describe, expect, test } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import type { ReactNode } from 'react'
import {
  AssistChip,
  Button,
  ButtonGroup,
  ChipGroup,
  IconButton,
  StarIcon,
  Tab,
  TabList,
  Tabs,
  TextField,
  TextFieldInput,
  TextFieldLabel,
  Toolbar,
} from '../index.ts'
import { render } from '../test/render.tsx'

// El foco itinerante solo cuenta las paradas que se pueden enfocar. Si la parada de Tab queda en una
// que no se puede, Tab saltea el grupo entero. Se mira `tabIndex` y no el Tab de WebKit en macOS, que
// no lleva el foco a los botones (docs/motores.md).

const Action = ({ name, hidden }: { name: string; hidden?: boolean }) => (
  <IconButton label={name} hidden={hidden}>
    <StarIcon />
  </IconButton>
)
const named = (name: string) => document.querySelector<HTMLElement>(`[aria-label="${name}"]`)!
/** Los nombres de las paradas de Tab de la barra. */
const entries = () =>
  [...document.querySelectorAll<HTMLElement>('.mk-toolbar .mk-icon-button')]
    .filter((el) => el.tabIndex === 0)
    .map((el) => el.getAttribute('aria-label'))

/** El ResizeObserver avisa una vez al empezar a observar: sin esperarlo, taparía a los otros avisos. */
const settled = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r))))

const UNREACHABLE: [string, ReactNode][] = [
  ['un contenedor inert', <div inert key="a"><Action name="A" /></div>],
  ['un contenedor hidden', <div hidden key="a"><Action name="A" /></div>],
  ['hidden propio', <Action name="A" hidden key="a" />],
  ['display: none', <div style={{ display: 'none' }} key="a"><Action name="A" /></div>],
  ['visibility: hidden', <div style={{ visibility: 'hidden' }} key="a"><Action name="A" /></div>],
]

describe('paradas que no se pueden enfocar', () => {
  test.each(UNREACHABLE)('Toolbar, %s: la entrada es la primera disponible y las flechas la saltean', async (_, first) => {
    await render(<Toolbar label="Actions">{first}<Action name="B" /><Action name="C" /></Toolbar>)
    expect(entries()).toEqual(['B'])
    named('C').focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(named('B'))
    await userEvent.keyboard('{ArrowLeft}')
    expect(document.activeElement).toBe(named('C'))
    await userEvent.keyboard('{Home}')
    expect(document.activeElement).toBe(named('B'))
  })

  test.each(['inert', 'hidden'])('Toolbar montada: %s que se pone y se saca del contenedor', async (attribute) => {
    await render(<Toolbar label="Actions"><div id="box"><Action name="A" /></div><Action name="B" /></Toolbar>)
    await settled()
    expect(entries()).toEqual(['A'])
    const box = document.getElementById('box')!
    box.setAttribute(attribute, '')
    await expect.poll(entries).toEqual(['B'])
    box.removeAttribute(attribute)
    await expect.poll(() => entries().length).toBe(1)
    // La acción vuelve a ser alcanzable con las flechas.
    named('B').focus()
    await userEvent.keyboard('{ArrowLeft}')
    expect(document.activeElement).toBe(named('A'))
  })

  test('un cambio por CSS (una media query): al cambiar el tamaño del grupo', async () => {
    const { innerWidth, innerHeight } = window
    try {
      await render(
        <>
          <style>{'@media (max-width: 380px) { #box { display: none } }'}</style>
          <Toolbar label="Actions"><div id="box"><Action name="A" /></div><Action name="B" /></Toolbar>
        </>,
      )
      expect(entries()).toEqual(['A'])
      await page.viewport(340, 800)
      await expect.poll(entries).toEqual(['B'])
    } finally {
      await page.viewport(innerWidth, innerHeight)
    }
  })

  test('un cambio por CSS que no toca el tamaño ni un atributo del grupo: al presionar Tab', async () => {
    await render(
      <div id="outside">
        <style>{'.off #box { visibility: hidden }'}</style>
        <button type="button">Before</button>
        <Toolbar label="Actions"><div id="box"><Action name="A" /></div><Action name="B" /></Toolbar>
      </div>,
    )
    await settled()
    document.querySelector<HTMLElement>('#outside > button')!.focus()
    document.getElementById('outside')!.classList.add('off')
    await settled()
    expect(entries()).toEqual(['A'])
    await userEvent.tab()
    expect(entries()).toEqual(['B'])
  })

  test('cada tramo con acciones disponibles conserva su entrada; un campo oculto no corta', async () => {
    const field = (
      <TextField>
        <TextFieldLabel>Message</TextFieldLabel>
        <TextFieldInput />
      </TextField>
    )
    await render(
      <Toolbar label="Actions">
        <div inert><Action name="A" /></div>
        <Action name="B" />
        {field}
        <div hidden><Action name="C" /></div>
        <Action name="D" />
      </Toolbar>,
    )
    expect(entries()).toEqual(['B', 'D'])
    await render(<Toolbar label="Actions"><Action name="B" /><div hidden>{field}</div><Action name="D" /></Toolbar>)
    expect(entries()).toEqual(['B'])
  })

  test('aria-disabled sigue siendo parada (APG)', async () => {
    await render(
      <Toolbar label="Actions">
        <IconButton label="A" aria-disabled="true"><StarIcon /></IconButton>
        <Action name="B" />
      </Toolbar>,
    )
    expect(entries()).toEqual(['A'])
  })

  test('un grupo entero que no se ve conserva su entrada, y al mostrarse saltea la oculta', async () => {
    await render(
      <div id="outside" hidden>
        <Toolbar label="Actions"><div hidden><Action name="A" /></div><Action name="B" /></Toolbar>
      </div>,
    )
    expect(entries()).toHaveLength(1)
    document.getElementById('outside')!.hidden = false
    await expect.poll(entries).toEqual(['B'])
  })

  test('un grupo inerte por fuera o en su raíz conserva su entrada', async () => {
    const actions = (
      <>
        <div inert><Action name="A" /></div>
        <Action name="B" />
      </>
    )
    await render(<div inert><Toolbar label="Actions">{actions}</Toolbar></div>)
    expect(entries()).toEqual(['B'])
    await render(<Toolbar label="Actions" inert>{actions}</Toolbar>)
    await settled()
    expect(entries()).toEqual(['B'])
  })

  test('ChipGroup, ButtonGroup y Tabs también', async () => {
    await render(
      <>
        <ChipGroup aria-label="Chips"><AssistChip hidden>C1</AssistChip><AssistChip>C2</AssistChip></ChipGroup>
        <ButtonGroup aria-label="Buttons"><Button hidden>B1</Button><Button>B2</Button></ButtonGroup>
        <Tabs defaultValue="t1">
          <TabList aria-label="Tabs"><Tab value="t1" hidden>T1</Tab><Tab value="t2">T2</Tab></TabList>
        </Tabs>
      </>,
    )
    const inOrder = [...document.querySelectorAll<HTMLElement>('button')].map((el) => [el.textContent, el.tabIndex])
    expect(inOrder).toEqual([['C1', -1], ['C2', 0], ['B1', -1], ['B2', 0], ['T1', -1], ['T2', 0]])
  })
})
