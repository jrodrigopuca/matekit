// Lectura mínima de las tablas de una fuente (WOFF2 o TTF/OTF sin comprimir), sin dependencias:
// lo justo para pnpm fonts:fetch, que comprueba los ejes de los woff2 bajados y calcula las
// medidas del respaldo ajustado (ADR-0038). Formato: especificación WOFF2 del W3C
// (https://www.w3.org/TR/WOFF2/) y OpenType 1.9 (tablas head, hhea, OS/2, fvar, cmap, hmtx).
// No importa React, componentes ni tokens/ (mismas reglas que el resto de scripts/lib/).

import { brotliDecompressSync } from 'node:zlib'

// Índice de etiquetas conocidas de WOFF2 (§ 5.1, "Known Table Tags").
const KNOWN_TAGS = [
  'cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm', 'glyf', 'loca', 'prep',
  'CFF ', 'VORG', 'EBDT', 'EBLC', 'gasp', 'hdmx', 'kern', 'LTSH', 'PCLT', 'VDMX', 'vhea', 'vmtx', 'BASE',
  'GDEF', 'GPOS', 'GSUB', 'EBSC', 'JSTF', 'MATH', 'CBDT', 'CBLC', 'COLR', 'CPAL', 'SVG ', 'sbix', 'acnt',
  'avar', 'bdat', 'bloc', 'bsln', 'cvar', 'fdsc', 'feat', 'fmtx', 'fvar', 'gvar', 'hsty', 'just', 'lcar',
  'mort', 'morx', 'opbd', 'prop', 'trak', 'Zapf', 'Silf', 'Glat', 'Gloc', 'Feat', 'Sill',
]

interface RawTable {
  data: Buffer
  // Solo WOFF2: versión de transformación distinta de la nula (glyf, loca o hmtx transformadas).
  transformed: boolean
}

function readBase128(buf: Buffer, pos: { at: number }): number {
  let value = 0
  for (let i = 0; i < 5; i++) {
    const byte = buf.readUInt8(pos.at++)
    if (i === 0 && byte === 0x80) throw new Error('WOFF2: UIntBase128 con un cero inicial')
    value = value * 128 + (byte & 0x7f)
    if ((byte & 0x80) === 0) return value
  }
  throw new Error('WOFF2: UIntBase128 de más de 5 bytes')
}

function woff2Tables(buf: Buffer): Map<string, RawTable> {
  const numTables = buf.readUInt16BE(12)
  const totalCompressedSize = buf.readUInt32BE(20)
  const pos = { at: 48 }
  const entries: Array<{ tag: string; length: number; transformed: boolean }> = []
  for (let i = 0; i < numTables; i++) {
    const flags = buf.readUInt8(pos.at++)
    const index = flags & 0x3f
    const version = flags >> 6
    let tag: string
    if (index === 63) {
      tag = buf.toString('latin1', pos.at, pos.at + 4)
      pos.at += 4
    } else {
      tag = KNOWN_TAGS[index] ?? '????'
    }
    const origLength = readBase128(buf, pos)
    // glyf y loca: la versión 0 es la transformada y la 3 la nula; las demás tablas, al revés.
    const transformed = tag === 'glyf' || tag === 'loca' ? version !== 3 : version !== 0
    const length = transformed ? readBase128(buf, pos) : origLength
    entries.push({ tag, length, transformed })
  }
  const stream = brotliDecompressSync(buf.subarray(pos.at, pos.at + totalCompressedSize))
  const tables = new Map<string, RawTable>()
  let offset = 0
  for (const e of entries) {
    tables.set(e.tag, { data: stream.subarray(offset, offset + e.length), transformed: e.transformed })
    offset += e.length
  }
  return tables
}

function sfntTables(buf: Buffer): Map<string, RawTable> {
  const numTables = buf.readUInt16BE(4)
  const tables = new Map<string, RawTable>()
  for (let i = 0; i < numTables; i++) {
    const rec = 12 + i * 16
    const tag = buf.toString('latin1', rec, rec + 4)
    const offset = buf.readUInt32BE(rec + 8)
    const length = buf.readUInt32BE(rec + 12)
    tables.set(tag, { data: buf.subarray(offset, offset + length), transformed: false })
  }
  return tables
}

export interface FontAxis {
  tag: string
  min: number
  default: number
  max: number
}

export interface FontMetrics {
  unitsPerEm: number
  hhea: { ascender: number; descender: number; lineGap: number }
  typo: { ascender: number; descender: number; lineGap: number; useTypoMetrics: boolean }
  win: { ascent: number; descent: number }
  capHeight: number
  xHeight: number
  axes: FontAxis[]
  /** Versión de la tabla name (identificador 5), por ejemplo "Version 3.200". */
  version: string
  /** Avance (en unidades de la fuente) de un carácter en la instancia por defecto; undefined si no está. */
  advance: (char: string) => number | undefined
}

const fixed = (b: Buffer, at: number): number => b.readInt32BE(at) / 65536

function readAxes(fvar: Buffer | undefined): FontAxis[] {
  if (!fvar) return []
  const axesOffset = fvar.readUInt16BE(4)
  const count = fvar.readUInt16BE(8)
  const size = fvar.readUInt16BE(10)
  const axes: FontAxis[] = []
  for (let i = 0; i < count; i++) {
    const at = axesOffset + i * size
    axes.push({
      tag: fvar.toString('latin1', at, at + 4),
      min: fixed(fvar, at + 4),
      default: fixed(fvar, at + 8),
      max: fixed(fvar, at + 12),
    })
  }
  return axes
}

// cmap: subtabla Unicode de formato 4 (BMP) o 12 (completa). Alcanza para el texto de muestra.
function readCmap(cmap: Buffer): (code: number) => number {
  const count = cmap.readUInt16BE(2)
  let best: { format: number; at: number } | undefined
  for (let i = 0; i < count; i++) {
    const rec = 4 + i * 8
    const platform = cmap.readUInt16BE(rec)
    const encoding = cmap.readUInt16BE(rec + 2)
    const at = cmap.readUInt32BE(rec + 4)
    const format = cmap.readUInt16BE(at)
    const unicode = platform === 0 || (platform === 3 && (encoding === 1 || encoding === 10))
    if (unicode && (format === 12 || (format === 4 && best?.format !== 12))) best = { format, at }
  }
  if (!best) throw new Error('cmap: sin subtabla Unicode de formato 4 o 12')
  const { format, at } = best
  if (format === 12) {
    const groups = cmap.readUInt32BE(at + 12)
    return (code) => {
      for (let g = 0; g < groups; g++) {
        const r = at + 16 + g * 12
        const start = cmap.readUInt32BE(r)
        const end = cmap.readUInt32BE(r + 4)
        if (code >= start && code <= end) return cmap.readUInt32BE(r + 8) + (code - start)
      }
      return 0
    }
  }
  const segX2 = cmap.readUInt16BE(at + 6)
  const ends = at + 14
  const starts = ends + segX2 + 2
  const deltas = starts + segX2
  const offsets = deltas + segX2
  return (code) => {
    for (let s = 0; s < segX2; s += 2) {
      if (code > cmap.readUInt16BE(ends + s)) continue
      const start = cmap.readUInt16BE(starts + s)
      if (code < start) return 0
      const delta = cmap.readInt16BE(deltas + s)
      const rangeOffset = cmap.readUInt16BE(offsets + s)
      if (rangeOffset === 0) return (code + delta) & 0xffff
      const glyph = cmap.readUInt16BE(offsets + s + rangeOffset + (code - start) * 2)
      return glyph === 0 ? 0 : (glyph + delta) & 0xffff
    }
    return 0
  }
}

// name: el registro de Windows (plataforma 3, Unicode BMP) en UTF-16BE.
function readName(name: Buffer | undefined, id: number): string {
  if (!name) return ''
  const count = name.readUInt16BE(2)
  const strings = name.readUInt16BE(4)
  for (let i = 0; i < count; i++) {
    const rec = 6 + i * 12
    if (name.readUInt16BE(rec) !== 3 || name.readUInt16BE(rec + 6) !== id) continue
    const length = name.readUInt16BE(rec + 8)
    const at = strings + name.readUInt16BE(rec + 10)
    return Buffer.from(name.subarray(at, at + length)).swap16().toString('utf16le')
  }
  return ''
}

/** Lee las medidas de una fuente WOFF2 o TTF/OTF. */
export function readFontMetrics(buf: Buffer): FontMetrics {
  const signature = buf.toString('latin1', 0, 4)
  const tables = signature === 'wOF2' ? woff2Tables(buf) : sfntTables(buf)
  const get = (tag: string): RawTable => {
    const t = tables.get(tag)
    if (!t) throw new Error(`Falta la tabla ${tag}`)
    return t
  }
  const head = get('head').data
  const hhea = get('hhea').data
  const os2 = get('OS/2').data
  const numberOfHMetrics = hhea.readUInt16BE(34)
  const hmtx = get('hmtx')
  // hmtx transformada (WOFF2 § 5.4): un byte de banderas y después los avances, igual que la
  // nula; solo faltan los lsb, que acá no se usan.
  const advancesAt = hmtx.transformed ? 1 : 0
  const advanceStride = hmtx.transformed ? 2 : 4
  const glyphOf = readCmap(get('cmap').data)
  const fsSelection = os2.readUInt16BE(62)
  return {
    unitsPerEm: head.readUInt16BE(18),
    hhea: { ascender: hhea.readInt16BE(4), descender: hhea.readInt16BE(6), lineGap: hhea.readInt16BE(8) },
    typo: {
      ascender: os2.readInt16BE(68),
      descender: os2.readInt16BE(70),
      lineGap: os2.readInt16BE(72),
      useTypoMetrics: (fsSelection & (1 << 7)) !== 0,
    },
    win: { ascent: os2.readUInt16BE(74), descent: os2.readUInt16BE(76) },
    xHeight: os2.length >= 90 ? os2.readInt16BE(86) : 0,
    capHeight: os2.length >= 90 ? os2.readInt16BE(88) : 0,
    axes: readAxes(tables.get('fvar')?.data),
    version: readName(tables.get('name')?.data, 5),
    advance: (char) => {
      const glyph = glyphOf(char.codePointAt(0) ?? 0)
      if (glyph === 0) return undefined
      const i = Math.min(glyph, numberOfHMetrics - 1)
      return hmtx.data.readUInt16BE(advancesAt + i * advanceStride)
    },
  }
}
