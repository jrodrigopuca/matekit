import { createRef, type ReactNode } from 'react'
import { describe, expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { StarIcon } from '../../icons/icons.tsx'
import { IconButton } from '../../molecules/IconButton/IconButton.tsx'
import { RadioButton } from '../../molecules/RadioButton/RadioButton.tsx'
import { Switch } from '../../molecules/Switch/Switch.tsx'
import { render, style } from '../../test/render.tsx'
import { Menu, MenuContent, MenuItem, MenuTrigger } from '../Menu/Menu.tsx'
import {
  List,
  ListItem,
  ListItemAction,
  ListItemCheckbox,
  ListItemDetails,
  ListItemHeadline,
  ListItemLeading,
  ListItemSummary,
  ListItemTrailing,
  type ListProps,
} from './List.tsx'

// Se entra con .focus(): WebKit en macOS no lleva el foco a enlaces ni botones con Tab (ajuste del sistema).
const enter = (c: ParentNode, id: string) => (c.querySelector(`#${id}`) as HTMLElement).focus()
const focused = () => document.activeElement?.id
async function press(...keys: string[]) {
  const seen: (string | undefined)[] = []
  for (const key of keys) {
    await userEvent.keyboard(`{Arrow${key}}`)
    seen.push(focused())
  }
  return seen
}

const Row = ({ n, text = `Mail ${n}` }: { n: number; text?: string }) => (
  <ListItem>
    <ListItemLeading variant="avatar"><ListItemCheckbox id={`c${n}`} label={`Elegir ${n}`}>A</ListItemCheckbox></ListItemLeading>
    <ListItemHeadline><ListItemAction id={`a${n}`} href="#x">{text}</ListItemAction></ListItemHeadline>
    <ListItemTrailing><IconButton id={`s${n}`} label={`Destacar ${n}`}><StarIcon /></IconButton></ListItemTrailing>
  </ListItem>
)
const Inbox = ({ children, ...props }: Partial<ListProps> & { children?: ReactNode }) => (
  <List {...(props as ListProps)} aria-label="Correos">
    <Row n={1} />
    <Row n={2} text="Un asunto bastante más largo" />
    <Row n={3} text="Hola" />
    {children}
  </List>
)

describe('List arrowKeys', () => {
  test.each(['standard', 'segmented'] as const)('%s: arriba y abajo van al mismo control de la fila vecina, sin vuelta', async (variant) => {
    const c = await render(<Inbox arrowKeys variant={variant} />)
    enter(c, 'a1')
    expect(await press('Down', 'Down', 'Down', 'Up')).toEqual(['a2', 'a3', 'a3', 'a2'])
    enter(c, 's1')
    expect(await press('Up', 'Down', 'Down')).toEqual(['s1', 's2', 's3'])
    enter(c, 'c3')
    expect(await press('Up', 'Up')).toEqual(['c2', 'c1'])
  })

  test('izquierda y derecha recorren la fila, sin pasar a otra; en RTL, invertidas', async () => {
    const c = await render(<Inbox arrowKeys />)
    enter(c, 'c1')
    expect(await press('Right', 'Right', 'Right', 'Left', 'Left', 'Left')).toEqual(['a1', 's1', 's1', 'a1', 'c1', 'c1'])
  })

  test('RTL: izquierda avanza y la columna se conserva', async () => {
    const c = await render(<div dir="rtl"><Inbox arrowKeys /></div>)
    enter(c, 'c1')
    expect(await press('Left', 'Down', 'Down', 'Left', 'Right')).toEqual(['a1', 'a2', 'a3', 's3', 'a3'])
  })

  test('el foco se ve, y en el extremo o con un modificador la tecla queda para el navegador', async () => {
    const onKeyDown = vi.fn()
    const prevented: boolean[] = []
    const c = await render(<div onKeyDown={(e) => prevented.push(e.defaultPrevented)}><Inbox arrowKeys onKeyDown={onKeyDown} /></div>)
    enter(c, 'a2')
    await press('Down')
    expect(document.activeElement?.matches(':focus-visible')).toBe(true)
    await expect.poll(() => style(document.activeElement!.querySelector('.mk-focus-ring')!).opacity).toBe('1')
    await press('Down')
    expect(prevented).toEqual([true, false])
    expect(onKeyDown).toHaveBeenCalledTimes(2)
    enter(c, 'a2')
    await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}')
    expect(focused()).toBe('a2')
  })

  test('la fila enfocada queda entera a la vista, no solo el texto del enlace', async () => {
    const c = await render(
      <div id="caja" style={{ height: 150, overflow: 'auto' }}>
        <Inbox arrowKeys><Row n={4} /><Row n={5} /></Inbox>
      </div>,
    )
    const caja = c.querySelector('#caja')!
    const inside = () => {
      const row = document.activeElement!.closest('li')!.getBoundingClientRect()
      const box = caja.getBoundingClientRect()
      return row.top >= box.top - 0.5 && row.bottom <= box.bottom + 0.5
    }
    enter(c, 'a1')
    for (const key of ['Down', 'Down', 'Down', 'Down', 'Up', 'Up', 'Up', 'Up']) {
      await press(key)
      expect([focused(), inside()]).toEqual([focused(), true])
    }
    expect(focused()).toBe('a1')
  })

  test('sin la prop no hay flechas; con ella, cada control sigue siendo una parada de Tab', async () => {
    const c = await render(<><Inbox /><div id="con"><List arrowKeys><Row n={9} /></List></div></>)
    enter(c, 'a1')
    expect(await press('Down', 'Right')).toEqual(['a1', 'a1'])
    expect([...c.querySelectorAll<HTMLElement>('#con :is(a, button, input)')].map((el) => el.tabIndex)).toEqual([0, 0, 0])
  })

  test('el onKeyDown de la app puede cancelar la tecla; ref y className llegan al <ul>', async () => {
    const ref = createRef<HTMLUListElement>()
    const c = await render(<Inbox arrowKeys ref={ref} className="x" onKeyDown={(e) => e.preventDefault()} />)
    expect(ref.current).toBe(c.querySelector('ul.mk-list.x'))
    enter(c, 'a1')
    expect(await press('Down')).toEqual(['a1'])
  })

  test('saltea las filas sin controles, lo deshabilitado y lo oculto', async () => {
    const c = await render(
      <List arrowKeys>
        <ListItem><ListItemHeadline><ListItemAction id="u">Uno</ListItemAction></ListItemHeadline></ListItem>
        <ListItem><ListItemHeadline>Solo texto</ListItemHeadline></ListItem>
        <ListItem><ListItemHeadline><ListItemAction id="d" disabled>Dos</ListItemAction></ListItemHeadline></ListItem>
        <ListItem hidden><ListItemHeadline><ListItemAction id="h">Tres</ListItemAction></ListItemHeadline></ListItem>
        <ListItem inert><ListItemHeadline><ListItemAction id="i">Cuatro</ListItemAction></ListItemHeadline></ListItem>
        <ListItem><Switch id="w"><ListItemHeadline>Cinco</ListItemHeadline></Switch></ListItem>
      </List>,
    )
    enter(c, 'u')
    expect(await press('Down', 'Up')).toEqual(['w', 'u'])
  })

  test('acordeón: abierto, los controles de su contenido van entre su fila y la siguiente; la lista anidada es aparte', async () => {
    const c = await render(
      <List arrowKeys>
        <ListItem>
          <ListItemDetails>
            <ListItemSummary id="sum"><ListItemHeadline>Más</ListItemHeadline></ListItemSummary>
            <div><button id="b1">Uno</button> <button id="b2">Dos</button></div>
            <div><button id="b3">Tres</button></div>
            <List><ListItem><ListItemHeadline><ListItemAction id="n">Anidada</ListItemAction></ListItemHeadline></ListItem></List>
          </ListItemDetails>
        </ListItem>
        <Row n={1} />
      </List>,
    )
    enter(c, 'sum')
    expect(await press('Down')).toEqual(['c1'])
    c.querySelector('details')!.open = true
    enter(c, 'sum')
    expect(await press('Down', 'Right', 'Down', 'Down', 'Up', 'Up', 'Up')).toEqual(['b1', 'b2', 'b3', 'c1', 'b3', 'b1', 'sum'])
    enter(c, 'n')
    expect(await press('Down')).toEqual(['n'])
  })

  test('lo que ya usa las flechas las conserva: radio, campo y menú', async () => {
    const c = await render(
      <List arrowKeys>
        <ListItem><RadioButton id="r1" name="g" value="1" defaultChecked><ListItemHeadline>Uno</ListItemHeadline></RadioButton></ListItem>
        <ListItem><ListItemHeadline><ListItemAction id="m">Medio</ListItemAction></ListItemHeadline></ListItem>
        <ListItem><RadioButton id="r2" name="g" value="2"><ListItemHeadline>Dos</ListItemHeadline></RadioButton></ListItem>
        <ListItem><ListItemHeadline><input id="t" aria-label="Nombre" /></ListItemHeadline></ListItem>
        <ListItem>
          <ListItemHeadline>
            <Menu>
              <MenuTrigger><button id="mt">Opciones</button></MenuTrigger>
              <MenuContent><MenuItem id="i1">Uno</MenuItem><MenuItem id="i2">Dos</MenuItem></MenuContent>
            </Menu>
          </ListItemHeadline>
        </ListItem>
        <Row n={1} />
      </List>,
    )
    enter(c, 'r1')
    expect(await press('Down')).toEqual(['r2'])
    expect((c.querySelector('#r2') as HTMLInputElement).checked).toBe(true)
    enter(c, 't')
    expect(await press('Down')).toEqual(['t'])
    enter(c, 'mt')
    await userEvent.keyboard('{ArrowDown}')
    await expect.poll(focused).toBe('i1')
    expect(await press('Down', 'Right')).toEqual(['i2', 'i2'])
  })
})
