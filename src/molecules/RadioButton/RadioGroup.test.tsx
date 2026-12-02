// RadioGroup con error y texto de ayuda (M29, anotado con el autor el 2026-11-30): `error` por contexto a
// los radios y RadioGroupSupporting como descripción del grupo, igual que CheckboxGroup (ADR-0048,
// actualización del ADR-0012).
import { describe, expect, test } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { RadioButton } from './RadioButton.tsx'
import { RadioGroup, RadioGroupLabel, RadioGroupSupporting, useRadioGroup } from './RadioGroup.tsx'
import { render, roleColor, style } from '../../test/render.tsx'
import type { MatekitError } from '../../internal/diagnostics.ts'

const q = (c: ParentNode, sel: string) => c.querySelector(sel) as HTMLElement
const rect = (el: Element) => el.getBoundingClientRect()

function Group(props: { error?: boolean; disabled?: boolean; orientation?: 'vertical' | 'horizontal'; defaultValue?: string }) {
  return (
    <RadioGroup {...props}>
      <RadioGroupLabel>Notifications</RadioGroupLabel>
      <RadioButton value="all" className="a">Every post</RadioButton>
      <RadioButton value="none" className="b">Off</RadioButton>
      <RadioGroupSupporting>{props.error ? 'Pick one' : 'How often we write'}</RadioGroupSupporting>
    </RadioGroup>
  )
}

describe('RadioGroup: texto de ayuda', () => {
  test('la ayuda describe al radiogroup (aria-describedby), que sigue nombrado por su <legend>', async () => {
    const c = await render(<Group />)
    const group = page.getByRole('radiogroup', { name: 'Notifications' }).element()
    const supporting = q(c, '.mk-radio-group-supporting')
    expect(supporting.tagName).toBe('DIV')
    expect(supporting.id).not.toBe('')
    expect(group.getAttribute('aria-describedby')).toBe(supporting.id)
  })

  test('sin ayuda no hay aria-describedby; el id propio y el aria-describedby de la app se suman', async () => {
    const c = await render(
      <>
        <RadioGroup className="x" aria-label="X">
          <RadioButton value="1">One</RadioButton>
        </RadioGroup>
        <RadioGroup className="y" aria-label="Y" aria-describedby="extra">
          <RadioButton value="2">Two</RadioButton>
          <RadioGroupSupporting id="mine">Help</RadioGroupSupporting>
        </RadioGroup>
        <span id="extra">Extra</span>
      </>,
    )
    expect(q(c, '.x').hasAttribute('aria-describedby')).toBe(false)
    expect(q(c, '.y').getAttribute('aria-describedby')).toBe('extra mine')
  })

  test('sin error: sin aria-invalid; ayuda Body Small en on-surface-variant, a 4 del inicio', async () => {
    const c = await render(<Group />)
    expect(q(c, 'fieldset').hasAttribute('aria-invalid')).toBe(false)
    const s = style(q(c, '.mk-radio-group-supporting'))
    expect(s.color).toBe(roleColor('on-surface-variant'))
    expect(s.fontSize).toBe('12px')
    expect(s.lineHeight).toBe('16px')
    expect(s.paddingInlineStart).toBe('4px')
  })

  test('horizontal: los radios en fila y la ayuda en su propia línea debajo', async () => {
    const c = await render(<Group orientation="horizontal" />)
    const [a, b] = [q(c, '.a'), q(c, '.b')]
    expect(rect(a).top).toBeCloseTo(rect(b).top, 1)
    expect(rect(q(c, '.mk-radio-group-supporting')).top).toBeGreaterThanOrEqual(rect(a).bottom - 0.5)
  })

  test('RadioGroupSupporting fuera de un RadioGroup: MK_PART_OUTSIDE_PARENT', async () => {
    let error: MatekitError | undefined
    try {
      await render(<RadioGroupSupporting>Help</RadioGroupSupporting>)
    } catch (e) {
      error = e as MatekitError
    }
    expect(error?.code).toBe('MK_PART_OUTSIDE_PARENT')
  })
})

describe('RadioGroup: error', () => {
  test('aria-invalid en el radiogroup (ARIA 1.2 lo admite ahí y no en radio) y la ayuda en error', async () => {
    const c = await render(<Group error />)
    const group = q(c, 'fieldset')
    expect(group.getAttribute('aria-invalid')).toBe('true')
    expect(group.dataset['error']).toBe('true')
    for (const i of c.querySelectorAll('input')) expect(i.hasAttribute('aria-invalid')).toBe(false)
    expect(style(q(c, '.mk-radio-group-supporting')).color).toBe(roleColor('error'))
  })

  test('los radios lo reciben por contexto: anillo, punto, capa y onda en error', async () => {
    const c = await render(<Group error defaultValue="all" />)
    expect(q(c, '.a').dataset['error']).toBe('true')
    const selected = q(c, '.a')
    const unselected = q(c, '.b')
    expect(style(q(selected, '.mk-radio-button-ring')).borderColor).toBe(roleColor('error'))
    expect(style(q(selected, '.mk-radio-button-dot')).backgroundColor).toBe(roleColor('error'))
    expect(style(q(unselected, '.mk-radio-button-ring')).borderColor).toBe(roleColor('error'))
    const control = q(unselected, '.mk-radio-button-control')
    expect(style(control).getPropertyValue('--mk-state-layer-color').trim()).not.toBe('')
    expect(style(q(unselected, '.mk-state-layer')).backgroundColor).toBe(roleColor('error'))
  })

  test('hover sin seleccionar: el anillo sigue en error (no pasa a on-surface)', async () => {
    const c = await render(<Group error />)
    await userEvent.hover(q(c, '.b'))
    expect(style(q(q(c, '.b'), '.mk-radio-button-ring')).borderColor).toBe(roleColor('error'))
  })

  test('deshabilitado gana al error: on-surface al 38 %', async () => {
    const c = await render(<Group error disabled />)
    const control = q(q(c, '.b'), '.mk-radio-button-control')
    expect(style(q(control, '.mk-radio-button-ring')).borderColor).toBe(roleColor('on-surface'))
    expect(style(control).opacity).toBe('0.38')
    const s = style(q(c, '.mk-radio-group-supporting'))
    expect(s.color).toBe(roleColor('on-surface'))
    expect(s.opacity).toBe('0.38')
  })

  test('useRadioGroup() expone error', async () => {
    let seen: boolean | undefined
    function Probe() {
      seen = useRadioGroup()?.error
      return null
    }
    await render(
      <RadioGroup aria-label="G" error>
        <Probe />
      </RadioGroup>,
    )
    expect(seen).toBe(true)
  })
})
