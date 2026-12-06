// Comprueba los datos de API del sitio de documentación (ADR-0037): que playground/generated/api.json
// esté al día con las declaraciones de src/ (se regenera y se compara, como los demás archivos
// generados), que el analizador lea bien casos conocidos y que las variables CSS que nombra el JSDoc
// existan en el CSS.
// Uso: pnpm test  (si falla la primera prueba: pnpm docs:api)

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { API_FILE, buildApi, displayType, serialize, splitDefault, splitTypeParamDocs, type ApiComponent, type ApiData } from '../scripts/build-api.ts'
import { parseDts, parseType } from '../scripts/lib/api/dts.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const fresh = buildApi()
const committed = readFileSync(API_FILE, 'utf8')
const api: ApiData = JSON.parse(committed)

const component = (name: string): ApiComponent => {
  const c = fresh.components[name]
  assert.ok(c, `falta ${name} en los datos de API`)
  return c
}
const prop = (c: ApiComponent, name: string) => {
  const p = c.props.find((x) => x.name === name)
  assert.ok(p, `falta la prop ${name} de ${c.name}`)
  return p
}

test('playground/generated/api.json está al día (si falla: pnpm docs:api)', () => {
  assert.equal(committed, serialize(fresh))
})

test('Button: variant con su alias, valores y default, y las tres formas de ADR-0010', () => {
  const button = component('Button')
  const variant = prop(button, 'variant')
  assert.equal(variant.type, 'ButtonVariant')
  assert.equal(variant.alias, 'ButtonVariant')
  assert.deepEqual(variant.values, ["'filled'", "'tonal'", "'outlined'", "'elevated'", "'text'"])
  assert.equal(variant.default, 'filled')
  assert.equal(variant.description, 'Color style.')
  assert.equal(variant.required, false)
  assert.equal(button.client, false)
  assert.equal(button.layer, 'molecule')
  assert.deepEqual(
    button.forms?.map((f) => f.element),
    ['button', 'a', null],
  )
  assert.match(button.forms![1]!.notes, /No `selected`, `disabled`/)
  assert.ok(button.cssVariables.some((v) => v.name === '--mk-button-selected-round'))
})

test('Select: partes, prop obligatoria, firma con motivos y atributos heredados', () => {
  for (const part of ['Select', 'SelectLabel', 'SelectSupporting', 'SelectContent', 'SelectOption', 'SelectGroup', 'SelectGroupLabel'])
    assert.equal(component(part).client, true, part)
  // SelectSlots.tsx no lleva 'use client' (ADR-0003).
  assert.equal(component('SelectLeading').client, false)
  const select = component('Select')
  const onOpenChange = prop(select, 'onOpenChange')
  assert.equal(onOpenChange.type, '(open: boolean, reason: SelectOpenChangeReason) => void')
  assert.deepEqual(onOpenChange.refs?.[0]?.values, ["'trigger'", "'select'", "'escape'", "'tab'", "'outside'", "'focus-out'"])
  assert.equal(prop(select, 'defaultValue').default, "''")
  assert.deepEqual(select.inherits, {
    element: 'div',
    attributes: 'HTMLAttributes',
    // El Omit quita seis; tres se redefinen como props propias (defaultValue, onInvalid, placeholder).
    omit: ['color', 'onChange', 'role'],
  })
  const value = prop(component('SelectOption'), 'value')
  assert.equal(value.required, true)
  assert.equal(prop(component('SelectOption'), 'textValue').default, "the option's text")
})

test('DateInputTrailing (ADR-0056): parte universal, sin \'use client\', con las props del <span>', () => {
  // DateInputSlots.tsx no lleva 'use client' (ADR-0003); las otras partes del DateInput, sí.
  assert.equal(component('DateInputTrailing').client, false)
  assert.equal(component('DateInputLabel').client, true)
  assert.equal(component('DateInputTrailing').inherits?.element, 'span')
})

test('Dialog: onClose con DialogCloseReason, sin "| undefined" y elemento dialog', () => {
  const dialog = component('Dialog')
  assert.equal(dialog.element, 'dialog')
  const onClose = prop(dialog, 'onClose')
  assert.equal(onClose.type, '(reason: DialogCloseReason) => void')
  assert.deepEqual(onClose.refs, [{ name: 'DialogCloseReason', values: ["'close-button'", "'escape'", "'scrim'", "'native'"] }])
  assert.equal(prop(dialog, 'closeOnScrimClick').default, 'true')
  // view: basic, full-screen o auto, por defecto basic (ADR-0041); fullScreen ya no existe.
  assert.equal(prop(dialog, 'view').type, 'DialogView')
  assert.equal(prop(dialog, 'view').alias, 'DialogView')
  assert.deepEqual(prop(dialog, 'view').values, ["'basic'", "'full-screen'", "'auto'"])
  assert.equal(prop(dialog, 'view').default, 'basic')
  assert.ok(!dialog.props.some((p) => p.name === 'fullScreen'))
  assert.ok(!dialog.props.some((p) => p.type.includes('undefined')))
})

test('SideSheet: formas modal y standard por el elemento, modal como boolean', () => {
  const sheet = component('SideSheet')
  assert.deepEqual(sheet.forms?.map((f) => [f.when, f.element]), [
    ['With `modal={true}` (or omitted)', 'dialog'],
    ['With `modal={false}`', null],
  ])
  assert.equal(prop(sheet, 'modal').type, 'boolean')
})

test('uniones con el mismo elemento no son formas (Toolbar: nombre accesible y orientación)', () => {
  assert.equal(component('Toolbar').forms, undefined)
  assert.equal(component('Slider').forms, undefined)
})

test('las variables CSS que nombra el JSDoc existen en el CSS o el código de src/', () => {
  // En el código también: algunas las escribe el componente (`--mk-bottom-sheet-progress`).
  const css = (readdirSync(join(root, 'src'), { recursive: true }) as string[])
    .filter((f) => /\.(css|tsx?)$/.test(f) && !/\.test\.tsx?$/.test(f))
    .map((f) => readFileSync(join(root, 'src', f), 'utf8'))
    // Sin comentarios: el JSDoc que nombra la variable no cuenta como su uso.
    .map((code) => code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, ''))
    .join('\n')
  const missing = Object.values(fresh.components)
    .flatMap((c) => c.cssVariables.map((v) => `${c.name}: ${v.name}`))
    .filter((entry) => !new RegExp(`${entry.split(': ')[1]!}(?![\\w-])`).test(css))
  assert.deepEqual(missing, [])
})

test('cada componente exportado tiene resumen y está en el archivo versionado', () => {
  for (const c of Object.values(fresh.components)) assert.ok(c.summary, `${c.name} sin JSDoc`)
  assert.deepEqual(Object.keys(api.components), Object.keys(fresh.components))
})

test('analizador: uniones, intersecciones, funciones y Omit', () => {
  const t = parseType("((a: string) => void) | undefined")
  assert.equal(t.k, 'union')
  const o = parseType("Omit<HTMLAttributes<HTMLDivElement>, 'color' | 'role'> & { a?: 1 }")
  assert.equal(o.k, 'inter')
  const mod = parseDts(`/** Doc. */\nexport interface P extends Omit<A, 'x'> {\n  /** Size. Defaults to \`sm\`. */\n  size?: 'sm' | 'md' | undefined;\n  'aria-label'?: never;\n}\nexport declare function C({ a, ...b }: P): import("react").JSX.Element;\n`)
  const p = mod.decls.get('P')
  assert.ok(p && p.kind === 'interface')
  assert.deepEqual(p.members.map((m) => [m.name, m.optional, m.doc]), [
    ['size', true, 'Size. Defaults to `sm`.'],
    ['aria-label', true, ''],
  ])
  const c = mod.decls.get('C')
  assert.ok(c && c.kind === 'function' && c.props?.k === 'ref' && c.props.name === 'P')
})

test('grupos de selección genéricos (ADR-0055): parámetros de tipo y tipos como se pueden pasar', () => {
  const T = { name: 'T', constraint: 'string', default: 'string' }
  for (const name of ['RadioGroup', 'ButtonGroup', 'ChipGroup', 'Tabs', 'Select']) {
    const c = component(name)
    const [first] = c.typeParameters ?? []
    assert.ok(first, `${name}: sin parámetros de tipo`)
    const { description, ...rest } = first
    assert.deepEqual(rest, T, name)
    assert.ok(description, `${name}: @typeParam T sin texto`)
    assert.ok(!c.description.includes('@typeParam'), `${name}: la etiqueta quedó en la descripción`)
    for (const p of c.props) assert.ok(!p.type.includes('NoInfer'), `${name}.${p.name}: ${p.type}`)
  }
  const group = component('ButtonGroup')
  assert.deepEqual(group.typeParameters?.map((tp) => tp.name), ['T', 'R'])
  assert.equal(prop(group, 'required').type, 'boolean')
  assert.equal(prop(group, 'value').type, 'T | null | readonly T[]')
  assert.equal(
    prop(group, 'onValueChange').type,
    '((value: T | null, event: MouseEvent<HTMLButtonElement>) => void) | ((value: T[], event: MouseEvent<HTMLButtonElement>) => void)',
  )
  assert.equal(prop(component('Select'), 'defaultValue').type, "T | ''")
  assert.equal(component('Button').typeParameters, undefined)
})

test('displayType y splitTypeParamDocs', () => {
  const R = [{ name: 'R', constraint: 'boolean', default: 'boolean' }]
  assert.equal(displayType('readonly NoInfer<T>[] | NoInfer<Array<T>>', []), 'readonly T[] | Array<T>')
  assert.equal(displayType('(value: R extends true ? T : T | null, event: E) => void', R), '(value: T | null, event: E) => void')
  assert.equal(displayType('R', R), 'boolean')
  assert.equal(displayType('R', []), 'R')
  assert.deepEqual(splitTypeParamDocs('Group.\n\nMore.\n@typeParam T - The value,\n  continued.\n@typeParam R The flag.'), {
    doc: 'Group.\n\nMore.',
    params: new Map([
      ['T', 'The value, continued.'],
      ['R', 'The flag.'],
    ]),
  })
})

test('splitDefault: literal, texto entre comillas, texto suelto y dentro de otra oración', () => {
  assert.deepEqual(splitDefault('Color style. Defaults to `filled`.'), { description: 'Color style.', default: 'filled' })
  assert.deepEqual(splitDefault('Close label. Defaults to "Close".'), { description: 'Close label.', default: '"Close"' })
  assert.deepEqual(splitDefault('Shown text; defaults to the option\'s text.'), { description: 'Shown text.', default: "the option's text" })
  assert.deepEqual(splitDefault('Gap. Defaults to `0.5` (half).'), { description: 'Gap.', default: '`0.5` (half)' })
  assert.deepEqual(splitDefault('No default here.'), { description: 'No default here.' })
})
