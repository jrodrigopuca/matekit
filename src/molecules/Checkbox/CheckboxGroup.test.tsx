// Grupo de casillas con título, ayuda y error (M25, hallado por mk-mail): CheckboxGroup,
// CheckboxGroupLabel y CheckboxGroupSupporting, como RadioGroup con RadioGroupLabel (ADR-0048).
import { createRef } from 'react'
import { describe, expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { Checkbox } from './Checkbox.tsx'
import { CheckboxGroup, CheckboxGroupLabel, CheckboxGroupSupporting } from './CheckboxGroup.tsx'
import { render, roleColor, style } from '../../test/render.tsx'
import type { MatekitError } from '../../internal/diagnostics.ts'

const q = (c: ParentNode, sel: string) => c.querySelector(sel) as HTMLElement
const rect = (el: Element) => el.getBoundingClientRect()

function Group(props: { error?: boolean; disabled?: boolean; orientation?: 'vertical' | 'horizontal'; supporting?: string }) {
  const { supporting = 'Pick at least one', ...rest } = props
  return (
    <CheckboxGroup {...rest}>
      <CheckboxGroupLabel>Accounts that notify</CheckboxGroupLabel>
      <Checkbox name="acc" value="work" defaultChecked>
        Work
      </Checkbox>
      <Checkbox name="acc" value="home">
        Home
      </Checkbox>
      <CheckboxGroupSupporting>{supporting}</CheckboxGroupSupporting>
    </CheckboxGroup>
  )
}

describe('CheckboxGroup: estructura y accesibilidad', () => {
  test('un <fieldset> con rol group, nombrado por su <legend> y descrito por la ayuda', async () => {
    const c = await render(<Group />)
    const group = page.getByRole('group', { name: 'Accounts that notify' }).element()
    expect(group.tagName).toBe('FIELDSET')
    expect(group).toBe(q(c, '.mk-checkbox-group'))
    expect(q(c, '.mk-checkbox-group-label').tagName).toBe('LEGEND')
    const supporting = q(c, '.mk-checkbox-group-supporting')
    expect(supporting.id).not.toBe('')
    expect(group.getAttribute('aria-describedby')).toBe(supporting.id)
    expect(page.getByRole('checkbox', { name: 'Work' }).element()).toBeTruthy()
  })

  test('sin ayuda no hay aria-describedby; el id propio de la ayuda se respeta', async () => {
    const c = await render(
      <>
        <CheckboxGroup className="a" aria-label="A">
          <Checkbox>One</Checkbox>
        </CheckboxGroup>
        <CheckboxGroup className="b" aria-label="B" aria-describedby="extra">
          <Checkbox>Two</Checkbox>
          <CheckboxGroupSupporting id="mine">Help</CheckboxGroupSupporting>
        </CheckboxGroup>
        <span id="extra">Extra</span>
      </>,
    )
    expect(q(c, '.a').hasAttribute('aria-describedby')).toBe(false)
    expect(q(c, '.b').getAttribute('aria-describedby')).toBe('extra mine')
  })

  test('error: cada casilla en error (aria-invalid) y la ayuda en el color de error', async () => {
    const c = await render(<Group error />)
    for (const box of c.querySelectorAll('input[type="checkbox"]')) expect(box.getAttribute('aria-invalid')).toBe('true')
    expect(q(c, '.mk-checkbox-group').dataset['error']).toBe('true')
    expect(style(q(c, '.mk-checkbox-group-supporting')).color).toBe(roleColor('error'))
    // La casilla toma el aspecto de error del Checkbox.
    expect(q(c, '.mk-checkbox').dataset['error']).toBe('true')
  })

  test('una casilla con su propio error={false} no lo toma del grupo', async () => {
    const c = await render(
      <CheckboxGroup aria-label="G" error>
        <Checkbox className="x" error={false}>
          One
        </Checkbox>
      </CheckboxGroup>,
    )
    expect(q(c, '.x input').hasAttribute('aria-invalid')).toBe(false)
  })

  test('sin error: sin aria-invalid; título Body Medium y ayuda Body Small en on-surface-variant', async () => {
    const c = await render(<Group />)
    expect(q(c, 'input').hasAttribute('aria-invalid')).toBe(false)
    const label = style(q(c, '.mk-checkbox-group-label'))
    expect(label.color).toBe(roleColor('on-surface-variant'))
    expect(label.fontSize).toBe('14px')
    const supporting = style(q(c, '.mk-checkbox-group-supporting'))
    expect(supporting.color).toBe(roleColor('on-surface-variant'))
    expect(supporting.fontSize).toBe('12px')
    expect(supporting.lineHeight).toBe('16px')
  })

  test('disabled: el fieldset deshabilita todas las casillas; textos en on-surface al 38 %', async () => {
    const c = await render(<Group disabled />)
    for (const box of c.querySelectorAll('input')) expect((box as HTMLInputElement).matches(':disabled')).toBe(true)
    expect((q(c, 'fieldset') as HTMLFieldSetElement).disabled).toBe(true)
    for (const sel of ['.mk-checkbox-group-label', '.mk-checkbox-group-supporting']) {
      expect(style(q(c, sel)).color).toBe(roleColor('on-surface'))
      expect(style(q(c, sel)).opacity).toBe('0.38')
    }
  })

  test('vertical por defecto; horizontal pone las casillas en fila y la ayuda debajo', async () => {
    const c = await render(<Group orientation="horizontal" />)
    const [a, b] = [...c.querySelectorAll('.mk-checkbox')] as HTMLElement[]
    expect(rect(a!).top).toBeCloseTo(rect(b!).top, 1)
    expect(rect(b!).left).toBeGreaterThan(rect(a!).right - 1)
    expect(rect(q(c, '.mk-checkbox-group-supporting')).top).toBeGreaterThanOrEqual(rect(a!).bottom - 0.5)
    const v = await render(<Group />)
    const [x, y] = [...v.querySelectorAll('.mk-checkbox')] as HTMLElement[]
    expect(rect(y!).top).toBeGreaterThanOrEqual(rect(x!).bottom - 0.5)
  })

  test('props nativas y ref llegan al fieldset', async () => {
    const ref = createRef<HTMLFieldSetElement>()
    const c = await render(
      <CheckboxGroup ref={ref} id="g" className="mine" aria-label="G">
        <Checkbox>One</Checkbox>
      </CheckboxGroup>,
    )
    expect(ref.current).toBe(q(c, 'fieldset'))
    expect(ref.current?.id).toBe('g')
    expect(ref.current?.classList.contains('mine')).toBe(true)
  })

  test('CheckboxGroupSupporting fuera de un CheckboxGroup: MK_PART_OUTSIDE_PARENT', async () => {
    let error: MatekitError | undefined
    try {
      await render(<CheckboxGroupSupporting>Help</CheckboxGroupSupporting>)
    } catch (e) {
      error = e as MatekitError
    }
    expect(error?.code).toBe('MK_PART_OUTSIDE_PARENT')
  })
})
