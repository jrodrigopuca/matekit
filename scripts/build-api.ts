// Genera los datos de API del sitio de documentación (playground) desde las declaraciones de src/.
// Uso: pnpm docs:api  (o: node scripts/build-api.ts)
// Salida: playground/generated/api.json (se versiona; no editar a mano). tests/api.test.ts falla si
// quedó viejo respecto de src/.
//
// Cómo (ADR-0037): tsc (TypeScript 7, sin API de JavaScript) emite solo los .d.ts de src/ en una
// carpeta temporal; scripts/lib/api/dts.ts los lee y scripts/lib/api/resolve.ts resuelve las props de
// cada componente exportado por src/index.ts (sin los iconos generados). De cada prop: nombre, tipo
// sin `| undefined`, valores si es una unión de literales, obligatoria, valor por defecto (la frase
// "Defaults to `x`." del JSDoc) y descripción. Las variables CSS salen del JSDoc del componente y de
// sus props (la prueba comprueba que existan en el CSS).
// Los textos de salida son los del JSDoc (en inglés, ADR-0028); los pocos que arma este script, también.

import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseDts, type DtsModule, type TypeNode, type TypeParam } from './lib/api/dts.ts'
import { dtsPath, isNever, Resolver, withoutUndefined, type Branch, type Inherit, type RMember } from './lib/api/resolve.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
export const API_FILE = join(root, 'playground/generated/api.json')

// --- Contrato con la plantilla (docs/research/13-playground-documentacion.md, D7) -------------------

export interface ApiProp {
  name: string
  /** Sin `| undefined`. */
  type: string
  /** El alias de una unión de literales (`ButtonVariant`). */
  alias?: string
  /** Los valores de esa unión (o de una unión escrita en línea). */
  values?: string[]
  /** Uniones de literales nombradas dentro de una firma (`SelectOpenChangeReason` en `onOpenChange`). */
  refs?: { name: string; values: string[] }[]
  required: boolean
  default?: string
  description: string
}
export interface ApiInherits {
  /** `div`, `button`… o `null` para un elemento cualquiera (la forma `render`). */
  element: string | null
  attributes: string
  omit: string[]
}
export interface ApiForm {
  /** Cuándo toma esta forma, en Markdown corto (`with \`href\``). */
  when: string
  element: string | null
  notes: string
  inherits: ApiInherits | null
}
/** Un parámetro de tipo del componente (ADR-0055: `T`, el tipo del valor de los grupos de selección). */
export interface ApiTypeParameter {
  name: string
  constraint?: string
  default?: string
  /** El texto de `@typeParam` en el JSDoc del componente. */
  description: string
}
export interface ApiComponent {
  name: string
  summary: string
  description: string
  /** Solo en los componentes genéricos. */
  typeParameters?: ApiTypeParameter[]
  client: boolean
  layer: 'atom' | 'molecule' | 'organism'
  file: string
  element: string | null
  forms?: ApiForm[]
  props: ApiProp[]
  inherits: ApiInherits | null
  cssVariables: { name: string; description: string }[]
}
export interface ApiData {
  $comment: string
  components: Record<string, ApiComponent>
  /** Los ADR por número (`0010`): archivo en docs/adr/ y título, para los enlaces de "Design decisions". */
  adrs: Record<string, { file: string; title: string }>
}

// --- Emisión con tsc ------------------------------------------------------------------------------

function emitDeclarations(outDir: string) {
  const config = join(outDir, 'tsconfig.json')
  writeFileSync(
    config,
    JSON.stringify({
      extends: join(root, 'tsconfig.json'),
      compilerOptions: {
        noEmit: false,
        declaration: true,
        emitDeclarationOnly: true,
        // Los imports llevan .ts/.tsx (allowImportingTsExtensions): tsc exige esto para emitir.
        rewriteRelativeImportExtensions: true,
        rootDir: join(root, 'src'),
        outDir: join(outDir, 'dts'),
        // El tsconfig está fuera del repositorio: los tipos de Node se buscan en el del repositorio.
        typeRoots: [join(root, 'node_modules/@types')],
      },
      include: [join(root, 'src')],
      exclude: [join(root, 'src/**/*.test.tsx'), join(root, 'src/test')],
    }),
  )
  execFileSync(join(root, 'node_modules/.bin/tsc'), ['-p', config], { stdio: ['ignore', 'pipe', 'pipe'] })
  return join(outDir, 'dts')
}

function readModules(dir: string): Map<string, DtsModule> {
  const modules = new Map<string, DtsModule>()
  for (const f of readdirSync(dir, { recursive: true }) as string[]) {
    if (!f.endsWith('.d.ts')) continue
    const file = join(dir, f)
    try {
      modules.set(file, parseDts(readFileSync(file, 'utf8')))
    } catch (e) {
      throw new Error(`${f}: ${(e as Error).message}`)
    }
  }
  return modules
}

/** Los nombres de valor que exporta `file`, en orden, con el archivo que los declara. */
function exportedValues(modules: Map<string, DtsModule>, file: string): string[] {
  const mod = modules.get(file)
  if (!mod) return []
  const out: string[] = []
  for (const re of mod.reexports) {
    if (re.names === null) out.push(...exportedValues(modules, dtsPath(file, re.from)))
    else out.push(...re.names.filter((n) => !n.typeOnly).map((n) => n.name))
  }
  return out
}

// --- Textos del JSDoc -----------------------------------------------------------------------------

/** Índice del final de la oración que empieza en `from` (un punto seguido de espacio o del final), sin cortar `código`. */
function sentenceEnd(text: string, from: number): number {
  let inCode = false
  for (let i = from; i < text.length; i++) {
    const c = text[i]
    if (c === '`') inCode = !inCode
    else if (!inCode && c === '.' && (i + 1 === text.length || /\s/.test(text[i + 1]!))) return i
    else if (!inCode && c === '\n' && text[i + 1] === '\n') return i - 1
  }
  return text.length - 1
}

/**
 * Separa la frase "Defaults to x." de una descripción. `x` entre comillas invertidas queda sin ellas
 * (`filled`); un texto entre comillas, con ellas ("Close"); otro texto, como está.
 */
export function splitDefault(doc: string): { description: string; default?: string } {
  const m = /(^|[.!?]\s+|[;,]\s*|\s\()?\b([Dd])efaults\s+to\s+/.exec(doc)
  if (!m) return { description: doc }
  const valueStart = m.index + m[0].length
  const end = sentenceEnd(doc, valueStart)
  let value = doc.slice(valueStart, end + 1).replace(/\.$/, '').replace(/\s+/g, ' ').trim()
  // "Defaults to `true`, as in Compose": el literal es el valor y el resto pasa a la descripción.
  let rest = ''
  const lit = /^`([^`]+)`(.*)$/.exec(value)
  if (lit && !lit[2]!.trim()) value = lit[1]!
  else if (lit && /^[,;:]/.test(lit[2]!.trim())) {
    value = lit[1]!
    const r = lit[2]!.trim().replace(/^[,;:]\s*/, '')
    rest = ` ${r.charAt(0).toUpperCase()}${r.slice(1)}.`
  }
  let description: string
  if (m[2] === 'D') {
    // Oración propia: se quita entera.
    const start = m.index + (m[1] ?? '').length
    description = (doc.slice(0, start) + rest.trim() + (rest ? ' ' : '') + doc.slice(end + 2)).replace(/[ \t]+$/gm, '').trim()
  } else {
    // Dentro de otra oración ("…; defaults to the option's text."): se quita desde el separador.
    description = (doc.slice(0, m.index) + doc.slice(end) + rest).trim()
  }
  return { description, default: value }
}

/** Primera oración del primer párrafo. */
export function summaryOf(doc: string): string {
  const first = doc.split(/\n\s*\n/)[0] ?? ''
  return first.slice(0, sentenceEnd(first, 0) + 1).replace(/\s+/g, ' ').trim()
}

const clean = (text: string) =>
  text
    .replace(/import\("[^"]+"\)\./g, '')
    .replace(/\s+/g, ' ')
    .replace(/\(\s/g, '(')
    .replace(/\s\)/g, ')')
    .replace(/;\s*\}/g, ' }')
    .trim()

// --- Parámetros de tipo (ADR-0055) -----------------------------------------------------------------

/**
 * Separa los `@typeParam NAME - texto` del JSDoc (TSDoc; el editor los muestra junto a la firma). Cada uno
 * sigue hasta una línea en blanco u otra etiqueta. Devuelve el JSDoc sin ellos y los textos por nombre.
 */
export function splitTypeParamDocs(doc: string): { doc: string; params: Map<string, string> } {
  const params = new Map<string, string>()
  const kept: string[] = []
  let current: string | null = null
  for (const line of doc.split('\n')) {
    const tag = /^@typeParam\s+(\w+)\s*(?:-\s*)?(.*)$/.exec(line)
    if (tag) {
      current = tag[1]!
      params.set(current, tag[2]!.trim())
    } else if (current && line.trim() && !line.startsWith('@')) {
      params.set(current, `${params.get(current)} ${line.trim()}`.trim())
    } else {
      current = null
      kept.push(line)
    }
  }
  return { doc: kept.join('\n').trim(), params }
}

// Saca el `NoInfer<…>` de un tipo: solo cambia la inferencia, no lo que se puede pasar.
function withoutNoInfer(text: string): string {
  let out = text
  for (let at = out.indexOf('NoInfer<'); at !== -1; at = out.indexOf('NoInfer<')) {
    let depth = 0
    let end = at + 'NoInfer'.length
    for (; end < out.length; end++) {
      if (out[end] === '<') depth++
      else if (out[end] === '>' && --depth === 0) break
    }
    out = out.slice(0, at) + out.slice(at + 'NoInfer<'.length, end) + out.slice(end + 1)
  }
  return out
}

/**
 * Cómo se lee un tipo en la tabla: lo que se puede pasar, sin la maquinaria de la inferencia.
 * - `NoInfer<T>` es `T`.
 * - Un parámetro restringido a `boolean` (el `R` de `required` en ButtonGroup) se lee como `boolean`, y un
 *   condicional sobre él (`R extends true ? T : T | null`), como la unión de sus ramas (`T | null`); la
 *   descripción de la prop dice cuándo es cada una.
 * Los demás parámetros (`T`) quedan con su nombre: la sección los explica arriba de la tabla.
 */
export function displayType(text: string, typeParams: readonly TypeParam[]): string {
  let out = withoutNoInfer(text)
  for (const { name } of typeParams.filter((tp) => tp.constraint === 'boolean')) {
    const cond = new RegExp(`\\b${name} extends (?:true|false) \\? ([^:]+?) : ([^,)]+)`, 'g')
    out = out.replace(cond, (_, a: string, b: string) =>
      [...new Set([...a.split('|'), ...b.split('|')].map((t) => t.trim()))].join(' | '),
    )
    out = out.replace(new RegExp(`^${name}$`), 'boolean')
  }
  return out
}

// --- Props ----------------------------------------------------------------------------------------

const isReal = (m: RMember | undefined): m is RMember =>
  !!m && !isNever(m) && withoutUndefined(m.type).length > 0

function propOf(resolver: Resolver, variants: RMember[], requiredEverywhere: boolean, typeParams: readonly TypeParam[]): ApiProp {
  const m = { ...variants[0]!, doc: variants.find((v) => v.doc)?.doc ?? '' }
  // En ramas distintas, el mismo nombre puede tener otro tipo (`modal?: true` y `modal: false`).
  let texts = [...new Set(variants.filter(isReal).flatMap((v) => withoutUndefined(v.type).map((t) => clean(t.text))))]
  // `boolean` ya incluye `true` y `false` (`findable?: boolean` y `findable?: false` en otra rama).
  if (texts.includes('boolean')) texts = texts.filter((t) => t !== 'true' && t !== 'false')
  const parts = withoutUndefined(m.type)
  let type = clean(parts.map((t) => t.text).join(' | '))
  if (texts.length > 1) type = texts.length === 2 && texts.includes('true') && texts.includes('false') ? 'boolean' : texts.join(' | ')
  const single = parts.length === 1 && texts.length <= 1 ? parts[0]! : null
  // `((a: T) => void)`: sin los paréntesis que solo separaban la función del `| undefined`.
  if (single?.k === 'paren') type = clean(single.type.text)
  type = displayType(type, typeParams)
  const { description, default: def } = splitDefault(m.doc)
  const prop: ApiProp = { name: m.name, type, required: !m.optional && requiredEverywhere, description }
  if (def !== undefined) prop.default = def
  const node: TypeNode = single ?? { k: 'union', types: variants.flatMap((v) => withoutUndefined(v.type)), text: type }
  const values = resolver.literals(node, m.ctx)
  if (values && values.length > 1 && type !== 'boolean') {
    prop.values = [...new Set(values)]
    if (single?.k === 'ref' && single.name !== 'Extract' && single.name !== 'Exclude') prop.alias = single.name
  } else {
    // Uniones de literales nombradas dentro del tipo (firmas de función, `ReactElement<…>`…).
    const refs: { name: string; values: string[] }[] = []
    for (const name of new Set(type.match(/\b[A-Z]\w*\b/g) ?? [])) {
      const v = resolver.literals({ k: 'ref', name, args: [], text: name }, m.ctx)
      if (v && v.length > 1) refs.push({ name, values: v })
    }
    if (refs.length) prop.refs = refs
  }
  return prop
}

function inheritsOf(b: Branch): ApiInherits | null {
  const inh: Inherit | undefined = b.inherits[0]
  const never = [...b.members.values()].filter(isNever).map((m) => m.name)
  if (!inh) return null
  const omit = [...new Set([...b.inherits.flatMap((i) => i.omit), ...never])].filter((k) => !isReal(b.members.get(k)))
  return { element: inh.element, attributes: inh.attributes, omit }
}

/** Dos ramas del mismo elemento en una: los miembros de las dos (el real antes que `never`). */
function joinBranches(a: Branch, b: Branch): Branch {
  const members = new Map(a.members)
  for (const [k, m] of b.members) {
    const prev = members.get(k)
    if (!prev || (!isReal(prev) && isReal(m))) members.set(k, m)
  }
  return { members, inherits: a.inherits }
}

const code = (name: string) => `\`${name}\``
const list = (names: string[]) =>
  names.length <= 1 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`
const orList = (names: string[]) =>
  names.length <= 1 ? names.join('') : `${names.slice(0, -1).join(', ')} or ${names.at(-1)}`

/** Formas de elemento (ADR-0010) o variantes de una unión: cuándo, qué elemento y qué cambia. */
function formsOf(branches: Branch[]): ApiForm[] {
  const conds = branches.map((b, i) => {
    const out: string[] = []
    for (const m of b.members.values()) {
      if (!isReal(m)) continue
      const others = branches.filter((_, j) => j !== i)
      if (!m.optional && others.some((o) => !isReal(o.members.get(m.name)))) out.push(code(m.name))
      else {
        const lit = withoutUndefined(m.type)
        const other = others.map((o) => o.members.get(m.name))
        if (lit.length === 1 && lit[0]!.k === 'lit' && other.some((o) => o && isReal(o) && withoutUndefined(o.type)[0]?.text !== lit[0]!.text))
          out.push(`\`${m.name}${/^['"]/.test(lit[0]!.text) ? `="${lit[0]!.text.slice(1, -1)}"` : `={${lit[0]!.text}}`}\`${m.optional ? ' (or omitted)' : ''}`)
      }
    }
    return out
  })
  return branches.map((b, i) => {
    const others = branches.filter((_, j) => j !== i)
    const own = conds[i]!
    const when = own.length ? `With ${list(own)}` : `Without ${orList(conds.filter((_, j) => j !== i).flat())}`
    // Acepta: lo propio de esta rama y lo que otra prohíbe (`never`) y esta no; no acepta: sus `never`.
    const omitted = new Set(b.inherits.flatMap((x) => x.omit))
    // Lo que ninguna forma acepta ya está en la línea de atributos heredados (`omit`).
    const rejects = [...b.members.values()].filter((m) => isNever(m) && others.some((o) => { const x = o.members.get(m.name); return !x || !isNever(x) })).map((m) => m.name)
    const accepts = [
      ...[...b.members.values()].filter((m) => isReal(m) && others.some((o) => !isReal(o.members.get(m.name))) && !own.includes(code(m.name))).map((m) => m.name),
      ...others.flatMap((o) => [...o.members.values()].filter(isNever).map((m) => m.name)),
    ].filter((n, k, all) => all.indexOf(n) === k && !rejects.includes(n) && (isReal(b.members.get(n)) || (!b.members.has(n) && !omitted.has(n) && b.inherits.length > 0)))
    const notes = [
      accepts.length ? `Accepts ${list(accepts.map(code))}.` : '',
      rejects.length ? `No ${orList(rejects.map(code))}.` : '',
    ]
      .filter(Boolean)
      .join(' ')
    const inherits = inheritsOf(b)
    return { when, element: inherits?.element ?? null, notes, inherits }
  })
}

// --- Variables CSS --------------------------------------------------------------------------------

/** Las `--mk-*` que nombra un JSDoc, con la viñeta o la oración donde aparecen. */
function cssVariablesIn(doc: string): { name: string; description: string }[] {
  const out: { name: string; description: string }[] = []
  const blocks = doc.split(/\n(?=\s*- )|\n\s*\n/)
  for (const block of blocks) {
    for (const m of block.matchAll(/`(--mk-[a-z0-9-]+)(?::[^`]*)?`/g)) {
      // Una viñeta que empieza con la variable ("- `--mk-x`: …") la describe entera.
      const bullet = /^\s*- `--mk-/.test(block)
      let description = block
      if (!bullet) {
        // La oración que contiene el nombre.
        let start = 0
        for (let i = 0; i < m.index; i++) if (block[i] === '.' && /\s/.test(block[i + 1] ?? '')) start = i + 1
        description = block.slice(start, sentenceEnd(block, m.index) + 1).replace(/^\s*- /, '')
        // "Customization with CSS variables (…): `--mk-a`, …": sin la introducción.
        const intro = description.indexOf(': `--mk-')
        if (intro >= 0 && intro < description.indexOf('`--mk-')) description = description.slice(intro + 2)
      }
      out.push({ name: m[1]!, description: description.replace(/^\s*- /, '').replace(/\s+/g, ' ').trim() })
    }
  }
  return out
}

// --- Generación -----------------------------------------------------------------------------------

const LAYERS = { atoms: 'atom', molecules: 'molecule', organisms: 'organism' } as const

export function buildApi(): ApiData {
  const tmp = mkdtempSync(join(tmpdir(), 'matekit-api-'))
  try {
    const dts = emitDeclarations(tmp)
    const modules = readModules(dts)
    const resolver = new Resolver(modules)
    const index = join(dts, 'index.d.ts')
    const components: Record<string, ApiComponent> = {}
    const docs = new Map<string, string>()

    for (const name of exportedValues(modules, index)) {
      const found = resolver.lookupExported(index, name)
      if (!found || !('decl' in found) || found.decl.kind !== 'function' || !/^[A-Z]/.test(name)) continue
      const rel = relative(dts, found.file)
      const layerDir = rel.split('/')[0] as keyof typeof LAYERS
      if (!(layerDir in LAYERS)) continue
      const srcBase = join(root, 'src', rel.replace(/\.d\.ts$/, ''))
      const srcFile = [`${srcBase}.tsx`, `${srcBase}.ts`].find(existsSync)
      if (!srcFile) throw new Error(`sin fuente para ${rel}`)
      const { decl } = found
      if (!decl.props) throw new Error(`${name}: sin parámetro de props`)
      let branches: Branch[]
      try {
        branches = resolver.branches(decl.props, { file: found.file, env: new Map() })
      } catch (e) {
        throw new Error(`${name}: ${(e as Error).message}`)
      }
      // Todas las props reales, en orden de aparición; obligatoria si lo es en todas las ramas.
      // El JSDoc puede estar en cualquier rama (`selected` lo documenta LinkModeExclusions).
      const seen = new Map<string, RMember[]>()
      for (const b of branches) for (const m of b.members.values()) if (isReal(m) && !seen.has(m.name)) seen.set(m.name, [])
      for (const b of branches) for (const m of b.members.values()) seen.get(m.name)?.push(m)
      const props = [...seen.entries()].map(([name, variants]) =>
        propOf(
          resolver,
          [...variants.filter(isReal), ...variants.filter((v) => !isReal(v))],
          branches.every((b) => {
            const o = b.members.get(name)
            return isReal(o) && !o.optional
          }),
          decl.typeParams,
        ),
      )
      const { doc, params: typeParamDocs } = splitTypeParamDocs(decl.doc)
      const typeParameters: ApiTypeParameter[] = decl.typeParams.map((tp) => {
        const description = typeParamDocs.get(tp.name)
        if (!description) throw new Error(`${name}: falta \`@typeParam ${tp.name}\` en el JSDoc del componente`)
        return { ...tp, description }
      })
      // Formas: solo si las ramas dibujan elementos distintos (ADR-0010, modal o standard). Las
      // uniones con el mismo elemento (nombre accesible por label o aria-label, modo de selección)
      // quedan en una sola tabla. Las ramas del mismo elemento se juntan en una forma.
      const signature = (b: Branch) => b.inherits.map((i) => `${i.attributes}<${i.element}>`).join('&')
      const groups = new Map<string, Branch>()
      for (const b of branches) {
        const prev = groups.get(signature(b))
        groups.set(signature(b), prev ? joinBranches(prev, b) : b)
      }
      const forms = groups.size > 1 ? formsOf([...groups.values()]) : undefined
      const main = forms ? (forms.find((f) => f.when.startsWith('Without')) ?? forms[0]!) : null
      const inherits = forms ? null : inheritsOf([...groups.values()][0]!)
      const component: ApiComponent = {
        name,
        summary: summaryOf(doc),
        description: doc,
        ...(typeParameters.length ? { typeParameters } : {}),
        client: /^\s*['"]use client['"]/.test(readFileSync(srcFile, 'utf8')),
        layer: LAYERS[layerDir],
        file: relative(root, srcFile),
        element: main ? main.element : (inherits?.element ?? null),
        ...(forms ? { forms } : {}),
        props,
        inherits,
        cssVariables: [],
      }
      components[name] = component
      docs.set(name, [doc, ...props.map((p) => p.description)].join('\n\n'))
    }

    // Variables CSS: en el componente que las nombra, salvo que su dueño (el componente cuyo nombre
    // en kebab-case es el prefijo más largo de la variable) también las nombre.
    const kebab = (n: string) => n.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
    const mentions = new Map<string, Map<string, string>>()
    for (const [name, doc] of docs) {
      const vars = new Map<string, string>()
      for (const v of cssVariablesIn(doc)) if (!vars.has(v.name)) vars.set(v.name, v.description)
      mentions.set(name, vars)
    }
    const ownerOf = (variable: string) =>
      Object.keys(components)
        .filter((n) => variable.startsWith(`--mk-${kebab(n)}`))
        .sort((a, b) => kebab(b).length - kebab(a).length)[0]
    for (const [name, vars] of mentions) {
      for (const [variable, description] of vars) {
        const owner = ownerOf(variable)
        if (owner && owner !== name && mentions.get(owner)?.has(variable)) continue
        components[name]!.cssVariables.push({ name: variable, description })
      }
    }

    const adrs: ApiData['adrs'] = {}
    for (const file of readdirSync(join(root, 'docs/adr')).sort()) {
      const m = /^(\d{4})-.*\.md$/.exec(file)
      if (!m) continue
      const heading = readFileSync(join(root, 'docs/adr', file), 'utf8').split('\n')[0] ?? ''
      adrs[m[1]!] = { file, title: heading.replace(/^#\s*ADR-\d+:\s*/, '').trim() }
    }

    return {
      $comment: 'Generated by `pnpm docs:api` (scripts/build-api.ts) from the declarations of src/ and the titles of docs/adr/. Do not edit.',
      components,
      adrs,
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }
}

export const serialize = (data: ApiData) => `${JSON.stringify(data, null, 2)}\n`

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const data = buildApi()
  mkdirSync(dirname(API_FILE), { recursive: true })
  writeFileSync(API_FILE, serialize(data))
  console.log(`${relative(root, API_FILE)}: ${Object.keys(data.components).length} components`)
}
