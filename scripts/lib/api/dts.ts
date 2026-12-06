// Analizador mínimo de las declaraciones (.d.ts) que emite tsc para src/ (ADR-0037).
// TypeScript 7 no tiene API de JavaScript, así que esto lee el texto: alcanza para el subconjunto que
// usa matekit (imports, alias de tipo, interfaces con JSDoc, funciones declaradas y reexportaciones).
// Lo que no entiende de un tipo (funciones, arreglos, tuplas, condicionales) queda como texto crudo,
// que es lo que la tabla de API muestra de todos modos.
// Sin React ni dependencias: mismas reglas que el resto de scripts/lib/.

export interface Token {
  kind: 'ident' | 'string' | 'number' | 'template' | 'punct' | 'doc'
  value: string
  start: number
  end: number
}

const PUNCT = ['=>', '...', '?.', '|', '&', '(', ')', '<', '>', '[', ']', '{', '}', ',', ':', ';', '?', '.', '=', '-', '+', '*', '@', '!']

/** Parte el texto en tokens; los comentarios de bloque `/** … *\/` quedan como `doc`, los demás se descartan. */
export function tokenize(text: string): Token[] {
  const out: Token[] = []
  let i = 0
  while (i < text.length) {
    const c = text[i]!
    if (/\s/.test(c)) {
      i++
      continue
    }
    if (c === '/' && text[i + 1] === '/') {
      const end = text.indexOf('\n', i)
      i = end < 0 ? text.length : end
      continue
    }
    if (c === '/' && text[i + 1] === '*') {
      const end = text.indexOf('*/', i + 2)
      if (end < 0) throw new Error(`comentario sin cerrar en ${i}`)
      if (text[i + 2] === '*' && text[i + 3] !== '/') out.push({ kind: 'doc', value: text.slice(i, end + 2), start: i, end: end + 2 })
      i = end + 2
      continue
    }
    if (c === "'" || c === '"') {
      let j = i + 1
      while (j < text.length && text[j] !== c) j += text[j] === '\\' ? 2 : 1
      out.push({ kind: 'string', value: text.slice(i, j + 1), start: i, end: j + 1 })
      i = j + 1
      continue
    }
    if (c === '`') {
      // Plantillas de tipo: sin `${}` anidados con comillas invertidas (no hay en src/).
      let j = i + 1
      while (j < text.length && text[j] !== '`') j += text[j] === '\\' ? 2 : 1
      out.push({ kind: 'template', value: text.slice(i, j + 1), start: i, end: j + 1 })
      i = j + 1
      continue
    }
    const num = /^\d[\d_]*(\.\d+)?(e[+-]?\d+)?n?/i.exec(text.slice(i, i + 40))
    if (num) {
      out.push({ kind: 'number', value: num[0], start: i, end: i + num[0].length })
      i += num[0].length
      continue
    }
    const id = /^[A-Za-z_$#][\w$]*/.exec(text.slice(i, i + 200))
    if (id) {
      out.push({ kind: 'ident', value: id[0], start: i, end: i + id[0].length })
      i += id[0].length
      continue
    }
    const p = PUNCT.find((s) => text.startsWith(s, i))
    if (!p) throw new Error(`carácter inesperado ${JSON.stringify(c)} en ${i}`)
    out.push({ kind: 'punct', value: p, start: i, end: i + p.length })
    i += p.length
  }
  return out
}

/** Texto del JSDoc sin `/**`, `*\/` ni los asteriscos del margen. */
export function docText(raw: string): string {
  const body = raw.replace(/^\/\*\*/, '').replace(/\*\/$/, '')
  const lines = body.split('\n').map((l) => l.replace(/^\s*\* ?/, ''))
  while (lines.length && !lines[0]!.trim()) lines.shift()
  while (lines.length && !lines.at(-1)!.trim()) lines.pop()
  // Una sola línea (`/** Texto. */`): quitar los espacios de los bordes.
  return lines.map((l) => l.replace(/\s+$/, '')).join('\n').trim()
}

// --- Árbol de tipos -------------------------------------------------------------------------------

export type TypeNode =
  | { k: 'union'; types: TypeNode[]; text: string }
  | { k: 'inter'; types: TypeNode[]; text: string }
  | { k: 'paren'; type: TypeNode; text: string }
  | { k: 'ref'; name: string; args: TypeNode[]; text: string }
  | { k: 'obj'; members: Member[]; text: string }
  | { k: 'lit'; text: string }
  | { k: 'keyof'; type: TypeNode; text: string }
  | { k: 'cond'; check: TypeNode; extends: TypeNode; then: TypeNode; else: TypeNode; text: string }
  | { k: 'raw'; text: string }

export interface Member {
  name: string
  optional: boolean
  type: TypeNode
  doc: string
}

const OPEN: Record<string, string> = { '(': ')', '[': ']', '{': '}', '<': '>' }

class Parser {
  i = 0
  readonly toks: Token[]
  readonly src: string
  constructor(toks: Token[], src: string) {
    this.toks = toks
    this.src = src
  }

  peek(o = 0): Token | undefined {
    return this.toks[this.i + o]
  }
  is(value: string, o = 0): boolean {
    const t = this.peek(o)
    return !!t && t.kind !== 'string' && t.kind !== 'doc' && t.value === value
  }
  next(): Token {
    const t = this.toks[this.i++]
    if (!t) throw new Error('fin inesperado del tipo')
    return t
  }
  expect(value: string): Token {
    const t = this.next()
    if (t.value !== value) throw new Error(`se esperaba ${value} y vino ${t.value} (${this.context(t)})`)
    return t
  }
  context(t: Token): string {
    return JSON.stringify(this.src.slice(Math.max(0, t.start - 60), t.end + 60))
  }
  skipDocs(): string {
    let doc = ''
    while (this.peek()?.kind === 'doc') doc = this.next().value
    return doc
  }
  /** Índice del token que cierra el que está en `at`. */
  matching(at: number): number {
    const open = this.toks[at]!.value
    const close = OPEN[open]!
    let depth = 0
    for (let j = at; j < this.toks.length; j++) {
      const t = this.toks[j]!
      if (t.kind !== 'punct') continue
      if (t.value === open) depth++
      else if (t.value === close) {
        depth--
        if (depth === 0) return j
      }
    }
    throw new Error(`${open} sin cerrar (${this.context(this.toks[at]!)})`)
  }
  slice(from: Token, to: Token): string {
    return this.src.slice(from.start, to.end)
  }

  type(): TypeNode {
    this.skipDocs()
    if (this.is('|')) this.next()
    const first = this.peek()!
    const types = [this.inter()]
    while (this.is('|')) {
      this.next()
      types.push(this.inter())
    }
    if (types.length === 1) return types[0]!
    return { k: 'union', types, text: this.slice(first, this.toks[this.i - 1]!) }
  }

  inter(): TypeNode {
    if (this.is('&')) this.next()
    const first = this.peek()!
    const types = [this.postfix()]
    while (this.is('&')) {
      this.next()
      types.push(this.postfix())
    }
    if (types.length === 1) return types[0]!
    return { k: 'inter', types, text: this.slice(first, this.toks[this.i - 1]!) }
  }

  postfix(): TypeNode {
    const first = this.peek()!
    let node = this.primary()
    // T[] y T[K]: texto crudo (la tabla los muestra tal cual).
    while (this.is('[')) {
      this.i = this.matching(this.i) + 1
      node = { k: 'raw', text: this.slice(first, this.toks[this.i - 1]!) }
    }
    // Condicional `A extends B ? C : D`.
    if (this.is('extends')) {
      this.next()
      const ext = this.postfix()
      this.expect('?')
      const then = this.type()
      this.expect(':')
      const otherwise = this.type()
      node = { k: 'cond', check: node, extends: ext, then, else: otherwise, text: this.slice(first, this.toks[this.i - 1]!) }
    }
    return node
  }

  primary(): TypeNode {
    const t = this.peek()
    if (!t) throw new Error('fin inesperado del tipo')
    const startIndex = this.i
    if (t.kind === 'string' || t.kind === 'number' || t.kind === 'template') {
      this.next()
      return { k: 'lit', text: t.value }
    }
    if (this.is('-')) {
      this.next()
      const n = this.next()
      return { k: 'lit', text: `-${n.value}` }
    }
    if (this.is('(')) {
      const close = this.matching(this.i)
      if (this.toks[close + 1]?.value === '=>') return this.fn(startIndex)
      this.next()
      const inner = this.type()
      const end = this.expect(')')
      return { k: 'paren', type: inner, text: this.slice(t, end) }
    }
    if (this.is('<')) {
      // Función genérica `<T>(…) => R`.
      this.i = this.matching(this.i) + 1
      return this.fn(startIndex)
    }
    if (this.is('new') || (this.is('abstract') && this.is('new', 1))) {
      while (!this.is('(')) this.next()
      return this.fn(startIndex)
    }
    if (this.is('{')) return this.object()
    if (this.is('[')) {
      this.i = this.matching(this.i) + 1
      return { k: 'raw', text: this.slice(t, this.toks[this.i - 1]!) }
    }
    if (this.is('keyof')) {
      this.next()
      const inner = this.postfix()
      return { k: 'keyof', type: inner, text: this.slice(t, this.toks[this.i - 1]!) }
    }
    if (this.is('readonly') || this.is('unique')) {
      this.next()
      this.postfix()
      return { k: 'raw', text: this.slice(t, this.toks[this.i - 1]!) }
    }
    if (this.is('typeof')) {
      this.next()
      this.qualified()
      return { k: 'raw', text: this.slice(t, this.toks[this.i - 1]!) }
    }
    if (this.is('import') && this.is('(', 1)) {
      // import("react").JSX.Element: el nombre es lo que sigue al módulo.
      this.next()
      this.i = this.matching(this.i) + 1
      this.expect('.')
      return this.reference(t)
    }
    if (t.kind === 'ident') return this.reference(t)
    throw new Error(`tipo inesperado ${t.value} (${this.context(t)})`)
  }

  qualified(): string {
    let name = this.next().value
    while (this.is('.')) {
      this.next()
      name += `.${this.next().value}`
    }
    return name
  }

  reference(first: Token): TypeNode {
    const name = this.qualified()
    const args: TypeNode[] = []
    if (this.is('<')) {
      this.next()
      if (!this.is('>')) {
        args.push(this.type())
        while (this.is(',')) {
          this.next()
          args.push(this.type())
        }
      }
      this.expect('>')
    }
    const text = this.slice(first, this.toks[this.i - 1]!)
    if (args.length === 0 && /^(true|false|null)$/.test(name)) return { k: 'lit', text: name }
    return { k: 'ref', name, args, text }
  }

  fn(startIndex: number): TypeNode {
    const first = this.toks[startIndex]!
    this.i = this.matching(this.i) + 1
    this.expect('=>')
    // Predicado `asserts x is T` o `x is T` como tipo de retorno.
    if (this.is('asserts')) this.next()
    if (this.peek()?.kind === 'ident' && this.is('is', 1)) {
      this.next()
      this.next()
    }
    this.type()
    return { k: 'raw', text: this.slice(first, this.toks[this.i - 1]!) }
  }

  object(): TypeNode {
    const open = this.expect('{')
    const members = this.members()
    const close = this.expect('}')
    return { k: 'obj', members, text: this.slice(open, close) }
  }

  /** Miembros hasta la `}` (sin consumirla). Firmas de índice y de llamada se descartan. */
  members(): Member[] {
    const members: Member[] = []
    for (;;) {
      const doc = this.skipDocs()
      if (this.is('}')) return members
      if (this.is('readonly') && !this.is(':', 1) && !this.is('?', 1)) this.next()
      if (this.is('[') || this.is('(') || this.is('<') || this.is('new')) {
        // Firma de índice, de llamada o de construcción: saltear hasta el `;`.
        this.skipMember()
        continue
      }
      const nameTok = this.next()
      const name = nameTok.kind === 'string' ? nameTok.value.slice(1, -1) : nameTok.value
      let optional = false
      if (this.is('?')) {
        this.next()
        optional = true
      }
      let type: TypeNode
      if (this.is('(') || this.is('<')) {
        // Método: `nombre(a: T): R` → se muestra como función.
        const start = this.peek()!
        if (this.is('<')) this.i = this.matching(this.i) + 1
        this.i = this.matching(this.i) + 1
        this.expect(':')
        this.type()
        type = { k: 'raw', text: this.slice(start, this.toks[this.i - 1]!) }
      } else {
        this.expect(':')
        type = this.type()
      }
      members.push({ name, optional, type, doc: doc ? docText(doc) : '' })
      if (this.is(';') || this.is(',')) this.next()
    }
  }

  skipMember() {
    let depth = 0
    while (this.peek()) {
      const t = this.peek()!
      if (t.kind === 'punct') {
        if (t.value in OPEN && t.value !== '<') depth++
        else if (t.value === ')' || t.value === ']' || t.value === '}') {
          if (depth === 0) return
          depth--
        } else if (t.value === ';' && depth === 0) {
          this.next()
          return
        }
      }
      this.next()
    }
  }

  /** Saltea una sentencia de primer nivel hasta su `;`. */
  skipStatement() {
    let depth = 0
    while (this.peek()) {
      const t = this.next()
      if (t.kind !== 'punct') continue
      if (t.value === '(' || t.value === '[' || t.value === '{') depth++
      else if (t.value === ')' || t.value === ']' || t.value === '}') depth--
      else if (t.value === ';' && depth === 0) return
    }
  }
}

/** Analiza un tipo suelto (para las pruebas y para los `extends`). */
export function parseType(text: string): TypeNode {
  const p = new Parser(tokenize(text), text)
  const node = p.type()
  if (p.peek()) throw new Error(`sobra texto después del tipo: ${text.slice(p.peek()!.start)}`)
  return node
}

// --- Declaraciones de un archivo .d.ts --------------------------------------------------------------

export interface ImportBinding {
  /** El nombre en el módulo de origen. */
  imported: string
  from: string
}

export type Decl =
  | { kind: 'alias'; name: string; params: string[]; type: TypeNode; doc: string; exported: boolean }
  | { kind: 'interface'; name: string; params: string[]; extends: TypeNode[]; members: Member[]; doc: string; exported: boolean }
  | { kind: 'function'; name: string; typeParams: TypeParam[]; props: TypeNode | null; doc: string; exported: boolean }

/** Un parámetro de tipo de una función (`T extends string = string`), con sus partes en texto. */
export interface TypeParam {
  name: string
  constraint?: string
  default?: string
}

export interface ReExport {
  /** `null`: `export * from`. */
  names: { name: string; local: string; typeOnly: boolean }[] | null
  from: string
}

export interface DtsModule {
  imports: Map<string, ImportBinding>
  decls: Map<string, Decl>
  reexports: ReExport[]
}

/** Lee las declaraciones de primer nivel de un `.d.ts`. Lo que no reconoce (const, enum…) se saltea. */
export function parseDts(text: string): DtsModule {
  const p = new Parser(tokenize(text), text)
  const mod: DtsModule = { imports: new Map(), decls: new Map(), reexports: [] }
  while (p.peek()) {
    const doc = p.skipDocs()
    if (!p.peek()) break
    const docStr = doc ? docText(doc) : ''
    let exported = false
    if (p.is('export')) {
      p.next()
      exported = true
      if (p.is('{') || p.is('*') || (p.is('type') && p.is('{', 1))) {
        readExport(p, mod)
        continue
      }
      if (p.is('default')) p.next()
    }
    if (p.is('import')) {
      readImport(p, mod)
      continue
    }
    if (p.is('declare')) p.next()
    if (p.is('type') && p.peek(1)?.kind === 'ident') {
      p.next()
      const name = p.next().value
      const params = typeParams(p)
      p.expect('=')
      const type = p.type()
      if (p.is(';')) p.next()
      mod.decls.set(name, { kind: 'alias', name, params, type, doc: docStr, exported })
      continue
    }
    if (p.is('interface')) {
      p.next()
      const name = p.next().value
      const params = typeParams(p)
      const ext: TypeNode[] = []
      if (p.is('extends')) {
        p.next()
        ext.push(p.type())
        while (p.is(',')) {
          p.next()
          ext.push(p.type())
        }
      }
      p.expect('{')
      const members = p.members()
      p.expect('}')
      mod.decls.set(name, { kind: 'interface', name, params, extends: ext, members, doc: docStr, exported })
      continue
    }
    if (p.is('function')) {
      p.next()
      const name = p.next().value
      const typeParams = functionTypeParams(p)
      const props = firstParamType(p)
      // Tipo de retorno hasta el `;`.
      p.skipMember()
      // Sobrecargas: queda la primera (con su JSDoc).
      if (!mod.decls.has(name)) mod.decls.set(name, { kind: 'function', name, typeParams, props, doc: docStr, exported })
      continue
    }
    // const, let, enum, namespace, `export {}`: saltear la sentencia.
    p.skipStatement()
  }
  return mod
}

function typeParams(p: Parser): string[] {
  if (!p.is('<')) return []
  const close = p.matching(p.i)
  const names: string[] = []
  p.next()
  let expectName = true
  let depth = 0
  while (p.i < close) {
    const t = p.next()
    if (t.kind === 'punct' && (t.value === '<' || t.value === '(' || t.value === '{' || t.value === '[')) depth++
    else if (t.kind === 'punct' && (t.value === '>' || t.value === ')' || t.value === '}' || t.value === ']')) depth--
    else if (t.kind === 'punct' && t.value === ',' && depth === 0) expectName = true
    else if (expectName && t.kind === 'ident') {
      names.push(t.value)
      expectName = false
    }
  }
  p.next()
  return names
}

// Los parámetros de tipo de una función (`<T extends string = string, R extends boolean = boolean>`), con
// la restricción y el valor por defecto como texto (las interfaces y los alias solo guardan los nombres).
function functionTypeParams(p: Parser): TypeParam[] {
  if (!p.is('<')) return []
  const close = p.matching(p.i)
  p.next()
  const out: TypeParam[] = []
  while (p.i < close) {
    const param: TypeParam = { name: p.next().value }
    if (p.is('extends')) {
      p.next()
      param.constraint = p.type().text
    }
    if (p.is('=')) {
      p.next()
      param.default = p.type().text
    }
    out.push(param)
    if (p.is(',')) p.next()
  }
  p.i = close + 1
  return out
}

/** Tipo del primer parámetro de una función (`props: P` o `{ a, b }: P`), o `null` si no tiene. */
function firstParamType(p: Parser): TypeNode | null {
  const close = p.matching(p.i)
  p.next()
  if (p.i === close) {
    p.next()
    return null
  }
  if (p.is('...')) p.next()
  if (p.is('{') || p.is('[')) p.i = p.matching(p.i) + 1
  else p.next()
  if (p.is('?')) p.next()
  let type: TypeNode | null = null
  if (p.is(':')) {
    p.next()
    type = p.type()
  }
  p.i = close + 1
  return type
}

function readImport(p: Parser, mod: DtsModule) {
  p.expect('import')
  if (p.is('type')) p.next()
  const names: [string, string][] = []
  if (p.is('{')) {
    p.next()
    while (!p.is('}')) {
      if (p.is('type')) p.next()
      const imported = p.next().value
      let local = imported
      if (p.is('as')) {
        p.next()
        local = p.next().value
      }
      names.push([local, imported])
      if (p.is(',')) p.next()
    }
    p.next()
  } else if (p.is('*')) {
    p.skipStatement()
    return
  } else if (p.peek()?.kind === 'ident') {
    names.push([p.next().value, 'default'])
  }
  if (!p.is('from')) {
    p.skipStatement()
    return
  }
  p.next()
  const from = p.next().value.slice(1, -1)
  for (const [local, imported] of names) mod.imports.set(local, { imported, from })
  if (p.is(';')) p.next()
}

function readExport(p: Parser, mod: DtsModule) {
  let typeOnlyAll = false
  if (p.is('type')) {
    p.next()
    typeOnlyAll = true
  }
  if (p.is('*')) {
    p.next()
    p.expect('from')
    mod.reexports.push({ names: null, from: p.next().value.slice(1, -1) })
    if (p.is(';')) p.next()
    return
  }
  p.expect('{')
  const names: { name: string; local: string; typeOnly: boolean }[] = []
  while (!p.is('}')) {
    let typeOnly = typeOnlyAll
    if (p.is('type') && !p.is(',', 1) && !p.is('}', 1) && !p.is('as', 1)) {
      p.next()
      typeOnly = true
    }
    const local = p.next().value
    let name = local
    if (p.is('as')) {
      p.next()
      name = p.next().value
    }
    names.push({ name, local, typeOnly })
    if (p.is(',')) p.next()
  }
  p.next()
  if (p.is('from')) {
    p.next()
    mod.reexports.push({ names, from: p.next().value.slice(1, -1) })
  }
  // `export {}` o `export { a, b }` sin `from`: los nombres ya están declarados en el archivo.
  if (p.is(';')) p.next()
}
