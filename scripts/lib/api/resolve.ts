// Resuelve las props de cada componente a partir de los .d.ts leídos con dts.ts (ADR-0037).
// Un tipo de props se convierte en "ramas": una por forma de elemento (ADR-0010: <button>, <a>,
// render) o por variante de una unión (SideSheet modal o standard). Cada rama tiene sus miembros y
// los atributos nativos que hereda (HTMLAttributes<…>, con lo que quita Omit). Lo que no sabe
// resolver lo dice con un error con el nombre del tipo: mejor fallar en `pnpm docs:api` que
// publicar una tabla incompleta.

import { dirname, join } from 'node:path'
import type { Decl, DtsModule, Member, TypeNode } from './dts.ts'

export interface Inherit {
  /** El tipo de React (`HTMLAttributes`, `ButtonHTMLAttributes`…). */
  attributes: string
  /** La etiqueta (`div`, `button`) o `null` si es un HTMLElement cualquiera. */
  element: string | null
  omit: string[]
}

interface Ctx {
  file: string
  env: Map<string, Bound>
}
interface Bound {
  node: TypeNode
  ctx: Ctx
}
export interface RMember {
  name: string
  optional: boolean
  type: TypeNode
  doc: string
  ctx: Ctx
}
export interface Branch {
  members: Map<string, RMember>
  inherits: Inherit[]
}

// Etiqueta de cada interfaz del DOM que aparece en src/.
const ELEMENTS: Record<string, string | null> = {
  HTMLElement: null,
  HTMLDivElement: 'div',
  HTMLSpanElement: 'span',
  HTMLButtonElement: 'button',
  HTMLAnchorElement: 'a',
  HTMLDialogElement: 'dialog',
  HTMLInputElement: 'input',
  HTMLTextAreaElement: 'textarea',
  HTMLSelectElement: 'select',
  HTMLHeadingElement: 'h2',
  HTMLParagraphElement: 'p',
  HTMLUListElement: 'ul',
  HTMLLIElement: 'li',
  HTMLHRElement: 'hr',
  HTMLLabelElement: 'label',
  HTMLLegendElement: 'legend',
  HTMLFieldSetElement: 'fieldset',
  HTMLDetailsElement: 'details',
  HTMLImageElement: 'img',
  SVGSVGElement: 'svg',
}

const KEYWORDS = new Set(['string', 'number', 'boolean', 'undefined', 'null', 'never', 'unknown', 'any', 'object', 'void', 'bigint', 'symbol'])

export class Resolver {
  readonly modules: Map<string, DtsModule>
  constructor(modules: Map<string, DtsModule>) {
    this.modules = modules
  }

  /** Busca un nombre visible en `file`: declarado ahí, importado de otro .d.ts o externo (react). */
  lookup(file: string, name: string): { decl: Decl; file: string } | { external: string; name: string } | null {
    const mod = this.modules.get(file)
    if (!mod) throw new Error(`módulo sin leer: ${file}`)
    const own = mod.decls.get(name)
    if (own) return { decl: own, file }
    const imp = mod.imports.get(name)
    if (!imp) return null
    if (!imp.from.startsWith('.')) return { external: imp.from, name: imp.imported }
    const target = dtsPath(file, imp.from)
    return this.lookupExported(target, imp.imported)
  }

  /** Un nombre exportado por `file`, siguiendo reexportaciones. */
  lookupExported(file: string, name: string): { decl: Decl; file: string } | { external: string; name: string } | null {
    const mod = this.modules.get(file)
    if (!mod) throw new Error(`módulo sin leer: ${file}`)
    const found = this.lookup(file, name)
    if (found) return found
    for (const re of mod.reexports) {
      const target = dtsPath(file, re.from)
      if (re.names === null) {
        const r = this.modules.has(target) ? this.lookupExported(target, name) : null
        if (r) return r
      } else {
        const hit = re.names.find((n) => n.name === name)
        if (hit) return this.lookupExported(target, hit.local)
      }
    }
    return null
  }

  branches(node: TypeNode, ctx: Ctx): Branch[] {
    switch (node.k) {
      case 'paren':
        return this.branches(node.type, ctx)
      case 'union':
        return node.types.flatMap((t) => this.branches(t, ctx))
      case 'inter':
        return node.types
          .map((t) => this.branches(t, ctx))
          .reduce((acc, next) => acc.flatMap((a) => next.map((b) => merge(a, b))))
      case 'obj':
        return [{ members: membersOf(node.members, ctx), inherits: [] }]
      case 'ref':
        return this.refBranches(node, ctx)
      case 'cond':
        // Solo la forma distributiva `T extends unknown ? X : never` (DistributiveOmit): las ramas ya
        // se reparten (Omit se aplica a cada una), así que vale la rama verdadera.
        if (node.extends.k === 'ref' && (node.extends.name === 'unknown' || node.extends.name === 'any'))
          return this.branches(node.then, ctx)
        throw new Error(`condicional no soportado: ${node.text}`)
      default:
        throw new Error(`no sé leer props de ${node.text}`)
    }
  }

  private refBranches(node: Extract<TypeNode, { k: 'ref' }>, ctx: Ctx): Branch[] {
    const bound = ctx.env.get(node.name)
    if (bound) return this.branches(bound.node, bound.ctx)
    if (node.name === 'Omit') {
      const keys = this.keys(node.args[1]!, ctx)
      return this.branches(node.args[0]!, ctx).map((b) => {
        const members = new Map([...b.members].filter(([k]) => !keys.has(k)))
        const inherits = b.inherits.map((i) => ({ ...i, omit: [...i.omit, ...[...keys].filter((k) => !i.omit.includes(k))] }))
        return { members, inherits }
      })
    }
    if (node.name === 'Extract') {
      const filter = this.branches(node.args[1]!, ctx)
      if (filter.length !== 1) throw new Error(`Extract con un filtro que no es un objeto: ${node.text}`)
      return this.branches(node.args[0]!, ctx).filter((b) => matches(b, filter[0]!))
    }
    const found = this.lookup(ctx.file, node.name)
    if (found && 'external' in found) {
      if (/(HTML|SVG)Attributes$|^SVGProps$/.test(found.name)) {
        const arg = node.args[0]
        const elementName = arg && arg.k === 'ref' ? arg.name : 'HTMLElement'
        if (!(elementName in ELEMENTS)) throw new Error(`elemento desconocido ${elementName}: sumarlo a ELEMENTS`)
        return [{ members: new Map(), inherits: [{ attributes: found.name, element: ELEMENTS[elementName]!, omit: [] }] }]
      }
      throw new Error(`tipo externo como props: ${node.text}`)
    }
    if (!found) throw new Error(`tipo sin encontrar: ${node.name} en ${ctx.file}`)
    const { decl, file } = found
    const env = new Map<string, Bound>()
    if (decl.kind === 'alias' || decl.kind === 'interface') {
      decl.params.forEach((p, i) => {
        const arg = node.args[i]
        if (arg) env.set(p, { node: arg, ctx })
      })
    }
    const inner: Ctx = { file, env }
    if (decl.kind === 'alias') return this.branches(decl.type, inner)
    if (decl.kind === 'interface') {
      // Las propias primero (son las del componente), después las heredadas de otras interfaces.
      let result: Branch[] = [{ members: membersOf(decl.members, inner), inherits: [] }]
      for (const ext of decl.extends) {
        const base = this.branches(ext, inner)
        result = result.flatMap((own) => base.map((b) => merge(own, b, true)))
      }
      return result
    }
    throw new Error(`${node.name} no es un tipo`)
  }

  /** Las claves de un tipo de claves (`'a' | 'b'`, `keyof X`, un alias o un parámetro). */
  keys(node: TypeNode, ctx: Ctx): Set<string> {
    switch (node.k) {
      case 'lit':
        return new Set([node.text.replace(/^['"]|['"]$/g, '')])
      case 'paren':
        return this.keys(node.type, ctx)
      case 'union':
        return new Set(node.types.flatMap((t) => [...this.keys(t, ctx)]))
      case 'keyof':
        return new Set(this.branches(node.type, ctx).flatMap((b) => [...b.members.keys()]))
      case 'ref': {
        const bound = ctx.env.get(node.name)
        if (bound) return this.keys(bound.node, bound.ctx)
        const found = this.lookup(ctx.file, node.name)
        if (found && 'decl' in found && found.decl.kind === 'alias') return this.keys(found.decl.type, { file: found.file, env: new Map() })
        throw new Error(`claves sin resolver: ${node.text}`)
      }
      default:
        throw new Error(`claves sin resolver: ${node.text}`)
    }
  }

  /** Valores literales de un tipo (`'a' | 'b'`, un alias de ellos, Extract y Exclude), o `null`. */
  literals(node: TypeNode, ctx: Ctx, seen = new Set<string>()): string[] | null {
    switch (node.k) {
      case 'lit':
        return [node.text]
      case 'paren':
        return this.literals(node.type, ctx, seen)
      case 'union': {
        const out: string[] = []
        for (const t of node.types) {
          const v = this.literals(t, ctx, seen)
          if (!v) return null
          out.push(...v)
        }
        return out
      }
      case 'ref': {
        if (node.name === 'Extract' || node.name === 'Exclude') {
          const all = this.literals(node.args[0]!, ctx, seen)
          const sel = this.literals(node.args[1]!, ctx, seen)
          if (!all || !sel) return null
          return all.filter((v) => sel.includes(v) === (node.name === 'Extract'))
        }
        const bound = ctx.env.get(node.name)
        if (bound) return this.literals(bound.node, bound.ctx, seen)
        if (KEYWORDS.has(node.name) || node.args.length || seen.has(node.name)) return null
        const found = this.lookup(ctx.file, node.name)
        if (!found || !('decl' in found) || found.decl.kind !== 'alias') return null
        seen.add(node.name)
        return this.literals(found.decl.type, { file: found.file, env: new Map() }, seen)
      }
      default:
        return null
    }
  }
}

function membersOf(members: Member[], ctx: Ctx): Map<string, RMember> {
  return new Map(members.map((m) => [m.name, { ...m, ctx }]))
}

/**
 * Une dos ramas de una intersección. Un miembro en las dos: gana `never` (la intersección lo
 * prohíbe); si no, el primero, completando el JSDoc con el del otro. `ownFirst` (interfaz con
 * `extends`): los miembros propios redefinen los heredados.
 */
function merge(a: Branch, b: Branch, ownFirst = false): Branch {
  const members = new Map(a.members)
  for (const [k, m] of b.members) {
    const prev = members.get(k)
    if (!prev) members.set(k, m)
    else if (!ownFirst && isNever(m) && !isNever(prev)) members.set(k, m)
    else if (!prev.doc && m.doc) members.set(k, { ...prev, doc: m.doc })
  }
  return { members, inherits: [...a.inherits, ...b.inherits] }
}

export function isNever(m: RMember): boolean {
  return m.type.k === 'ref' && m.type.name === 'never'
}

/** Los miembros de la unión sin `undefined` (lo agrega exactOptionalPropertyTypes). */
export function withoutUndefined(node: TypeNode): TypeNode[] {
  const parts = node.k === 'union' ? node.types : [node]
  return parts.filter((t) => !(t.k === 'ref' && t.name === 'undefined'))
}

/** Una rama pasa el filtro de Extract si cada clave del filtro tiene el mismo tipo o no está. */
function matches(branch: Branch, filter: Branch): boolean {
  for (const [k, f] of filter.members) {
    const m = branch.members.get(k)
    if (!m) continue
    const a = withoutUndefined(m.type).map((t) => t.text).join('|')
    const b = withoutUndefined(f.type).map((t) => t.text).join('|')
    if (a !== b) return false
  }
  return true
}

/** Ruta del .d.ts emitido para un import relativo de otro .d.ts (`./Button.tsx` → `./Button.d.ts`). */
export function dtsPath(fromFile: string, spec: string): string {
  return join(dirname(fromFile), spec).replace(/\.(tsx?|jsx?)$/, '.d.ts')
}
