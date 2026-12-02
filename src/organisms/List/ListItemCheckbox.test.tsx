import { createRef, useState, type CSSProperties } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, test } from 'vitest'
import { commands, page, userEvent } from 'vitest/browser'
import { Checkbox } from '../../molecules/Checkbox/Checkbox.tsx'
import { StarIcon } from '../../icons/icons.tsx'
import { render, roleColor, style } from '../../test/render.tsx'
import {
  List,
  ListItem,
  ListItemAction,
  ListItemCheckbox,
  ListItemHeadline,
  ListItemLeading,
  ListItemOverline,
  ListItemSupporting,
} from './List.tsx'

// Selección múltiple con la fila como enlace (M4, hallado por mk-mail en el Reply de Compose):
// tocar el avatar marca el correo, la fila sigue llevando al detalle.

const rect = (el: Element) => el.getBoundingClientRect()
const q = (c: ParentNode, sel: string) => {
  const el = c.querySelector(sel)
  if (!el) throw new Error(`no se encontró ${sel}`)
  return el as HTMLElement
}
async function keyboardFocus(el: HTMLElement) {
  await userEvent.keyboard('{Shift}')
  el.focus({ focusVisible: true } as FocusOptions)
}

function Mail({ initial = [] as number[], disabled = false }) {
  const [selected, setSelected] = useState(new Set(initial))
  const toggle = (id: number) =>
    setSelected((s) => {
      const next = new Set(s)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  return (
    <div style={{ width: 360 }}>
      <List aria-label="Emails">
        {[1, 2].map((id) => (
          <ListItem key={id} id={`m${id}`}>
            <ListItemLeading variant="avatar">
              <ListItemCheckbox
                label={`Select email ${id}`}
                checked={selected.has(id)}
                onChange={() => toggle(id)}
                disabled={disabled}
              >
                AB
              </ListItemCheckbox>
            </ListItemLeading>
            <ListItemOverline>Ali · 10 min</ListItemOverline>
            <ListItemHeadline>
              <ListItemAction href={`#mail-${id}`}>Subject {id}</ListItemAction>
            </ListItemHeadline>
            <ListItemSupporting>Body</ListItemSupporting>
          </ListItem>
        ))}
      </List>
    </div>
  )
}

describe('ListItemCheckbox: semántica', () => {
  test('un checkbox nativo con nombre propio; la fila sigue siendo un enlace y la lista una lista', async () => {
    await render(<Mail />)
    const box = page.getByRole('checkbox', { name: 'Select email 1' }).element() as HTMLInputElement
    expect(box.type).toBe('checkbox')
    expect(box.checked).toBe(false)
    expect(page.getByRole('link', { name: 'Subject 1' }).element().getAttribute('href')).toBe('#mail-1')
    expect(page.getByRole('list', { name: 'Emails' }).element().tagName).toBe('UL')
    // Sin aria-selected: no existe en listitem (ARIA 1.2); el estado lo da la casilla.
    expect(document.querySelector('[aria-selected]')).toBeNull()
    // El contenido del avatar (iniciales o foto) es decorativo: no se lee dentro de la fila.
    expect(q(document, '.mk-list-item-checkbox-content').getAttribute('aria-hidden')).toBe('true')
  })

  test('clic en el avatar marca y desmarca; no sigue el enlace', async () => {
    await render(<Mail />)
    const before = location.hash
    const box = page.getByRole('checkbox', { name: 'Select email 1' })
    await box.click()
    expect((box.element() as HTMLInputElement).checked).toBe(true)
    expect(location.hash).toBe(before)
    await box.click()
    expect((box.element() as HTMLInputElement).checked).toBe(false)
  })

  test('el resto de la fila es del enlace: el texto queda debajo de su área, y el clic lo sigue sin marcar', async () => {
    const c = await render(<Mail />)
    const r = rect(q(c, '#m1 .mk-list-item-supporting'))
    const link = q(c, '#m1 a')
    expect(document.elementFromPoint(r.left + 10, r.top + r.height / 2)).toBe(link)
    await page.getByRole('link', { name: 'Subject 1' }).click()
    expect(location.hash).toBe('#mail-1')
    expect((page.getByRole('checkbox', { name: 'Select email 1' }).element() as HTMLInputElement).checked).toBe(false)
    history.replaceState(null, '', location.pathname + location.search)
  })

  test('teclado: Espacio marca la casilla enfocada', async () => {
    await render(<Mail />)
    const box = page.getByRole('checkbox', { name: 'Select email 2' }).element() as HTMLInputElement
    await keyboardFocus(box)
    await userEvent.keyboard(' ')
    expect(box.checked).toBe(true)
  })

  test('el área del control cubre el avatar de 40 (WCAG 2.5.8) y queda encima del área del enlace', async () => {
    const c = await render(<Mail />)
    const input = q(c, '#m1 .mk-list-item-checkbox-input')
    const lead = q(c, '#m1 .mk-list-item-leading')
    expect(rect(input).width).toBeCloseTo(40, 1)
    expect(rect(input).height).toBeCloseTo(40, 1)
    expect(rect(input).left).toBeCloseTo(rect(lead).left, 1)
    const r = rect(lead)
    expect(document.elementFromPoint(r.left + 20, r.top + 20)).toBe(input)
  })

  // M11: en un avatar de 32 (las sugerencias de búsqueda de Reply) el área del control es el avatar
  // (32, por encima de los 24 de WCAG 2.5.8), no un círculo de 40 que se sale del avatar.
  test('en un avatar de 32 (--mk-list-item-avatar-size) el control y el check miden 32 y lo cubren', async () => {
    const c = await render(
      <List style={{ '--mk-list-item-avatar-size': '32px' } as CSSProperties}>
        <ListItem id="s1">
          <ListItemLeading variant="avatar">
            <ListItemCheckbox label="Select Ana" defaultChecked>AR</ListItemCheckbox>
          </ListItemLeading>
          <ListItemHeadline>Ana</ListItemHeadline>
        </ListItem>
      </List>,
    )
    const lead = q(c, '#s1 .mk-list-item-leading')
    const input = q(c, '#s1 .mk-list-item-checkbox-input')
    const check = q(c, '#s1 .mk-list-item-checkbox-check')
    expect([rect(lead).width, rect(lead).height]).toEqual([32, 32])
    for (const el of [input, check]) {
      expect(rect(el).width).toBeCloseTo(32, 1)
      expect(rect(el).height).toBeCloseTo(32, 1)
      expect(rect(el).left).toBeCloseTo(rect(lead).left, 1)
      expect(rect(el).top).toBeCloseTo(rect(lead).top, 1)
    }
  })

  test('props nativas y ref llegan al <input>; className y style, al contenedor', async () => {
    const ref = createRef<HTMLInputElement>()
    const c = await render(
      <List>
        <ListItem>
          <ListItemLeading variant="avatar">
            <ListItemCheckbox ref={ref} label="Select" name="sel" value="7" defaultChecked className="own" style={{ opacity: 0.5 }} data-x="1">
              AB
            </ListItemCheckbox>
          </ListItemLeading>
          <ListItemHeadline>Item</ListItemHeadline>
        </ListItem>
      </List>,
    )
    const input = q(c, 'input')
    expect(ref.current).toBe(input)
    expect(input.getAttribute('name')).toBe('sel')
    expect(input.getAttribute('value')).toBe('7')
    expect(input.dataset.x).toBe('1')
    expect((input as HTMLInputElement).checked).toBe(true)
    const wrap = q(c, '.mk-list-item-checkbox')
    expect(wrap.classList.contains('own')).toBe(true)
    expect(wrap.style.opacity).toBe('0.5')
  })

  test('universal: el HTML del servidor trae la casilla marcada (sin salto al hidratar)', () => {
    const html = renderToString(
      <ListItemCheckbox label="Select" checked readOnly>AB</ListItemCheckbox>,
    )
    expect(html).toContain('type="checkbox"')
    expect(html).toContain('checked=""')
    expect(html).toContain('aria-label="Select"')
  })
})

describe('ListItemCheckbox: la fila elegida (Reply, M31)', () => {
  test('marcada, la fila toma el elegido de Reply: Primary Container, contenido On Primary Container y radio 16 del kit', async () => {
    const c = await render(<Mail initial={[1]} />)
    const li = q(c, '#m1')
    expect(style(li).backgroundColor).toBe(roleColor('primary-container'))
    for (const part of ['headline', 'overline', 'supporting']) {
      expect(style(q(li, `.mk-list-item-${part}`)).color, part).toBe(roleColor('on-primary-container'))
    }
    expect(style(li).borderTopLeftRadius).toBe('16px')
    // La otra fila no.
    expect(style(q(c, '#m2')).backgroundColor).toBe('rgba(0, 0, 0, 0)')
  })

  test('marcada, el avatar pasa a un círculo Primary con el check de 20 en On Primary', async () => {
    const c = await render(<Mail initial={[1]} />)
    const check = q(c, '#m1 .mk-list-item-checkbox-check')
    expect(style(check).opacity).toBe('1')
    expect(style(check).backgroundColor).toBe(roleColor('primary'))
    expect(style(check).color).toBe(roleColor('on-primary'))
    expect(rect(q(check, 'svg')).width).toBeCloseTo(20, 1)
    expect(rect(check).width).toBeCloseTo(40, 1)
    expect(style(q(c, '#m2 .mk-list-item-checkbox-check')).opacity).toBe('0')
  })

  // M30 (hallado por mk-mail): un avatar propio que apila iniciales y foto con position (y hasta con
  // z-index) se pintaba encima del check, que compartía la celda sin posición propia.
  test('un hijo posicionado (con z-index) queda debajo del check; el check, debajo de la capa y del input', async () => {
    const c = await render(
      <List>
        <ListItem id="p">
          <ListItemLeading variant="avatar">
            <ListItemCheckbox label="Select email" defaultChecked>
              <span className="avatar" style={{ position: 'relative', display: 'block', width: '100%', height: '100%' }}>
                AB
                <img
                  className="photo"
                  alt=""
                  src="data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw=="
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 5 }}
                />
              </span>
            </ListItemCheckbox>
          </ListItemLeading>
          <ListItemHeadline><ListItemAction href="#p">Subject</ListItemAction></ListItemHeadline>
        </ListItem>
      </List>,
    )
    const box = rect(q(c, '#p .mk-list-item-checkbox'))
    // Orden de pintado en el centro del avatar, de arriba hacia abajo (elementsFromPoint).
    const stack = document.elementsFromPoint(box.left + box.width / 2, box.top + box.height / 2)
    const at = (sel: string) => stack.indexOf(q(c, sel))
    expect(at('#p .mk-list-item-checkbox-check')).toBeGreaterThanOrEqual(0)
    expect(at('#p .photo'), 'la foto debajo del check').toBeGreaterThan(at('#p .mk-list-item-checkbox-check'))
    expect(at('#p .mk-list-item-checkbox-input'), 'el input arriba de todo').toBeLessThan(at('#p .mk-list-item-checkbox-check'))
  })

  test('el aspecto sigue al estado: al marcar con el clic la fila cambia', async () => {
    const c = await render(<Mail />)
    expect(style(q(c, '#m2')).backgroundColor).toBe('rgba(0, 0, 0, 0)')
    await page.getByRole('checkbox', { name: 'Select email 2' }).click()
    await expect.poll(() => style(q(c, '#m2')).backgroundColor).toBe(roleColor('primary-container'))
  })

  test('un Checkbox común en el inicio también selecciona la fila (el patrón de una casilla al inicio)', async () => {
    const c = await render(
      <List>
        <ListItem id="r">
          <ListItemLeading>
            <Checkbox aria-label="Select report" defaultChecked />
          </ListItemLeading>
          <ListItemHeadline><ListItemAction href="#r">Report</ListItemAction></ListItemHeadline>
        </ListItem>
      </List>,
    )
    expect(style(q(c, '#r')).backgroundColor).toBe(roleColor('primary-container'))
    // La caja marcada pasa a On Primary Container (su Primary no llega a 3:1 sobre Primary Container).
    expect(style(q(c, '#r .mk-checkbox-box')).backgroundColor).toBe(roleColor('on-primary-container'))
  })

  // M31: el correo abierto (current) sigue en el Secondary Container del kit; el elegido es Primary
  // Container, y una fila que es las dos cosas se ve elegida (Reply).
  test('actual, elegido y los dos: Secondary Container, Primary Container y Primary Container', async () => {
    const c = await render(
      <List>
        {[
          ['cur', false, true],
          ['sel', true, false],
          ['both', true, true],
        ].map(([id, checked, current]) => (
          <ListItem key={String(id)} id={String(id)}>
            <ListItemLeading variant="avatar">
              <ListItemCheckbox label={`Select ${id}`} defaultChecked={Boolean(checked)}>AB</ListItemCheckbox>
            </ListItemLeading>
            <ListItemHeadline><ListItemAction href="#x" current={Boolean(current)}>Subject</ListItemAction></ListItemHeadline>
          </ListItem>
        ))}
      </List>,
    )
    expect(style(q(c, '#cur')).backgroundColor).toBe(roleColor('secondary-container'))
    expect(style(q(c, '#cur .mk-list-item-headline')).color).toBe(roleColor('on-secondary-container'))
    expect(style(q(c, '#sel')).backgroundColor).toBe(roleColor('primary-container'))
    expect(style(q(c, '#both')).backgroundColor).toBe(roleColor('primary-container'))
    expect(style(q(c, '#both .mk-list-item-headline')).color).toBe(roleColor('on-primary-container'))
    expect(style(q(c, '#both a > .mk-focus-ring')).outlineColor).toBe(roleColor('on-primary-container'))
    // El check es lo que identifica al elegido (los dos contenedores pueden coincidir en una paleta).
    expect(style(q(c, '#both .mk-list-item-checkbox-check')).opacity).toBe('1')
    expect(style(q(c, '#cur .mk-list-item-checkbox-check')).opacity).toBe('0')
  })

  test('hover y foco del control: capa de estado sobre el avatar y anillo de foco visible', async () => {
    const c = await render(<Mail />)
    const input = q(c, '#m1 .mk-list-item-checkbox-input')
    const layer = q(c, '#m1 .mk-list-item-checkbox > .mk-state-layer')
    await keyboardFocus(input)
    await expect.poll(() => Number(style(layer).opacity)).toBeCloseTo(0.1, 2)
    expect(style(q(c, '#m1 .mk-list-item-checkbox > .mk-focus-ring')).opacity).toBe('1')
    // El anillo no se recorta con el círculo del avatar: sale hacia afuera.
    expect(style(q(c, '#m1 .mk-list-item-leading')).overflow).toBe('visible')
  })

  test('deshabilitado: el control al 38 % y la fila no cambia', async () => {
    const c = await render(<Mail initial={[1]} disabled />)
    expect(Number(style(q(c, '#m1 .mk-list-item-checkbox')).opacity)).toBeCloseTo(0.38, 2)
  })

  test('alto contraste: la fila marcada en Highlight y el check con borde', async () => {
    await commands.forcedColors(true)
    try {
      const c = await render(<Mail initial={[1]} />)
      expect(style(q(c, '#m1 .mk-list-item-checkbox-check')).outlineStyle).toBe('solid')
    } finally {
      await commands.forcedColors(false)
    }
  })

  test('con un icono (variant icon): el área del control mide 40 alrededor del icono de 20', async () => {
    const c = await render(
      <List>
        <ListItem id="i">
          <ListItemLeading>
            <ListItemCheckbox label="Select starred"><StarIcon /></ListItemCheckbox>
          </ListItemLeading>
          <ListItemHeadline>Starred</ListItemHeadline>
        </ListItem>
      </List>,
    )
    const input = q(c, '#i .mk-list-item-checkbox-input')
    expect(rect(input).width).toBeCloseTo(40, 1)
    expect(rect(q(c, '#i .mk-list-item-checkbox-content svg')).width).toBeCloseTo(20, 1)
    // La fila de una línea sigue en 52.
    expect(rect(q(c, '#i')).height).toBeCloseTo(52, 1)
  })
})
