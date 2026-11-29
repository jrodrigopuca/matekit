// Avisos de nombre accesible medidos en el DOM después de montar (ADR-0035): MK_SURFACE_UNNAMED en
// las capas modales (BottomSheet, SideSheet modal, ModalNavigationRail; el Dialog tiene los suyos en
// Dialog.test.tsx) y MK_FIELD_UNNAMED en TextFieldInput, TextFieldTextarea y Select. La deduplicación es por
// instancia: cada prueba monta instancias nuevas, así que no dependen del orden.

import { afterEach, beforeEach, describe, expect, test, vi, type MockInstance } from 'vitest'
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetTitle,
  ModalNavigationRail,
  NavigationRailItem,
  NavigationRailItemLabel,
  SideSheet,
  SideSheetContent,
  SideSheetTitle,
  Select,
  SelectContent,
  SelectLabel,
  SelectOption,
  TextField,
  TextFieldInput,
  TextFieldLabel,
  TextFieldTextarea,
} from '../index.ts'
import { render } from './render.tsx'

let warn: MockInstance<typeof console.warn>
beforeEach(() => {
  warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
})
afterEach(() => {
  warn.mockRestore()
})

/** Los avisos de un código, como [texto, objeto]. */
const warnings = (code: string) => warn.mock.calls.filter(([, info]) => (info as { code?: string } | undefined)?.code === code)
/** Unos cuadros: los avisos se miden un cuadro después de abrir o de montar. */
const frames = async (n = 3) => {
  for (let i = 0; i < n; i++) await new Promise((resolve) => requestAnimationFrame(resolve))
}

const destinations = (
  <NavigationRailItem href="#a" current>
    <NavigationRailItemLabel>Inicio</NavigationRailItemLabel>
  </NavigationRailItem>
)

describe('MK_SURFACE_UNNAMED', () => {
  const unnamed = [
    ['BottomSheet', <BottomSheet open><BottomSheetContent>Texto</BottomSheetContent></BottomSheet>],
    ['SideSheet', <SideSheet open><SideSheetContent>Texto</SideSheetContent></SideSheet>],
    ['ModalNavigationRail', <ModalNavigationRail open label="">{destinations}</ModalNavigationRail>],
  ] as const
  for (const [component, element] of unnamed) {
    test(`${component} abierto sin nombre avisa con Fix:`, async () => {
      await render(element)
      await expect.poll(() => warnings('MK_SURFACE_UNNAMED').length).toBe(1)
      const [text, info] = warnings('MK_SURFACE_UNNAMED')[0]!
      expect(text).toContain('Fix:')
      expect(info).toMatchObject({ code: 'MK_SURFACE_UNNAMED', component })
    })
  }

  test('con título, aria-label o el nombre por defecto no avisa; el standard tampoco', async () => {
    await render(
      <>
        <BottomSheet open><BottomSheetTitle>Compartir</BottomSheetTitle><BottomSheetContent>Texto</BottomSheetContent></BottomSheet>
        <BottomSheet open aria-label="Compartir"><BottomSheetContent>Texto</BottomSheetContent></BottomSheet>
        <SideSheet open><SideSheetTitle>Filtros</SideSheetTitle><SideSheetContent>Texto</SideSheetContent></SideSheet>
        <SideSheet open aria-label="Filtros"><SideSheetContent>Texto</SideSheetContent></SideSheet>
        {/* El standard es un <aside>: una región complementaria puede no tener nombre. */}
        <SideSheet modal={false}><SideSheetContent>Texto</SideSheetContent></SideSheet>
        <ModalNavigationRail open>{destinations}</ModalNavigationRail>
      </>,
    )
    await frames()
    expect(warnings('MK_SURFACE_UNNAMED')).toHaveLength(0)
  })

  test('cerrado no avisa', async () => {
    await render(<BottomSheet open={false}><BottomSheetContent>Texto</BottomSheetContent></BottomSheet>)
    await frames()
    expect(warnings('MK_SURFACE_UNNAMED')).toHaveLength(0)
  })
})

describe('MK_FIELD_UNNAMED', () => {
  test('TextFieldInput y TextFieldTextarea sin etiqueta avisan, una vez por instancia', async () => {
    await render(
      <>
        <TextField><TextFieldInput placeholder="Correo" /></TextField>
        <TextField><TextFieldTextarea /></TextField>
      </>,
    )
    await expect.poll(() => warnings('MK_FIELD_UNNAMED').length).toBe(2)
    const [[text, input], [, textarea]] = warnings('MK_FIELD_UNNAMED') as [[string, object], [string, object]]
    expect(text).toContain('Fix:')
    expect(input).toMatchObject({ code: 'MK_FIELD_UNNAMED', component: 'TextFieldInput' })
    expect(textarea).toMatchObject({ code: 'MK_FIELD_UNNAMED', component: 'TextFieldTextarea' })
  })

  test('con TextFieldLabel (también con id propio), aria-label, aria-labelledby o un <label> propio no avisa', async () => {
    await render(
      <>
        <TextField><TextFieldLabel>Nombre</TextFieldLabel><TextFieldInput /></TextField>
        <TextField><TextFieldLabel>Correo</TextFieldLabel><TextFieldInput id="correo-propio" /></TextField>
        <TextField variant="outlined"><TextFieldLabel>Mensaje</TextFieldLabel><TextFieldTextarea /></TextField>
        <TextField><TextFieldInput aria-label="Buscar" /></TextField>
        <span id="etiqueta-externa">Ciudad</span>
        <TextField><TextFieldInput aria-labelledby="etiqueta-externa" /></TextField>
        <label htmlFor="con-label-propio">Código</label>
        <TextField><TextFieldInput id="con-label-propio" /></TextField>
      </>,
    )
    await frames()
    expect(warnings('MK_FIELD_UNNAMED')).toHaveLength(0)
  })

  test('Select sin SelectLabel, aria-label ni aria-labelledby avisa; con cualquiera de ellos no', async () => {
    await render(
      <>
        <Select placeholder="Choose"><SelectContent><SelectOption value="a">A</SelectOption></SelectContent></Select>
        <Select><SelectLabel>Subject</SelectLabel><SelectContent><SelectOption value="a">A</SelectOption></SelectContent></Select>
        <Select aria-label="Subject"><SelectContent><SelectOption value="a">A</SelectOption></SelectContent></Select>
        <span id="select-externa">Ciudad</span>
        <Select aria-labelledby="select-externa"><SelectContent><SelectOption value="a">A</SelectOption></SelectContent></Select>
      </>,
    )
    await expect.poll(() => warnings('MK_FIELD_UNNAMED').length).toBe(1)
    const [[text, details]] = warnings('MK_FIELD_UNNAMED') as [[string, object]]
    expect(text).toContain('Fix:')
    expect(details).toMatchObject({ code: 'MK_FIELD_UNNAMED', component: 'Select' })
  })
})
