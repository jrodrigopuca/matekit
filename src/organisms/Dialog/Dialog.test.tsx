import { createRef, useState } from 'react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { commands, page, userEvent } from 'vitest/browser'
import { Dialog, DialogClose, DialogHeadline, DialogSupporting, type DialogCloseReason, type DialogProps } from './Dialog.tsx'
import { DialogActions, DialogContent, DialogHeader, DialogIcon } from './DialogSlots.tsx'
import { Button } from '../../molecules/Button/Button.tsx'
import { TextField, TextFieldInput, TextFieldLabel, TextFieldTextarea } from '../../molecules/TextField/TextField.tsx'
import { DeleteIcon } from '../../icons/icons.tsx'
import { render, roleColor, style, withMotion } from '../../test/render.tsx'
import { hydrate } from '../../test/hydrate.tsx'
import { dialogStrings } from './strings.ts'
import { CANCEL_WAYS, cancelExit, entered, withTransitions } from '../../test/exit.ts'

const q = <T extends Element = HTMLElement>(c: ParentNode, sel: string) => c.querySelector(sel) as T
const dialog = (c: ParentNode) => q<HTMLDialogElement>(c, '.mk-dialog')
const headline = (c: ParentNode) => q(c, '.mk-dialog-headline')
const content = (c: ParentNode) => q(c, '.mk-dialog-content')
const supporting = (c: ParentNode) => q(c, '.mk-dialog-supporting')
const actions = (c: ParentNode) => q(c, '.mk-dialog-actions')
const icon = (c: ParentNode) => q(c, '.mk-dialog-icon')
const buttons = (c: ParentNode) => [...actions(c).querySelectorAll<HTMLButtonElement>('button')]
const px = (n: number) => `${n}px`
const rect = (el: Element) => el.getBoundingClientRect()

/** Valor calculado de una propiedad con un token (los de tipografía están en rem). */
function token(property: 'fontSize' | 'lineHeight', name: string): string {
  const probe = document.createElement('span')
  probe.style[property] = `var(${name})`
  document.body.append(probe)
  const value = getComputedStyle(probe)[property]
  probe.remove()
  return value
}

/** Fondo del ::backdrop. Su transición no la apaga el estilo de las pruebas: esperar con poll. */
const backdrop = (c: ParentNode) => getComputedStyle(dialog(c), '::backdrop').backgroundColor

/** Clic desde el código: con el diálogo modal, el resto de la página es inerte al puntero. */
const clickFromCode = (c: ParentNode, sel: string) => q<HTMLButtonElement>(c, sel).click()

/** Color de un rol mezclado con transparente, como lo devuelve getComputedStyle. */
function mixColor(role: string, percent: number): string {
  const probe = document.createElement('span')
  probe.style.color = `color-mix(in srgb, var(--md-sys-color-${role}) ${percent}%, transparent)`
  document.body.append(probe)
  const value = getComputedStyle(probe).color
  probe.remove()
  return value
}

/** Posición de un elemento respecto del borde superior izquierdo del diálogo. */
const at = (c: ParentNode, el: Element) => {
  const d = dialog(c).getBoundingClientRect()
  const r = el.getBoundingClientRect()
  return { x: r.left - d.left, y: r.top - d.top, right: d.right - r.right, bottom: d.bottom - r.bottom, width: r.width, height: r.height }
}

/** Clic en el fondo (::backdrop): fuera de la caja del diálogo, en la esquina de la ventana. */
async function clickScrim(c: ParentNode) {
  const r = dialog(c).getBoundingClientRect()
  await userEvent.click(dialog(c), { position: { x: -r.left + 4, y: -r.top + 4 } })
}

type HarnessProps = Omit<DialogProps, 'open' | 'onClose'> & {
  initialOpen?: boolean
  /** Si es true, el padre no cambia `open` al recibir onClose. */
  ignoreClose?: boolean
  onCloseSpy?: (reason: DialogCloseReason) => void
  withIcon?: boolean
  long?: boolean
}

function Harness({ initialOpen = false, ignoreClose = false, onCloseSpy, withIcon = false, long = false, ...props }: HarnessProps) {
  const [open, setOpen] = useState(initialOpen)
  return (
    <>
      <button id="opener" onClick={() => setOpen(true)}>Abrir</button>
      <button id="toggle-off" onClick={() => setOpen(false)}>Cerrar desde afuera</button>
      <Dialog
        {...props}
        open={open}
        onClose={(reason) => {
          onCloseSpy?.(reason)
          if (!ignoreClose) setOpen(false)
        }}
      >
        {withIcon && (
          <DialogIcon>
            <DeleteIcon />
          </DialogIcon>
        )}
        <DialogHeadline>¿Eliminar archivo?</DialogHeadline>
        <DialogContent>
          {long ? Array.from({ length: 60 }, (_, i) => <p key={i}>Línea {i + 1} de un texto largo.</p>) : <DialogSupporting>No se puede deshacer.</DialogSupporting>}
        </DialogContent>
        <DialogActions>
          <Button variant="text" onClick={() => setOpen(false)}>Cancelar</Button>
          <Button variant="text" onClick={() => setOpen(false)}>Eliminar</Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

const open = async (c: HTMLElement) => {
  await userEvent.click(q(c, '#opener'))
  await expect.poll(() => dialog(c).open).toBe(true)
}

describe('Dialog: apertura y cierre', () => {
  test('cerrado no se muestra; con open queda modal', async () => {
    const c = await render(<Harness />)
    expect(dialog(c).open).toBe(false)
    expect(style(dialog(c)).display).toBe('none')
    await open(c)
    expect(dialog(c).matches(':modal')).toBe(true)
    expect(style(dialog(c)).display).toBe('flex')
  })

  test('abierto desde el primer render', async () => {
    const c = await render(<Harness initialOpen />)
    expect(dialog(c).open).toBe(true)
    expect(dialog(c).matches(':modal')).toBe(true)
  })

  test('open={false} desde el padre lo cierra', async () => {
    const c = await render(<Harness initialOpen />)
    await userEvent.click(buttons(c)[0]!)
    await expect.poll(() => dialog(c).open).toBe(false)
  })

  test("Escape llama a onClose('escape') y el padre lo cierra", async () => {
    const spy = vi.fn()
    const c = await render(<Harness onCloseSpy={spy} />)
    await open(c)
    await userEvent.keyboard('{Escape}')
    expect(spy).toHaveBeenCalledTimes(1)
    expect(spy).toHaveBeenCalledWith('escape')
    await expect.poll(() => dialog(c).open).toBe(false)
  })

  test('Escape no cierra si el padre no cambia open', async () => {
    const spy = vi.fn()
    const c = await render(<Harness onCloseSpy={spy} ignoreClose />)
    await open(c)
    await userEvent.keyboard('{Escape}')
    expect(spy).toHaveBeenCalledTimes(1)
    expect(dialog(c).open).toBe(true)
  })

  test("si el navegador fuerza el cierre (segundo Escape seguido), avisa una vez más, con 'escape'", async () => {
    const spy = vi.fn()
    const c = await render(<Harness onCloseSpy={spy} ignoreClose />)
    await open(c)
    await userEvent.keyboard('{Escape}')
    await userEvent.keyboard('{Escape}')
    // Chrome no deja cancelar el segundo: el diálogo se cierra y se pide cerrar otra vez.
    await expect.poll(() => spy.mock.calls.length).toBe(2)
    expect(spy.mock.calls).toEqual([['escape'], ['escape']])
  })

  test("un <form method=\"dialog\"> lo cierra y avisa con 'native'", async () => {
    const spy = vi.fn()
    const c = await render(
      <Dialog open onClose={spy}>
        <DialogHeadline>Formulario</DialogHeadline>
        <form method="dialog">
          <button id="done">Listo</button>
        </form>
      </Dialog>,
    )
    expect(dialog(c).open).toBe(true)
    await userEvent.click(q(c, '#done'))
    await expect.poll(() => dialog(c).open).toBe(false)
    expect(spy.mock.calls).toEqual([['native']])
  })

  test("clic en el fondo llama a onClose('scrim'); clic dentro, no", async () => {
    const spy = vi.fn()
    const c = await render(<Harness onCloseSpy={spy} ignoreClose />)
    await open(c)
    await userEvent.click(headline(c))
    await userEvent.click(content(c))
    expect(spy).not.toHaveBeenCalled()
    await clickScrim(c)
    expect(spy).toHaveBeenCalledTimes(1)
    expect(spy).toHaveBeenCalledWith('scrim')
    expect(dialog(c).open).toBe(true)
  })

  test("controlado, la app puede negarse a cerrar: recibe 'escape' y 'scrim', no cambia open y sigue abierto y modal", async () => {
    const spy = vi.fn()
    const c = await render(<Harness onCloseSpy={spy} ignoreClose />)
    const el = dialog(c)
    await open(c)
    await userEvent.keyboard('{Escape}')
    await clickScrim(c)
    expect(spy.mock.calls).toEqual([['escape'], ['scrim']])
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    expect(el.open).toBe(true)
    expect(el.matches(':modal')).toBe(true)
    expect(el.hasAttribute('data-closing')).toBe(false)
    expect(el.contains(document.activeElement)).toBe(true)
  })

  test('closeOnScrimClick={false}: el fondo no cierra y Escape sí', async () => {
    const spy = vi.fn()
    const c = await render(<Harness onCloseSpy={spy} closeOnScrimClick={false} />)
    await open(c)
    await clickScrim(c)
    expect(spy).not.toHaveBeenCalled()
    expect(dialog(c).open).toBe(true)
    await userEvent.keyboard('{Escape}')
    expect(spy).toHaveBeenCalledTimes(1)
  })

  test('la página no se desplaza mientras está abierto y se restaura al cerrar', async () => {
    const before = style(document.documentElement).overflow
    const c = await render(<Harness />)
    await open(c)
    expect(style(document.documentElement).overflow).toBe('hidden')
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => dialog(c).open).toBe(false)
    expect(style(document.documentElement).overflow).toBe(before)
  })
})

// Hallado por mk-mail con DateInputCalendar (0.6.0): React propaga el `onClose` del <dialog> por el árbol de
// componentes, así que cerrar un diálogo modal que vive dentro de otro avisaba al de afuera (motivo `native`), y el de
// afuera, que borraba su formulario al cerrarse, perdía lo elegido. El `cancel` ya se filtraba por su destino.
describe('Dialog: un diálogo anidado', () => {
  function Nested({ onOuterClose }: { onOuterClose: (reason: DialogCloseReason) => void }) {
    const [inner, setInner] = useState(true)
    return (
      <Dialog open onClose={onOuterClose}>
        <DialogHeadline>Outer</DialogHeadline>
        <DialogContent>
          <Dialog open={inner} onClose={() => setInner(false)}>
            <DialogHeadline>Inner</DialogHeadline>
            <DialogActions>
              <Button variant="text" onClick={() => setInner(false)} className="inner-ok">
                OK
              </Button>
            </DialogActions>
          </Dialog>
        </DialogContent>
      </Dialog>
    )
  }

  test('cerrar el de adentro (por su open o por Escape) no le pide cerrar al de afuera', async () => {
    const onOuterClose = vi.fn()
    const c = await render(<Nested onOuterClose={onOuterClose} />)
    const [outer, inner] = [...c.querySelectorAll<HTMLDialogElement>('dialog')]
    await expect.poll(() => inner!.open).toBe(true)
    q<HTMLButtonElement>(c, '.inner-ok').click()
    await expect.poll(() => inner!.open).toBe(false)
    await new Promise((r) => setTimeout(r, 300))
    expect(onOuterClose).not.toHaveBeenCalled()
    expect(outer!.open).toBe(true)
  })
})

describe('Dialog: foco y teclado', () => {
  test('al abrir enfoca el primer enfocable; al cerrar vuelve al disparador', async () => {
    const c = await render(<Harness />)
    await open(c)
    expect(document.activeElement).toBe(buttons(c)[0])
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => dialog(c).open).toBe(false)
    expect(document.activeElement).toBe(q(c, '#opener'))
  })

  test('data-autofocus elige el foco inicial', async () => {
    function WithField() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button id="opener" onClick={() => setOpen(true)}>Abrir</button>
          <Dialog open={open} onClose={() => setOpen(false)}>
            <DialogHeadline>Renombrar</DialogHeadline>
            <DialogContent>
              <Button variant="text">Antes</Button>
              <TextField>
                <TextFieldLabel>Nombre</TextFieldLabel>
                <TextFieldInput data-autofocus />
              </TextField>
            </DialogContent>
          </Dialog>
        </>
      )
    }
    const c = await render(<WithField />)
    await open(c)
    expect(document.activeElement).toBe(q(c, '.mk-text-field-input'))
  })

  test('Tab y Shift+Tab dan la vuelta sin salir del diálogo', async () => {
    const c = await render(<Harness />)
    await open(c)
    const [cancel, remove] = buttons(c)
    expect(document.activeElement).toBe(cancel)
    await userEvent.tab()
    expect(document.activeElement).toBe(remove)
    await userEvent.tab()
    expect(document.activeElement).toBe(cancel)
    await userEvent.tab({ shift: true })
    expect(document.activeElement).toBe(remove)
  })

  test('el contenido largo sin enfocables entra en la vuelta de Tab (para desplazarlo)', async () => {
    const c = await render(<Harness long />)
    await open(c)
    const [cancel, remove] = buttons(c)
    // Chrome le da el foco inicial al contenido con scroll. Orden: contenido, Cancelar, Eliminar.
    expect(document.activeElement).toBe(content(c))
    await userEvent.tab()
    expect(document.activeElement).toBe(cancel)
    await userEvent.tab()
    expect(document.activeElement).toBe(remove)
    await userEvent.tab()
    expect(document.activeElement).toBe(content(c))
    // Con el anillo de Material (secondary, por dentro), no con el contorno del navegador.
    expect(content(c).matches(':focus-visible')).toBe(true)
    expect(style(content(c)).outlineColor).toBe(roleColor('secondary'))
    expect(style(content(c)).outlineOffset).toBe(`-${style(content(c)).outlineWidth}`)
    await userEvent.tab({ shift: true })
    expect(document.activeElement).toBe(remove)
  })
})

describe('Dialog: accesibilidad', () => {
  test('nombre desde el título y descripción desde DialogSupporting', async () => {
    const c = await render(<Harness initialOpen />)
    const el = page.getByRole('dialog', { name: '¿Eliminar archivo?' }).element()
    expect(el).toBe(dialog(c))
    expect(el.getAttribute('aria-labelledby')).toBe(headline(c).id)
    expect(el.getAttribute('aria-describedby')).toBe(supporting(c).id)
    expect(supporting(c).parentElement).toBe(content(c))
    expect(headline(c).tagName).toBe('H2')
    await expect.element(page.getByRole('dialog')).toHaveAccessibleDescription('No se puede deshacer.')
  })

  // ADR-0035: DialogContent ya no es la descripción; con una lista o un formulario adentro, el
  // lector leía todo al abrir.
  test('DialogContent solo no describe: sin DialogSupporting no hay aria-describedby', async () => {
    const c = await render(
      <Dialog open>
        <DialogHeadline>Renombrar</DialogHeadline>
        <DialogContent>
          <TextField>
            <TextFieldLabel>Nombre</TextFieldLabel>
            <TextFieldInput />
          </TextField>
        </DialogContent>
      </Dialog>,
    )
    expect(dialog(c).hasAttribute('aria-describedby')).toBe(false)
    await expect.element(page.getByRole('dialog')).toHaveAccessibleDescription('')
  })

  test('DialogSupporting antes de un formulario describe solo la introducción', async () => {
    const c = await render(
      <Dialog open>
        <DialogHeadline>Renombrar</DialogHeadline>
        <DialogContent>
          <DialogSupporting>Se ve en la pantalla principal.</DialogSupporting>
          <TextField>
            <TextFieldLabel>Nombre</TextFieldLabel>
            <TextFieldInput />
          </TextField>
        </DialogContent>
      </Dialog>,
    )
    await expect.element(page.getByRole('dialog')).toHaveAccessibleDescription('Se ve en la pantalla principal.')
    // La separación de 16 del kit entre bloques del contenido.
    expect(style(supporting(c)).marginBottom).toBe('16px')
  })

  test('respeta ids propios; un aria-describedby propio gana y "" quita la descripción', async () => {
    const c = await render(
      <>
        <p id="propia">Descripción propia</p>
        <Dialog open aria-describedby="propia">
          <DialogHeadline id="mi-titulo">Título</DialogHeadline>
          <DialogContent>
            <DialogSupporting id="mi-texto">Texto</DialogSupporting>
          </DialogContent>
        </Dialog>
      </>,
    )
    expect(dialog(c).getAttribute('aria-labelledby')).toBe('mi-titulo')
    expect(dialog(c).getAttribute('aria-describedby')).toBe('propia')
    expect(supporting(c).id).toBe('mi-texto')
    const d = await render(
      <Dialog open aria-describedby="">
        <DialogHeadline>Título</DialogHeadline>
        <DialogContent>
          <DialogSupporting>Texto</DialogSupporting>
        </DialogContent>
      </Dialog>,
    )
    expect(dialog(d).hasAttribute('aria-describedby')).toBe(false)
  })

  test('sin título no apunta a un id inexistente', async () => {
    const c = await render(
      <Dialog open aria-label="Aviso">
        <DialogContent>Texto</DialogContent>
      </Dialog>,
    )
    expect(dialog(c).hasAttribute('aria-labelledby')).toBe(false)
    expect(page.getByRole('dialog', { name: 'Aviso' }).element()).toBe(dialog(c))
  })

  test('alert usa role="alertdialog"', async () => {
    const c = await render(<Harness initialOpen alert />)
    expect(page.getByRole('alertdialog', { name: '¿Eliminar archivo?' }).element()).toBe(dialog(c))
  })

  test('las partes fuera de un Dialog avisan con un error', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {})
    await expect(render(<DialogHeadline>Suelto</DialogHeadline>)).rejects.toMatchObject({ code: 'MK_PART_OUTSIDE_PARENT', details: { component: 'DialogHeadline', parent: 'Dialog' } })
    await expect(render(<DialogSupporting>Suelto</DialogSupporting>)).rejects.toMatchObject({ code: 'MK_PART_OUTSIDE_PARENT', details: { component: 'DialogSupporting', parent: 'Dialog' } })
    err.mockRestore()
  })
})

describe('Dialog: aviso sin nombre (MK_SURFACE_UNNAMED)', () => {
  const surfaceWarnings = (warn: { mock: { calls: unknown[][] } }) =>
    warn.mock.calls.filter(([, info]) => (info as { code?: string } | undefined)?.code === 'MK_SURFACE_UNNAMED')
  /** Un par de cuadros: el aviso se mide un cuadro después de abrir. */
  const frames = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))

  test('abierto sin título, aria-label ni aria-labelledby avisa una vez por instancia', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    let setOpen: (open: boolean) => void = () => {}
    function Unnamed() {
      const [open, set] = useState(true)
      setOpen = set
      return (
        <Dialog open={open} onClose={() => set(false)}>
          <DialogContent>Sin nombre</DialogContent>
        </Dialog>
      )
    }
    await render(<Unnamed />)
    await expect.poll(() => surfaceWarnings(warn).length).toBe(1)
    const [text, info] = surfaceWarnings(warn)[0]!
    expect(text).toContain('Fix:')
    expect(info).toMatchObject({ code: 'MK_SURFACE_UNNAMED', component: 'Dialog' })
    // Cerrar y volver a abrir la misma instancia no repite el aviso.
    setOpen(false)
    await frames()
    setOpen(true)
    await frames()
    expect(surfaceWarnings(warn)).toHaveLength(1)
    warn.mockRestore()
  })

  test('aria-labelledby a un id sin texto cuenta como sin nombre', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    await render(
      <Dialog open aria-labelledby="no-existe">
        <DialogContent>Texto</DialogContent>
      </Dialog>,
    )
    await expect.poll(() => surfaceWarnings(warn).length).toBe(1)
    warn.mockRestore()
  })

  test('con DialogHeadline, aria-label o aria-labelledby no avisa; cerrado tampoco', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    await render(
      <>
        <h2 id="externo">Externo</h2>
        <Harness initialOpen />
        <Dialog open aria-label="Aviso"><DialogContent>Texto</DialogContent></Dialog>
        <Dialog open aria-labelledby="externo"><DialogContent>Texto</DialogContent></Dialog>
        <Dialog open={false}><DialogContent>Cerrado</DialogContent></Dialog>
      </>,
    )
    await frames()
    await frames()
    expect(surfaceWarnings(warn)).toHaveLength(0)
    warn.mockRestore()
  })

  test('el título montado solo al abrir también cuenta (se mide después del registro)', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    function Lazy() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button id="opener" onClick={() => setOpen(true)}>Abrir</button>
          <Dialog open={open} onClose={() => setOpen(false)}>
            {open && <DialogHeadline>Tardío</DialogHeadline>}
            <DialogContent>Texto</DialogContent>
          </Dialog>
        </>
      )
    }
    const c = await render(<Lazy />)
    await open(c)
    await frames()
    await frames()
    expect(surfaceWarnings(warn)).toHaveLength(0)
    warn.mockRestore()
  })
})

// M41 (hallado por mk-mail): DialogSupporting directo en el Dialog queda sin márgenes (los pone
// DialogContent) y es fácil de cometer porque DialogHeadline sí va directo.
describe('Dialog: DialogSupporting fuera de DialogContent (MK_PART_MISPLACED)', () => {
  const misplaced = (warn: { mock: { calls: unknown[][] } }) =>
    warn.mock.calls.filter(([, info]) => (info as { code?: string } | undefined)?.code === 'MK_PART_MISPLACED')
  const frames = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))

  test('directo en el Dialog avisa una vez por instancia, con Fix y el contenedor esperado', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    let rerender: (n: number) => void = () => {}
    function Misplaced() {
      const [n, setN] = useState(0)
      rerender = setN
      return (
        <Dialog open>
          <DialogHeadline>Discard draft?</DialogHeadline>
          <DialogSupporting>Your changes will be lost {n}.</DialogSupporting>
          <DialogActions><Button variant="text">OK</Button></DialogActions>
        </Dialog>
      )
    }
    await render(<Misplaced />)
    await expect.poll(() => misplaced(warn).length).toBe(1)
    const [text, info] = misplaced(warn)[0]!
    expect(text).toContain('Fix:')
    expect(info).toMatchObject({ code: 'MK_PART_MISPLACED', component: 'DialogSupporting', container: 'DialogContent' })
    rerender(1)
    await frames()
    expect(misplaced(warn)).toHaveLength(1)
    warn.mockRestore()
  })

  test('dentro de DialogContent (también anidado en un formulario) no avisa', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    await render(
      <>
        <Dialog open>
          <DialogHeadline>Uno</DialogHeadline>
          <DialogContent><DialogSupporting>Texto</DialogSupporting></DialogContent>
        </Dialog>
        <Dialog open={false}>
          <DialogHeadline>Dos</DialogHeadline>
          <DialogContent><form><DialogSupporting>Elegí</DialogSupporting></form></DialogContent>
        </Dialog>
      </>,
    )
    await frames()
    await frames()
    expect(misplaced(warn)).toHaveLength(0)
    warn.mockRestore()
  })
})

describe('Dialog: medidas y colores', () => {
  test('contenedor: ancho 312, radio 28, surface-container-high, sin sombra', async () => {
    const c = await render(<Harness initialOpen />)
    const s = style(dialog(c))
    expect(dialog(c).getBoundingClientRect().width).toBe(312)
    expect(s.borderTopLeftRadius).toBe('28px')
    expect(s.borderBottomRightRadius).toBe('28px')
    expect(s.backgroundColor).toBe(roleColor('surface-container-high'))
    expect(s.boxShadow).toBe('none')
  })

  test('ancho mínimo 280 y máximo 560 (o la ventana menos 48)', async () => {
    const c = await render(<Harness initialOpen style={{ width: 100 }} />)
    expect(dialog(c).getBoundingClientRect().width).toBe(Math.min(280, innerWidth - 48))
    const c2 = await render(<Harness initialOpen style={{ width: 2000 }} />)
    expect(dialog(c2).getBoundingClientRect().width).toBe(Math.min(560, innerWidth - 48))
  })

  test('fondo: scrim al 32 %', async () => {
    const c = await render(<Harness initialOpen />)
    await expect.poll(() => backdrop(c)).toBe(mixColor('scrim', 32))
  })

  test('rellenos: 24 arriba y a los lados, 16 entre título y texto', async () => {
    const c = await render(<Harness initialOpen />)
    const h = at(c, headline(c))
    expect(h.y).toBe(24)
    expect(style(headline(c)).paddingLeft).toBe('24px')
    expect(style(headline(c)).paddingRight).toBe('24px')
    expect(style(content(c)).paddingLeft).toBe('24px')
    expect(at(c, content(c)).y - (h.y + h.height)).toBe(16)
  })

  test('acciones: 88 de alto, a la derecha a 24 del borde, 8 entre botones, 24 abajo', async () => {
    const c = await render(<Harness initialOpen />)
    const a = at(c, actions(c))
    expect(a.height).toBe(88)
    expect(a.bottom).toBe(0)
    const [cancel, remove] = buttons(c).map((b) => at(c, b))
    expect(remove!.right).toBe(24)
    expect(remove!.x - (cancel!.x + cancel!.width)).toBe(8)
    expect(a.bottom + remove!.bottom).toBe(24)
    // Del texto al botón: 24 (20 del kit más la mitad de la diferencia con el área táctil).
    const t = at(c, content(c))
    expect(cancel!.y - (t.y + t.height)).toBe(24)
    expect(style(buttons(c)[0]!).color).toBe(roleColor('primary'))
  })

  test('tipografía y colores del título y del texto', async () => {
    const c = await render(<Harness initialOpen />)
    const h = style(headline(c))
    expect(h.color).toBe(roleColor('on-surface'))
    expect(h.fontSize).toBe(token('fontSize', '--md-sys-typescale-headline-small-size'))
    expect(h.lineHeight).toBe(token('lineHeight', '--md-sys-typescale-headline-small-line-height'))
    expect(h.textAlign).toBe('start')
    const t = style(content(c))
    expect(t.color).toBe(roleColor('on-surface-variant'))
    expect(t.fontSize).toBe(token('fontSize', '--md-sys-typescale-body-medium-size'))
    expect(t.lineHeight).toBe(token('lineHeight', '--md-sys-typescale-body-medium-line-height'))
  })

  test('con icono: icono de 24 en secondary, icono y título centrados, texto al inicio', async () => {
    const c = await render(<Harness initialOpen withIcon />)
    const i = at(c, icon(c).querySelector('svg')!)
    const d = dialog(c).getBoundingClientRect()
    expect(i.width).toBe(24)
    expect(i.height).toBe(24)
    expect(i.y).toBe(24)
    expect(i.x + i.width / 2).toBe(d.width / 2)
    expect(style(icon(c)).color).toBe(roleColor('secondary'))
    const h = at(c, headline(c))
    expect(h.y - (i.y + i.height)).toBe(16)
    expect(style(headline(c)).textAlign).toBe('center')
    expect(style(content(c)).textAlign).toBe('start')
  })

  test('contenido largo: solo el texto se desplaza; título y acciones quedan a la vista', async () => {
    const c = await render(<Harness initialOpen long />)
    const d = dialog(c).getBoundingClientRect()
    expect(d.height).toBeLessThanOrEqual(innerHeight - 48)
    const t = content(c)
    expect(style(t).overflowY).toBe('auto')
    expect(t.scrollHeight).toBeGreaterThan(t.clientHeight)
    expect(at(c, headline(c)).y).toBe(24)
    expect(at(c, actions(c)).bottom).toBe(0)
    expect(at(c, actions(c)).height).toBe(88)
  })
})

describe('Dialog: movimiento', () => {
  const noMotion = () => document.getElementById('mk-test-no-motion') as HTMLStyleElement

  afterEach(async () => {
    noMotion().media = ''
    await commands.reduceMotion(false)
  })

  /**
   * Espera el fin de la entrada. Si se cierra al mismo instante de abrir, la opacidad todavía
   * está en 0 (el destino de la salida): no hay transición y el diálogo cierra enseguida.
   */
  const entered = async (c: ParentNode) => {
    await Promise.allSettled(dialog(c).getAnimations().map((a) => a.finished))
  }

  /** La curva de un resorte, serializada como la devuelve el navegador. */
  function easing(name: string) {
    const probe = document.createElement('span')
    probe.style.transitionTimingFunction = `var(--md-sys-motion-spring-${name}-easing)`
    document.body.append(probe)
    const value = withMotion(() => getComputedStyle(probe).transitionTimingFunction)
    probe.remove()
    return value
  }

  test('entrada y salida declaradas con resortes', async () => {
    const c = await render(<Harness initialOpen />)
    const d = dialog(c)
    const read = () =>
      withMotion(() => {
        const s = style(d)
        return [s.transitionProperty, s.transitionDuration, s.transitionTimingFunction.split(/, (?=linear)/)]
      })
    expect(read()).toEqual([
      'opacity, translate',
      '0.24s, 0.44s',
      [easing('default-effects'), easing('default-spatial')],
    ])
    d.setAttribute('data-closing', '')
    expect(read()).toEqual(['opacity, translate', '0.15s, 0.36s', [easing('fast-effects'), easing('fast-spatial')]])
    expect(style(d).opacity).toBe('0')
    expect(style(d).translate).toBe('0px -48px')
    await expect.poll(() => backdrop(c)).toBe('rgba(0, 0, 0, 0)')
    d.removeAttribute('data-closing')
  })

  test('con open={false} anima la salida antes de cerrar', async () => {
    noMotion().media = 'not all'
    const c = await render(<Harness initialOpen />)
    await entered(c)
    // El cierre lo pide el padre desde afuera (el resto de la página es inerte al puntero).
    clickFromCode(c, '#toggle-off')
    // Sigue abierto (en la capa superior, con su fondo) mientras dura la salida.
    await expect.poll(() => dialog(c).hasAttribute('data-closing')).toBe(true)
    expect(dialog(c).open).toBe(true)
    expect(dialog(c).getAnimations().length).toBeGreaterThan(0)
    await expect.poll(() => dialog(c).open).toBe(false)
    expect(dialog(c).hasAttribute('data-closing')).toBe(false)
  })

  // Algo de la app que pausa las animaciones en medio de la salida: antes quedaba modal, con la página inerte.
  const pauseExit = async (c: HTMLElement) => {
    await expect
      .poll(() => dialog(c).getAnimations().filter((a) => a.playState === 'running').length)
      .toBeGreaterThan(0)
    for (const a of dialog(c).getAnimations()) a.pause()
  }

  test('si la salida se pausa y nadie la reanuda, cierra igual, devuelve el foco y libera la página', async () => {
    noMotion().media = 'not all'
    const c = await render(<Harness />)
    // WebKit de macOS no enfoca un botón con el clic: sin esto no habría foco que devolver.
    q(c, '#opener').focus()
    clickFromCode(c, '#opener')
    await expect.poll(() => dialog(c).open).toBe(true)
    await entered(c)
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => dialog(c).hasAttribute('data-closing')).toBe(true)
    await pauseExit(c)
    await expect.poll(() => dialog(c).open, { timeout: 3000 }).toBe(false)
    expect(dialog(c).matches(':modal')).toBe(false)
    expect(dialog(c).hasAttribute('data-closing')).toBe(false)
    expect(document.activeElement).toBe(q(c, '#opener'))
    // El fondo responde: se vuelve a abrir con un clic real en el disparador.
    await open(c)
    expect(dialog(c).open).toBe(true)
  })

  test('volver a abrir con la salida en pausa la anula: no se cierra después', async () => {
    noMotion().media = 'not all'
    const c = await render(<Harness initialOpen />)
    await entered(c)
    clickFromCode(c, '#toggle-off')
    await pauseExit(c)
    clickFromCode(c, '#opener')
    await expect.poll(() => dialog(c).hasAttribute('data-closing')).toBe(false)
    await new Promise((r) => setTimeout(r, 400))
    expect(dialog(c).open).toBe(true)
    await expect.poll(() => style(dialog(c)).opacity).toBe('1')
  })

  test('volver a abrir durante la salida la anula', async () => {
    noMotion().media = 'not all'
    const c = await render(<Harness initialOpen />)
    await entered(c)
    clickFromCode(c, '#toggle-off')
    await expect.poll(() => dialog(c).hasAttribute('data-closing')).toBe(true)
    clickFromCode(c, '#opener')
    await expect.poll(() => dialog(c).hasAttribute('data-closing')).toBe(false)
    // Esperar a que terminen todas las transiciones: el cierre anulado no se ejecuta después.
    await Promise.allSettled(dialog(c).getAnimations().map((a) => a.finished))
    expect(dialog(c).open).toBe(true)
  })

  test('el resto de la página es inerte mientras está abierto', async () => {
    const c = await render(<Harness initialOpen />)
    expect(document.elementFromPoint(5, 5)).toBe(dialog(c))
    expect(q(c, '#opener').matches(':modal')).toBe(false)
  })

  test('con prefers-reduced-motion: sin desplazamiento, solo fundido', async () => {
    await commands.reduceMotion(true)
    const c = await render(<Harness initialOpen />)
    const d = dialog(c)
    d.setAttribute('data-closing', '')
    expect(style(d).translate).toBe('none')
    expect(style(d).opacity).toBe('0')
    const duration = withMotion(() => style(d).transitionDuration)
    expect(duration).toBe('0.15s, 0s')
    d.removeAttribute('data-closing')
  })
})

describe('Dialog: props nativas y ref', () => {
  test('ref, className, style y atributos llegan al <dialog>', async () => {
    const ref = createRef<HTMLDialogElement>()
    const c = await render(
      <Dialog open ref={ref} className="propio" style={{ marginTop: 10 }} data-testid="d" id="mi-dialogo">
        <DialogHeadline>Título</DialogHeadline>
      </Dialog>,
    )
    expect(ref.current).toBe(dialog(c))
    expect(ref.current).toBeInstanceOf(HTMLDialogElement)
    expect(dialog(c).className).toBe('mk-dialog propio')
    expect(dialog(c).style.marginTop).toBe('10px')
    expect(dialog(c).dataset.testid).toBe('d')
    expect(dialog(c).id).toBe('mi-dialogo')
  })

  test('los manejadores propios se siguen llamando', async () => {
    const onKeyDown = vi.fn()
    const onClick = vi.fn()
    const onCancel = vi.fn()
    const c = await render(<Harness initialOpen onKeyDown={onKeyDown} onClick={onClick} onCancel={onCancel} ignoreClose />)
    await userEvent.click(headline(c))
    await userEvent.keyboard('{Escape}')
    expect(onClick).toHaveBeenCalled()
    expect(onKeyDown).toHaveBeenCalled()
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  test('las partes aceptan ref y props nativas', async () => {
    const h = createRef<HTMLHeadingElement>()
    const t = createRef<HTMLDivElement>()
    const i = createRef<HTMLSpanElement>()
    const a = createRef<HTMLDivElement>()
    const c = await render(
      <Dialog open>
        <DialogIcon ref={i} className="x"><DeleteIcon /></DialogIcon>
        <DialogHeadline ref={h} title="t">Título</DialogHeadline>
        <DialogContent ref={t} data-x="1">Texto</DialogContent>
        <DialogActions ref={a}><Button variant="text">Ok</Button></DialogActions>
      </Dialog>,
    )
    expect(h.current).toBe(headline(c))
    expect(h.current?.title).toBe('t')
    expect(t.current).toBe(content(c))
    expect(t.current?.dataset.x).toBe('1')
    expect(i.current).toBe(icon(c))
    expect(i.current?.className).toBe('mk-dialog-icon x')
    expect(a.current).toBe(actions(c))
  })
})

// Salida cancelada (2026-11-26): antes se esperaba Promise.all de las transiciones e ignoraba el
// rechazo; con una transición cancelada, el diálogo (invisible pero modal: la página inerte) quedaba abierto con data-closing. Ahora espera
// src/internal/settle-animations.ts.
describe('salida cancelada', () => {
  let setOpen: (open: boolean) => void = () => {}
  function Controlled() {
    const [open, set] = useState(true)
    setOpen = set
    return (
      <>
        <button type="button">Afuera</button>
        <Dialog open={open} onClose={() => set(false)}>
          <DialogHeadline>Título</DialogHeadline>
          <DialogContent>Texto</DialogContent>
        </Dialog>
      </>
    )
  }
  for (const how of CANCEL_WAYS) {
    test(`(${how}) se cierra igual y la página vuelve a responder`, async () => {
      const c = await render(<Controlled />)
      const dialog = c.querySelector('dialog') as HTMLDialogElement
      const outside = c.querySelector('button') as HTMLButtonElement
      await withTransitions(async () => {
        await expect.poll(() => dialog.open).toBe(true)
        await entered(dialog)
        setOpen(false)
        await cancelExit(dialog, how)
        await expect.poll(() => dialog.open, { timeout: 3000 }).toBe(false)
        expect(dialog.hasAttribute('data-closing')).toBe(false)
        outside.focus()
        expect(document.activeElement).toBe(outside)
      })
    })
  }
})

describe('Dialog a pantalla completa (view)', () => {
  // La ventana de las pruebas (render.tsx no la cambia); cada prueba que la cambia la deja así.
  const BASE = { width: 414, height: 896 }
  afterEach(async () => {
    document.documentElement.removeAttribute('dir')
    await commands.reduceMotion(false)
    if (window.innerWidth !== BASE.width || window.innerHeight !== BASE.height) {
      await page.viewport(BASE.width, BASE.height)
      await expect.poll(() => window.innerWidth).toBe(BASE.width)
    }
  })

  const frames = (n = 3) =>
    new Promise<void>((resolve) => {
      const step = (left: number) => (left ? requestAnimationFrame(() => step(left - 1)) : resolve())
      step(n)
    })
  const header = (c: ParentNode) => q(c, '.mk-dialog-header')
  const close = (c: ParentNode) => q<HTMLButtonElement>(c, '.mk-dialog-close')
  const save = (c: ParentNode) => q<HTMLButtonElement>(c, '#save')

  type FullProps = Omit<HarnessProps, 'withIcon' | 'long'> & { fields?: number; noClose?: boolean; vetoClose?: boolean }

  function Full({ initialOpen = true, ignoreClose = false, onCloseSpy, fields = 3, noClose = false, vetoClose = false, view = 'full-screen', ...props }: FullProps) {
    const [open, setOpen] = useState(initialOpen)
    return (
      <>
        <button id="opener" onClick={() => setOpen(true)}>Abrir</button>
        <Dialog
          {...props}
          view={view}
          open={open}
          onClose={(reason) => {
            onCloseSpy?.(reason)
            if (!ignoreClose) setOpen(false)
          }}
        >
          <DialogHeader>
            {!noClose && <DialogClose onClick={vetoClose ? (e) => e.preventDefault() : undefined} />}
            <DialogHeadline>Nuevo evento</DialogHeadline>
            <Button id="save" variant="text" onClick={() => setOpen(false)}>Guardar</Button>
          </DialogHeader>
          <DialogContent>
            {Array.from({ length: fields }, (_, i) => (
              <p key={i}>
                <label>
                  Campo {i + 1} <input id={`field-${i}`} />
                </label>
              </p>
            ))}
          </DialogContent>
        </Dialog>
      </>
    )
  }

  test("view='full-screen': llena la ventana, sin forma, en surface, sin sombra ni scrim", async () => {
    const c = await render(<Full />)
    const d = dialog(c)
    expect(d.dataset.view).toBe('full-screen')
    const r = d.getBoundingClientRect()
    expect([r.left, r.top]).toEqual([0, 0])
    expect(r.width).toBeCloseTo(window.innerWidth, 1)
    expect(r.height).toBeCloseTo(window.innerHeight, 1)
    const s = style(d)
    expect(s.borderTopLeftRadius).toBe('0px')
    expect(s.backgroundColor).toBe(roleColor('surface'))
    expect(s.boxShadow).toBe('none')
    await expect.poll(() => backdrop(c)).toBe('rgba(0, 0, 0, 0)')
    // Sin áreas seguras (escritorio, o sin viewport-fit=cover) env() vale 0: ningún relleno.
    expect([s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft]).toEqual(['0px', '0px', '0px', '0px'])
  })

  test('cabecera: 56 de alto, cerrar a 8 (icono de 24 en on-surface), título a 56 en Title Large, acción a 12 del final', async () => {
    const c = await render(<Full />)
    const h = at(c, header(c))
    expect([h.x, h.y, h.height]).toEqual([0, 0, 56])
    const b = at(c, close(c))
    expect([b.x, b.width, b.height]).toEqual([8, 40, 40])
    expect(b.y).toBeCloseTo(8, 2)
    expect(style(close(c).querySelector('svg')).color).toBe(roleColor('on-surface'))
    expect(style(close(c).querySelector('svg')).width).toBe('24px')
    const t = headline(c)
    expect(at(c, t).x).toBeCloseTo(56, 2)
    expect(style(t).fontSize).toBe(token('fontSize', '--md-sys-typescale-title-large-size'))
    expect(style(t).lineHeight).toBe(token('lineHeight', '--md-sys-typescale-title-large-line-height'))
    expect(style(t).color).toBe(roleColor('on-surface'))
    expect(at(c, save(c)).right).toBeCloseTo(12, 2)
    expect(style(save(c)).color).toBe(roleColor('primary'))
    // La cabecera en reposo, del color del contenedor.
    expect(style(header(c)).backgroundColor).toBe(roleColor('surface'))
  })

  test('sin DialogClose el título empieza a 24', async () => {
    const c = await render(<Full noClose />)
    // El texto: la caja empieza en el relleno de la cabecera (4) y el título suma 20 al inicio.
    const range = document.createRange()
    range.selectNodeContents(headline(c))
    expect(range.getBoundingClientRect().left - dialog(c).getBoundingClientRect().left).toBeCloseTo(24, 1)
  })

  test('el contenido se desplaza bajo la cabecera fija, que pasa a surface-container con contenido debajo', async () => {
    const c = await render(<Full fields={40} />)
    const el = content(c)
    expect(el.scrollHeight).toBeGreaterThan(el.clientHeight)
    expect(style(header(c)).backgroundColor).toBe(roleColor('surface'))
    el.scrollTop = 200
    await frames()
    expect(at(c, header(c)).y).toBe(0)
    await expect.poll(() => style(header(c)).backgroundColor).toBe(roleColor('surface-container'))
    el.scrollTop = 0
    await frames()
    await expect.poll(() => style(header(c)).backgroundColor).toBe(roleColor('surface'))
  })

  test("DialogClose: botón \"Close\" que pide cerrar con 'close-button'", async () => {
    const spy = vi.fn()
    const c = await render(<Full onCloseSpy={spy} />)
    expect(close(c).getAttribute('aria-label')).toBe(dialogStrings.closeLabel)
    await userEvent.click(close(c))
    expect(spy).toHaveBeenCalledExactlyOnceWith('close-button')
    await expect.poll(() => dialog(c).open).toBe(false)
  })

  test('DialogClose: la app puede negarse (no cambia open) y un preventDefault propio no pide cerrar', async () => {
    const spy = vi.fn()
    const c = await render(<Full onCloseSpy={spy} ignoreClose />)
    await userEvent.click(close(c))
    expect(spy).toHaveBeenCalledExactlyOnceWith('close-button')
    expect(dialog(c).open).toBe(true)
    expect(dialog(c).matches(':modal')).toBe(true)

    const vetoed = vi.fn()
    const v = await render(<Full onCloseSpy={vetoed} vetoClose />)
    await userEvent.click(close(v))
    expect(vetoed).not.toHaveBeenCalled()
  })

  test('DialogClose: label cambia el nombre; fuera de un Dialog es un error', async () => {
    const c = await render(
      <Dialog open view="full-screen">
        <DialogHeader>
          <DialogClose label="Cerrar" />
          <DialogHeadline>Nuevo evento</DialogHeadline>
        </DialogHeader>
      </Dialog>,
    )
    expect(close(c).getAttribute('aria-label')).toBe('Cerrar')
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
    await expect(render(<DialogClose />)).rejects.toMatchObject({ code: 'MK_PART_OUTSIDE_PARENT' })
    errors.mockRestore()
  })

  test('foco: al abrir, cerrar; Tab recorre cerrar, la acción y los campos, y da la vuelta', async () => {
    const c = await render(<Full initialOpen={false} />)
    await open(c)
    expect(document.activeElement).toBe(close(c))
    await userEvent.tab()
    expect(document.activeElement).toBe(save(c))
    await userEvent.tab()
    expect(document.activeElement).toBe(q(c, '#field-0'))
    await userEvent.tab({ shift: true })
    await userEvent.tab({ shift: true })
    await userEvent.tab({ shift: true })
    expect(document.activeElement).toBe(q(c, '#field-2'))
  })

  test('data-autofocus en el primer campo empieza ahí', async () => {
    const c = await render(
      <Dialog open view="full-screen">
        <DialogHeader>
          <DialogClose />
          <DialogHeadline>Nuevo evento</DialogHeadline>
        </DialogHeader>
        <DialogContent>
          <input id="first" data-autofocus />
        </DialogContent>
      </Dialog>,
    )
    expect(document.activeElement).toBe(q(c, '#first'))
  })

  test('nombre desde el título de la cabecera', async () => {
    const c = await render(<Full />)
    expect(dialog(c).getAttribute('aria-labelledby')).toBe(headline(c).id)
    expect(headline(c).tagName).toBe('H2')
  })

  test('RTL: cerrar al inicio (derecha) y la acción al final (izquierda)', async () => {
    document.documentElement.dir = 'rtl'
    const c = await render(<Full />)
    expect(at(c, close(c)).right).toBeCloseTo(8, 2)
    expect(at(c, save(c)).x).toBeCloseTo(12, 2)
    expect(at(c, headline(c)).right).toBeCloseTo(56, 2)
  })

  test('movimiento: entra desde abajo (toda la altura); con movimiento reducido, solo fundido', async () => {
    const c = await render(<Full />)
    const d = dialog(c)
    d.setAttribute('data-closing', '')
    expect(style(d).translate).toBe('0px 100%')
    d.removeAttribute('data-closing')
    await commands.reduceMotion(true)
    d.setAttribute('data-closing', '')
    expect(style(d).translate).toBe('none')
    expect(style(d).opacity).toBe('0')
    d.removeAttribute('data-closing')
  })

  test("auto: a pantalla completa en una ventana compacta y básico (560, radio 28, scrim) en una ancha", async () => {
    const c = await render(<Full view="auto" />)
    const d = dialog(c)
    expect(d.dataset.view).toBe('auto')
    expect(d.getBoundingClientRect().width).toBeCloseTo(window.innerWidth, 1)
    expect(style(d).borderTopLeftRadius).toBe('0px')

    await page.viewport(1024, 800)
    await expect.poll(() => window.innerWidth).toBe(1024)
    await expect.poll(() => d.getBoundingClientRect().width).toBeCloseTo(560, 1)
    expect(style(d).borderTopLeftRadius).toBe('28px')
    expect(style(d).backgroundColor).toBe(roleColor('surface-container-high'))
    await expect.poll(() => backdrop(c)).toBe(mixColor('scrim', 32))
    // La misma cabecera, sin el relleno superior del básico y sin color propio.
    expect(at(c, header(c)).y).toBe(0)
    expect(style(header(c)).backgroundColor).toBe('rgba(0, 0, 0, 0)')
    // --mk-dialog-width sigue mandando.
    d.style.setProperty('--mk-dialog-width', '400px')
    expect(d.getBoundingClientRect().width).toBeCloseTo(400, 1)
  })

  test('auto: también a pantalla completa en una ventana baja (teléfono acostado, 844 × 390)', async () => {
    const c = await render(<Full view="auto" />)
    await page.viewport(844, 390)
    await expect.poll(() => window.innerHeight).toBe(390)
    const d = dialog(c)
    await expect.poll(() => d.getBoundingClientRect().width).toBeCloseTo(844, 1)
    expect(d.getBoundingClientRect().height).toBeCloseTo(390, 1)
    expect(style(d).borderTopLeftRadius).toBe('0px')
    expect(style(d).backgroundColor).toBe(roleColor('surface'))
    // Con 480 de alto ya no es compacta: el básico de 560.
    await page.viewport(844, 480)
    await expect.poll(() => window.innerHeight).toBe(480)
    await expect.poll(() => d.getBoundingClientRect().width).toBeCloseTo(560, 1)
    expect(style(d).borderTopLeftRadius).toBe('28px')
  })

  test('auto: el HTML del servidor es el mismo y la hidratación no cambia nada', async () => {
    const errors = vi.spyOn(console, 'error')
    const host = document.createElement('div')
    const ui = (
      <Dialog open view="auto" aria-label="Nuevo evento">
        <DialogHeader>
          <DialogClose />
          <DialogHeadline>Nuevo evento</DialogHeadline>
        </DialogHeader>
        <DialogContent>Texto</DialogContent>
      </Dialog>
    )
    // hydrate() agrega un hermano vacío al final (avisa cuándo terminó): el servidor dibuja el mismo
    // árbol, si no useId da otro id al título (la posición en el árbol cambia) y no es lo que se prueba.
    const Tail = () => null
    host.innerHTML = renderToString(<>{ui}<Tail /></>)
    document.body.append(host)
    try {
      expect(host.querySelector('dialog')?.dataset.view).toBe('auto')
      const { root, recoverable } = await hydrate(host, ui)
      expect(recoverable).toEqual([])
      await expect.poll(() => host.querySelector('dialog')?.open).toBe(true)
      expect(host.querySelector('dialog')!.getBoundingClientRect().width).toBeCloseTo(window.innerWidth, 1)
      expect(errors).not.toHaveBeenCalled()
      root.unmount()
    } finally {
      host.remove()
      errors.mockRestore()
    }
  })

  test("sin view (o view='basic') no hay atributo y el diálogo sigue siendo el básico", async () => {
    const c = await render(<Harness initialOpen />)
    expect(dialog(c).hasAttribute('data-view')).toBe(false)
    expect(dialog(c).getBoundingClientRect().width).toBeCloseTo(312, 1)
    const b = await render(<Harness initialOpen view="basic" />)
    expect(dialog(b).hasAttribute('data-view')).toBe(false)
  })

  // M34 (hallado por el autor en Chrome de Android, acostado y con el teclado abierto: la cabecera de
  // ~57 px dejaba unos 10 px de campo). Por debajo de 15rem de alto la cabecera se comporta como la
  // TopAppBar enter-always (ADR-0024): se esconde al desplazar hacia abajo y vuelve al subir.
  function Compose({ view = 'full-screen' as const }: { view?: 'full-screen' | 'auto' }) {
    return (
      <Dialog open view={view}>
        <DialogHeader>
          <DialogClose />
          <DialogHeadline>New message</DialogHeadline>
          <Button id="save" variant="text">Send</Button>
        </DialogHeader>
        <DialogContent style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {['To', 'Subject'].map((l) => (
            <TextField key={l} variant="outlined" className={`f-${l}`}>
              <TextFieldLabel>{l}</TextFieldLabel>
              <TextFieldInput />
            </TextField>
          ))}
          <TextField variant="outlined" className="f-body">
            <TextFieldLabel>Message</TextFieldLabel>
            <TextFieldTextarea rows={8} />
          </TextField>
        </DialogContent>
      </Dialog>
    )
  }
  const scrollBy = async (el: HTMLElement, dy: number) => {
    el.scrollTop += dy
    el.dispatchEvent(new Event('scrollend'))
    await frames(4)
  }

  for (const view of ['full-screen', 'auto'] as const) {
    test(`ventana muy baja (844 × 200), ${view}: la cabecera se esconde al bajar y vuelve al subir (enter-always)`, async () => {
      await page.viewport(844, 200)
      await expect.poll(() => window.innerHeight).toBe(200)
      const c = await render(<Compose view={view} />)
      const d = dialog(c)
      const h = header(c)
      const body = content(c)
      await expect.poll(() => d.getBoundingClientRect().height).toBeCloseTo(200, 0)
      // Encima del contenido: el contenido empieza bajo la cabecera y se desplaza por debajo.
      expect(rect(body).top).toBeCloseTo(rect(d).top, 1)
      expect(rect(q(c, '.f-To')).top).toBeGreaterThanOrEqual(rect(h).bottom)
      await scrollBy(body, 120)
      await expect.poll(() => rect(h).bottom).toBeLessThanOrEqual(rect(d).top + 0.5)
      // Un poco hacia arriba: vuelve lo que se sube y, al soltar con menos de la mitad escondida, entera.
      await scrollBy(body, -40)
      await expect.poll(() => rect(h).top).toBeCloseTo(rect(d).top, 0)
    })
  }

  test('ventana muy baja: con el foco en la cabecera (Mayús+Tab desde el contenido), la cabecera escondida vuelve', async () => {
    await page.viewport(844, 200)
    await expect.poll(() => window.innerHeight).toBe(200)
    const c = await render(<Compose />)
    const h = header(c)
    await scrollBy(content(c), 120)
    await expect.poll(() => rect(h).bottom).toBeLessThanOrEqual(rect(dialog(c)).top + 0.5)
    // Al abrir, el foco ya está en cerrar: pasa al contenido (sin desplazar) y vuelve con Mayús+Tab.
    // Firefox hace del contenido que se desplaza una parada de Tab propia: Mayús+Tab pasa por él antes.
    // WebKit de macOS no lleva el foco a los botones con Tab (CLAUDE.md): en local falla; la referencia es el CI.
    q<HTMLInputElement>(c, '.f-To input').focus({ preventScroll: true })
    for (let i = 0; i < 3 && !h.contains(document.activeElement); i++) await userEvent.tab({ shift: true })
    expect(document.activeElement).toBe(save(c))
    await expect.poll(() => rect(h).top).toBeCloseTo(rect(dialog(c)).top, 0)
  })

  test('con 15rem de alto o más la cabecera queda fija en su lugar (el contenido, debajo)', async () => {
    await page.viewport(844, 400)
    await expect.poll(() => window.innerHeight).toBe(400)
    const c = await render(<Compose />)
    const h = header(c)
    const body = content(c)
    expect(rect(body).top).toBeCloseTo(rect(h).bottom, 1)
    await scrollBy(body, 120)
    expect(rect(h).top).toBeCloseTo(rect(dialog(c)).top, 1)
  })

  // M34 (b): llevado al borde (el foco o el teclado lo traen), el campo delineado dejaba su etiqueta,
  // que sobresale 8 px del borde, cortada bajo la cabecera (reproducido a 844 × 170).
  for (const [w, hgt] of [[844, 170], [844, 400]] as const) {
    test(`${w} × ${hgt}: un campo delineado llevado al borde de arriba muestra su etiqueta entera`, async () => {
      await page.viewport(w, hgt)
      await expect.poll(() => window.innerHeight).toBe(hgt)
      const c = await render(<Compose />)
      const body = content(c)
      body.scrollTop = body.scrollHeight
      await frames()
      // Con el foco (la etiqueta flota sobre el borde del campo) y llevado contra el borde de arriba,
      // como lo deja el navegador al achicarse la ventana con el teclado (Chrome de escritorio, con el
      // foco solo, lo centra; Android lo alinea al borde: no se puede emular, se lo lleva a mano).
      const field = q(c, '.f-Subject')
      const input = q<HTMLInputElement>(field, 'input')
      input.focus()
      input.scrollIntoView({ block: 'start' })
      await frames(4)
      expect(body.scrollTop, 'quedó desplazado (no es el principio)').toBeGreaterThan(0)
      const label = rect(q(field, '.mk-text-field-label'))
      // Debajo de lo que se ve de la cabecera (o del borde del contenido).
      const visibleTop = Math.max(rect(header(c)).bottom, rect(body).top)
      expect(label.top).toBeGreaterThanOrEqual(visibleTop - 0.5)
    })
  }

  test('DialogHeader acepta ref y props nativas', async () => {
    const ref = createRef<HTMLDivElement>()
    const c = await render(
      <Dialog open view="full-screen">
        <DialogHeader ref={ref} id="h" className="mine" data-x="1">
          <DialogHeadline>Nuevo evento</DialogHeadline>
        </DialogHeader>
      </Dialog>,
    )
    expect(ref.current).toBe(header(c))
    expect(header(c).className).toBe('mk-dialog-header mine')
    expect(header(c).dataset.x).toBe('1')
  })
})
