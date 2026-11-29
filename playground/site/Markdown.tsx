// Markdown corto del JSDoc (y de textos de las páginas): párrafos, listas con viñetas (anidadas por
// sangría), bloques de código con ```, `código`, **negrita** y [enlaces](url). Sin dependencias
// (D7: "con `código` y enlaces"); lo que no reconoce queda como texto.
import { Fragment, type ReactNode } from 'react'

const INLINE = /(`[^`]+`)|(\*\*[^*]+\*\*)|\[([^\]]+)\]\(([^)\s]+)\)/g

export function inline(text: string): ReactNode[] {
  const out: ReactNode[] = []
  let last = 0
  for (const m of text.matchAll(INLINE)) {
    if (m.index > last) out.push(text.slice(last, m.index))
    const key = out.length
    if (m[1]) out.push(<code key={key}>{m[1].slice(1, -1)}</code>)
    else if (m[2]) out.push(<strong key={key}>{inline(m[2].slice(2, -2))}</strong>)
    else if (m[3] && m[4]) {
      // Los enlaces relativos del JSDoc apuntan al repositorio, no al sitio.
      const href = /^(https?:|#)/.test(m[4]) ? m[4] : `https://github.com/jrodrigopuca/matekit/blob/main/${m[4].replace(/^(\.\.\/)+/, '')}`
      out.push(
        <a key={key} href={href}>
          {inline(m[3])}
        </a>,
      )
    }
    last = m.index + m[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

const indentOf = (line: string) => /^ */.exec(line)![0].length

function blocks(lines: string[]): ReactNode[] {
  const out: ReactNode[] = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]!
    if (!line.trim()) {
      i++
      continue
    }
    const indent = indentOf(line)
    const body = line.slice(indent)
    if (body.startsWith('```')) {
      const code: string[] = []
      i++
      while (i < lines.length && !lines[i]!.trim().startsWith('```')) code.push(lines[i]!.slice(Math.min(indent, indentOf(lines[i]!))))
      i++
      out.push(
        <pre key={out.length} className="site-code">
          <code>{code.join('\n')}</code>
        </pre>,
      )
      continue
    }
    if (body.startsWith('- ')) {
      const items: string[][] = []
      while (i < lines.length) {
        const l = lines[i]!
        if (indentOf(l) === indent && l.slice(indent).startsWith('- ')) {
          items.push([l.slice(indent + 2)])
          i++
        } else if (!l.trim() || indentOf(l) > indent) {
          // Continuación del ítem (o línea en blanco dentro de él, si sigue con sangría).
          if (!l.trim() && !(lines[i + 1] && indentOf(lines[i + 1]!) > indent)) break
          items.at(-1)!.push(l.slice(Math.min(indentOf(l), indent + 2)))
          i++
        } else break
      }
      out.push(
        <ul key={out.length}>
          {items.map((item, k) => (
            <li key={k}>{blocks(item)}</li>
          ))}
        </ul>,
      )
      continue
    }
    const para: string[] = []
    while (i < lines.length && lines[i]!.trim() && !/^\s*(- |```)/.test(lines[i]!)) para.push(lines[i++]!.trim())
    out.push(<p key={out.length}>{inline(para.join(' '))}</p>)
  }
  return out
}

/** Bloques de Markdown corto. `inline` sin párrafos: para una celda o una línea. */
export function Markdown({ text, inline: asInline = false }: { text: string; inline?: boolean }) {
  if (asInline) return <Fragment>{inline(text.replace(/\s+/g, ' '))}</Fragment>
  return <Fragment>{blocks(text.split('\n'))}</Fragment>
}
