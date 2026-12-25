import { createRef } from 'react'
import { describe, expect, test } from 'vitest'
import { page } from 'vitest/browser'
import {
  ChipAvatar,
  ChipLabel,
  InputChip,
  List,
  ListItem,
  ListItemCheckbox,
  ListItemHeadline,
  ListItemLeading,
  Search,
  SearchBar,
  SearchBarTrailing,
} from '../../index.ts'
import { StarIcon } from '../../icons/icons.tsx'
import { render, roleColor, style } from '../../test/render.tsx'
import { Avatar } from './Avatar.tsx'

const q = (c: HTMLElement, sel: string) => c.querySelector(sel) as HTMLElement
const box = (el: Element) => [el.getBoundingClientRect().width, el.getBoundingClientRect().height]
const PHOTO = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><rect width="8" height="8" fill="#f00"/></svg>')}`

// La captura del elemento, como píxeles: lo que de verdad pinta el navegador.
async function pixels(el: HTMLElement): Promise<number[]> {
  const { base64 } = await page.screenshot({ element: el, base64: true, save: true })
  const image = new Image()
  image.src = `data:image/png;base64,${base64}`
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = image.width
  canvas.height = image.height
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(image, 0, 0)
  return [...ctx.getImageData(0, 0, image.width, image.height).data]
}

describe('Avatar', () => {
  test.each([
    [24, 'label-small'],
    [32, 'label-large'],
    [40, 'title-medium'],
  ] as const)('de %i: círculo en primary-container e iniciales en %s', async (size, role) => {
    const c = await render(<Avatar size={size}>AR</Avatar>)
    const a = q(c, '.mk-avatar')
    expect(box(a)).toEqual([size, size])
    expect(style(a).backgroundColor).toBe(roleColor('primary-container'))
    const text = style(q(c, '.mk-avatar-content'))
    expect(text.color).toBe(roleColor('on-primary-container'))
    const root = style(document.documentElement)
    const token = root.getPropertyValue(`--md-sys-typescale-${role}-size`)
    expect(parseFloat(text.fontSize)).toBeCloseTo(parseFloat(token) * (token.includes('rem') ? parseFloat(root.fontSize) : 1), 1)
  })

  test('40 por defecto', async () => {
    const c = await render(<Avatar>AR</Avatar>)
    expect(box(q(c, '.mk-avatar'))).toEqual([40, 40])
  })

  test.each([
    ['ARG', 'AR'],
    ['A', 'A'],
    [' a r ', 'ar'],
    ['A\u0301lvaro', 'A\u0301l'],
    ['👩‍💻👨‍👩‍👧x', '👩‍💻👨‍👩‍👧'],
  ])('como máximo dos iniciales: %s', async (text, shown) => {
    const c = await render(<Avatar>{text}</Avatar>)
    expect(q(c, '.mk-avatar-content').textContent).toBe(shown)
  })

  test('sin contenido, el icono de persona; con un icono propio, ese', async () => {
    const c = await render(
      <>
        <Avatar className="none" />
        <Avatar className="empty">{''}</Avatar>
        <Avatar className="own"><StarIcon /></Avatar>
      </>,
    )
    const paths = (sel: string) => q(c, `${sel} svg`).innerHTML
    expect(paths('.none')).toBe(paths('.empty'))
    expect(paths('.own')).not.toBe(paths('.none'))
    expect(box(q(c, '.none svg'))).toEqual([24, 24])
  })

  test('la foto tapa las iniciales', async () => {
    const c = await render(<Avatar src={PHOTO} alt="Ana">AR</Avatar>)
    const a = q(c, '.mk-avatar')
    await expect
      .poll(async () => {
        const p = await pixels(a)
        const middle = (Math.floor(p.length / 4 / 2) + Math.floor(Math.sqrt(p.length / 4) / 2)) * 4
        return p.slice(middle, middle + 3)
      })
      .toEqual([255, 0, 0])
    expect(c.querySelector('img')).toBeNull()
  })

  // Un <img> que falla pinta su icono roto encima en Chrome y WebKit (ADR-0060).
  test('si la foto falla, se ve exactamente igual que sin foto', async () => {
    const plain = await pixels(q(await render(<Avatar>AR</Avatar>), '.mk-avatar'))
    const c = await render(<Avatar src="/no-existe.png" alt="">AR</Avatar>)
    await fetch('/no-existe.png').catch(() => undefined)
    await new Promise((r) => setTimeout(r, 300))
    expect(await pixels(q(c, '.mk-avatar'))).toEqual(plain)
  })

  test('la URL no puede salirse del url()', async () => {
    const src = 'https://x.test/a"), url("https://y.test/b\\'
    const c = await render(<Avatar src={src} />)
    const image = style(q(c, '.mk-avatar-photo')).backgroundImage
    expect(image.match(/url\(/g)).toHaveLength(2) // la de la función y la del texto escapado
    expect(style(q(c, '.mk-avatar-photo')).backgroundImage).not.toMatch(/[^\\]"\s*\)\s*,/)
  })

  test('decorativo sin nombre; con alt o label, una imagen con ese nombre', async () => {
    const c = await render(
      <>
        <Avatar className="plain">AR</Avatar>
        <Avatar className="empty" src={PHOTO} alt="" />
        <Avatar src={PHOTO} alt="Ana" />
        <Avatar label="Bruno">BD</Avatar>
        <Avatar alt="No" label="Carla">C</Avatar>
      </>,
    )
    expect(q(c, '.plain').getAttribute('aria-hidden')).toBe('true')
    expect(q(c, '.empty').getAttribute('aria-hidden')).toBe('true')
    for (const name of ['Ana', 'Bruno', 'Carla']) {
      await expect.element(page.getByRole('img', { name, exact: true })).toBeInTheDocument()
    }
    expect(c.querySelectorAll('[role="img"]')).toHaveLength(3)
  })

  test('las props nativas y ref llegan al <span>', async () => {
    const ref = createRef<HTMLSpanElement>()
    const c = await render(<Avatar ref={ref} id="ana" className="mine" style={{ inlineSize: 28, blockSize: 28 }}>AR</Avatar>)
    expect(ref.current).toBe(q(c, '#ana'))
    expect(ref.current?.className).toBe('mk-avatar mine')
    expect(box(ref.current!)).toEqual([28, 28])
  })

  test('dentro de la lista, el chip y la búsqueda toma el tamaño del círculo que ya existe', async () => {
    const c = await render(
      <>
        <List>
          <ListItem>
            <ListItemLeading variant="avatar" className="list"><Avatar size={24}>AR</Avatar></ListItemLeading>
            <ListItemHeadline>Ana</ListItemHeadline>
          </ListItem>
          <ListItem style={{ '--mk-list-item-avatar-size': '32px' } as React.CSSProperties}>
            <ListItemLeading variant="avatar" className="check">
              <ListItemCheckbox label="Elegir"><Avatar>AR</Avatar></ListItemCheckbox>
            </ListItemLeading>
            <ListItemHeadline>Ana</ListItemHeadline>
          </ListItem>
        </List>
        <InputChip removeOnly onRemove={() => {}}><ChipAvatar className="chip"><Avatar>AR</Avatar></ChipAvatar><ChipLabel>Ana</ChipLabel></InputChip>
        <Search><SearchBar aria-label="Buscar"><SearchBarTrailing className="search"><Avatar>AR</Avatar></SearchBarTrailing></SearchBar></Search>
      </>,
    )
    expect(box(q(c, '.list .mk-avatar'))).toEqual([40, 40])
    expect(box(q(c, '.check .mk-avatar'))).toEqual([32, 32])
    expect(box(q(c, '.chip .mk-avatar'))).toEqual([24, 24])
    expect(box(q(c, '.search .mk-avatar'))).toEqual([30, 30])
  })
})
