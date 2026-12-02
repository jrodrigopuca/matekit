// Módulo interno, puro (sin DOM ni React): los keylines del carrusel de Material 3, portados de
// Jetpack Compose (ADR-0051). Lo usa la parte cliente del Carousel para calcular, cada vez que cambia
// el tamaño, el tamaño del ítem grande, la máscara y el corrimiento de cada ítem según el
// desplazamiento, y la posición de ajuste de cada ítem.
//
// Origen: androidx/androidx, compose/material3/material3/src/commonMain/kotlin/androidx/compose/
// material3/carousel/ (Arrangement.kt, Keylines.kt, KeylineList.kt, Strategy.kt,
// KeylineSnapPosition.kt y la parte de Carousel.kt que ubica cada ítem, Modifier.carouselItem), en el
// commit a139d58b4e (2026-10-02).
//
// Copyright 2023 The Android Open Source Project
//
// Licensed under the Apache License, Version 2.0 (the "License"); you may not use this file except in
// compliance with the License. You may obtain a copy of the License at
// http://www.apache.org/licenses/LICENSE-2.0
// Unless required by applicable law or agreed to in writing, software distributed under the License
// is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
// implied. See the License for the specific language governing permissions and limitations under
// the License.
//
// Cambios respecto del original: funciones y objetos planos en lugar de clases; sin densidad (todo en
// px CSS); sin orientación vertical; el estado de un ítem se pide con el desplazamiento en px (el
// `scrollLeft` de la web, que en la fila de matekit coincide con el desplazamiento del pager de
// Compose: los ítems miden lo mismo y van uno tras otro). El signo del corrimiento en RTL lo pone
// quien llama.

/** Tamaño del ancla a cada lado, fuera de la vista (`CarouselDefaults.AnchorSize`). */
export const ANCHOR_SIZE = 10
/** Ancho mínimo y máximo del ítem chico (`CarouselDefaults.MinSmallItemSize`, `MaxSmallItemSize`). */
export const MIN_SMALL_ITEM_SIZE = 40
export const MAX_SMALL_ITEM_SIZE = 56
const MEDIUM_ITEM_FLEX = 0.1
const MEDIUM_LARGE_DIFF_THRESHOLD = 0.85

export interface Keyline {
  size: number
  offset: number
  unadjustedOffset: number
  isFocal: boolean
  isAnchor: boolean
  isPivot: boolean
  cutoff: number
}

export type KeylineList = readonly Keyline[]

// --- Arrangement.kt ---

export interface Arrangement {
  priority: number
  smallSize: number
  smallCount: number
  mediumSize: number
  mediumCount: number
  largeSize: number
  largeCount: number
}

function isValid(a: Arrangement): boolean {
  if (a.largeCount > 0 && a.smallCount > 0 && a.mediumCount > 0) return a.largeSize > a.mediumSize && a.mediumSize > a.smallSize
  if (a.largeCount > 0 && a.smallCount > 0) return a.largeSize > a.smallSize
  return true
}

function cost(a: Arrangement, targetLargeSize: number): number {
  return isValid(a) ? Math.abs(targetLargeSize - a.largeSize) * a.priority : Number.MAX_VALUE
}

export const arrangementItemCount = (a: Arrangement) => a.largeCount + a.mediumCount + a.smallCount

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max)

function fit(
  priority: number,
  availableSpace: number,
  itemSpacing: number,
  smallCount: number,
  smallSize: number,
  minSmallSize: number,
  maxSmallSize: number,
  mediumCount: number,
  mediumSize: number,
  largeCount: number,
  largeSize: number,
): Arrangement {
  const total = largeCount + mediumCount + smallCount
  const space = availableSpace - (total - 1) * itemSpacing
  let small = clamp(smallSize, minSmallSize, maxSmallSize)
  const delta = space - (largeSize * largeCount + mediumSize * mediumCount + small * smallCount)
  if (smallCount > 0 && delta > 0) small += Math.min(delta / smallCount, maxSmallSize - small)
  else if (smallCount > 0 && delta < 0) small += Math.max(delta / smallCount, minSmallSize - small)
  small = smallCount > 0 ? small : 0
  let large = (space - (smallCount + mediumCount / 2) * small) / (largeCount + mediumCount / 2)
  let medium = (large + small) / 2
  if (mediumCount > 0 && large !== largeSize) {
    const targetAdjustment = (largeSize - large) * largeCount
    const flex = medium * MEDIUM_ITEM_FLEX * mediumCount
    const distribute = Math.min(Math.abs(targetAdjustment), flex)
    if (targetAdjustment > 0) {
      medium -= distribute / mediumCount
      large += distribute / largeCount
    } else {
      medium += distribute / mediumCount
      large -= distribute / largeCount
    }
  }
  return { priority, smallSize: small, smallCount, mediumSize: medium, mediumCount, largeSize: large, largeCount }
}

/** El arreglo de menor costo (`Arrangement.findLowestCostArrangement`). */
export function findLowestCostArrangement(
  availableSpace: number,
  itemSpacing: number,
  targetSmallSize: number,
  minSmallSize: number,
  maxSmallSize: number,
  smallCounts: readonly number[],
  targetMediumSize: number,
  mediumCounts: readonly number[],
  targetLargeSize: number,
  largeCounts: readonly number[],
): Arrangement | null {
  let best: Arrangement | null = null
  let priority = 1
  for (const largeCount of largeCounts) {
    for (const mediumCount of mediumCounts) {
      for (const smallCount of smallCounts) {
        const a = fit(priority, availableSpace, itemSpacing, smallCount, targetSmallSize, minSmallSize, maxSmallSize, mediumCount, targetMediumSize, largeCount, targetLargeSize)
        if (best === null || cost(a, targetLargeSize) < cost(best, targetLargeSize)) {
          best = a
          if (cost(best, targetLargeSize) === 0) return best
        }
        priority++
      }
    }
  }
  return best
}

// --- KeylineList.kt ---

interface TmpKeyline {
  size: number
  isAnchor: boolean
}

const isCutoffLeft = (size: number, offset: number) => offset - size / 2 < 0 && offset + size / 2 > 0
const isCutoffRight = (size: number, offset: number, mainAxis: number) => offset - size / 2 < mainAxis && offset + size / 2 > mainAxis

function focalRange(tmp: readonly TmpKeyline[]): [first: number, last: number, size: number] {
  let first = -1
  let size = 0
  tmp.forEach((k, i) => {
    if (!k.isAnchor && k.size > size) {
      first = i
      size = k.size
    }
  })
  if (first < 0) return [-1, -1, 0]
  let last = first
  while (last < tmp.length - 1 && tmp[last + 1]!.size === size) last++
  return [first, last, size]
}

function createKeylinesWithPivot(
  pivotIndex: number,
  pivotOffset: number,
  firstFocalIndex: number,
  lastFocalIndex: number,
  itemMainAxisSize: number,
  mainAxis: number,
  itemSpacing: number,
  tmp: readonly TmpKeyline[],
): Keyline[] {
  const pivot = tmp[pivotIndex]
  if (!pivot) return []
  const focal = (i: number) => i >= firstFocalIndex && i <= lastFocalIndex
  const keylines: Keyline[] = []
  const pivotCutoff = isCutoffLeft(pivot.size, pivotOffset)
    ? pivotOffset - pivot.size / 2
    : isCutoffRight(pivot.size, pivotOffset, mainAxis)
      ? pivotOffset + pivot.size / 2 - mainAxis
      : 0
  keylines.push({ size: pivot.size, offset: pivotOffset, unadjustedOffset: pivotOffset, isFocal: focal(pivotIndex), isAnchor: pivot.isAnchor, isPivot: true, cutoff: pivotCutoff })

  let offset = pivotOffset - itemMainAxisSize / 2 - itemSpacing
  let unadjusted = pivotOffset - itemMainAxisSize / 2 - itemSpacing
  for (let i = pivotIndex - 1; i >= 0; i--) {
    const k = tmp[i]!
    const kOffset = offset - k.size / 2
    const kUnadjusted = unadjusted - itemMainAxisSize / 2
    const cutoff = isCutoffLeft(k.size, kOffset) ? Math.abs(kOffset - k.size / 2) : 0
    keylines.unshift({ size: k.size, offset: kOffset, unadjustedOffset: kUnadjusted, isFocal: focal(i), isAnchor: k.isAnchor, isPivot: false, cutoff })
    offset -= k.size + itemSpacing
    unadjusted -= itemMainAxisSize + itemSpacing
  }

  offset = pivotOffset + itemMainAxisSize / 2 + itemSpacing
  unadjusted = pivotOffset + itemMainAxisSize / 2 + itemSpacing
  for (let i = pivotIndex + 1; i < tmp.length; i++) {
    const k = tmp[i]!
    const kOffset = offset + k.size / 2
    const kUnadjusted = unadjusted + itemMainAxisSize / 2
    const cutoff = isCutoffRight(k.size, kOffset, mainAxis) ? kOffset + k.size / 2 - mainAxis : 0
    keylines.push({ size: k.size, offset: kOffset, unadjustedOffset: kUnadjusted, isFocal: focal(i), isAnchor: k.isAnchor, isPivot: false, cutoff })
    offset += k.size + itemSpacing
    unadjusted += itemMainAxisSize + itemSpacing
  }
  return keylines
}

export type Alignment = 'start' | 'center' | 'end'

function keylineListWithAlignment(mainAxis: number, itemSpacing: number, alignment: Alignment, tmp: readonly TmpKeyline[]): KeylineList {
  const [first, last, focalSize] = focalRange(tmp)
  if (first < 0) return []
  const focalItemCount = last - first
  let pivotOffset: number
  if (alignment === 'center') {
    const split = itemSpacing === 0 || focalItemCount % 2 === 0 ? 0 : itemSpacing / 2
    const spaceCounts = Math.trunc(focalItemCount / 2) * itemSpacing
    pivotOffset = mainAxis / 2 - (focalSize / 2) * focalItemCount - split - spaceCounts
  } else if (alignment === 'end') pivotOffset = mainAxis - focalSize / 2
  else pivotOffset = focalSize / 2
  return createKeylinesWithPivot(first, pivotOffset, first, last, focalSize, mainAxis, itemSpacing, tmp)
}

/** Una lista de keylines a partir de los tamaños (`keylineListOf` con alineación; para las pruebas). */
export function keylineListFromSizes(mainAxis: number, itemSpacing: number, alignment: Alignment, items: readonly { size: number; isAnchor?: boolean }[]): KeylineList {
  return keylineListWithAlignment(mainAxis, itemSpacing, alignment, items.map((k) => ({ size: k.size, isAnchor: !!k.isAnchor })))
}

function keylineListWithPivot(mainAxis: number, itemSpacing: number, pivotIndex: number, pivotOffset: number, tmp: readonly TmpKeyline[]): KeylineList {
  const [first, last, focalSize] = focalRange(tmp)
  return createKeylinesWithPivot(pivotIndex, pivotOffset, first, last, focalSize, mainAxis, itemSpacing, tmp)
}

const firstFocalIndex = (l: KeylineList) => l.findIndex((k) => k.isFocal)
const lastFocalIndex = (l: KeylineList) => l.findLastIndex((k) => k.isFocal)
const firstNonAnchorIndex = (l: KeylineList) => l.findIndex((k) => !k.isAnchor)
const lastNonAnchorIndex = (l: KeylineList) => l.findLastIndex((k) => !k.isAnchor)
const pivotIndexOf = (l: KeylineList) => l.findIndex((k) => k.isPivot)
export const focalCount = (l: KeylineList) => lastFocalIndex(l) - firstFocalIndex(l) + 1

function isFirstFocalItemAtStartOfContainer(l: KeylineList): boolean {
  const f = l[firstFocalIndex(l)]!
  return f.offset - f.size / 2 >= 0 && firstFocalIndex(l) === firstNonAnchorIndex(l)
}

function isLastFocalItemAtEndOfContainer(l: KeylineList, mainAxis: number): boolean {
  const f = l[lastFocalIndex(l)]!
  return f.offset + f.size / 2 <= mainAxis && lastFocalIndex(l) === lastNonAnchorIndex(l)
}

function firstIndexAfterFocalRangeWithSize(l: KeylineList, size: number): number {
  for (let i = lastFocalIndex(l); i < l.length; i++) if (l[i]!.size === size) return i
  return l.length - 1
}

function lastIndexBeforeFocalRangeWithSize(l: KeylineList, size: number): number {
  for (let i = firstFocalIndex(l) - 1; i >= 0; i--) if (l[i]!.size === size) return i
  return 0
}

function keylineBefore(l: KeylineList, unadjustedOffset: number): Keyline {
  for (let i = l.length - 1; i >= 0; i--) if (l[i]!.unadjustedOffset < unadjustedOffset) return l[i]!
  return l[0]!
}

function keylineAfter(l: KeylineList, unadjustedOffset: number): Keyline {
  return l.find((k) => k.unadjustedOffset >= unadjustedOffset) ?? l[l.length - 1]!
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t

function lerpKeyline(a: Keyline, b: Keyline, t: number): Keyline {
  return {
    size: mix(a.size, b.size, t),
    offset: mix(a.offset, b.offset, t),
    unadjustedOffset: mix(a.unadjustedOffset, b.unadjustedOffset, t),
    isFocal: t < 0.5 ? a.isFocal : b.isFocal,
    isAnchor: t < 0.5 ? a.isAnchor : b.isAnchor,
    isPivot: t < 0.5 ? a.isPivot : b.isPivot,
    cutoff: mix(a.cutoff, b.cutoff, t),
  }
}

const lerpList = (a: KeylineList, b: KeylineList, t: number): KeylineList => a.map((k, i) => lerpKeyline(k, b[i]!, t))

// --- Keylines.kt ---

/** Tamaños de los ítems, para que las funciones de cada layout reciban lo mismo. */
export interface KeylineInput {
  /** Ancho útil del contenedor (sin los rellenos). */
  availableSpace: number
  itemSpacing: number
  itemCount: number
  /** El ancho que busca el ítem grande (`preferredItemWidth`). */
  preferredItemSize: number
  minSmallItemSize?: number | undefined
  maxSmallItemSize?: number | undefined
}

function leftAligned(mainAxis: number, itemSpacing: number, leftAnchor: number, rightAnchor: number, a: Arrangement): KeylineList {
  const tmp: TmpKeyline[] = [{ size: leftAnchor, isAnchor: true }]
  for (let i = 0; i < a.largeCount; i++) tmp.push({ size: a.largeSize, isAnchor: false })
  for (let i = 0; i < a.mediumCount; i++) tmp.push({ size: a.mediumSize, isAnchor: false })
  for (let i = 0; i < a.smallCount; i++) tmp.push({ size: a.smallSize, isAnchor: false })
  tmp.push({ size: rightAnchor, isAnchor: true })
  return keylineListWithAlignment(mainAxis, itemSpacing, 'start', tmp)
}

function centerAligned(mainAxis: number, itemSpacing: number, leftAnchor: number, rightAnchor: number, a: Arrangement): KeylineList {
  const tmp: TmpKeyline[] = [{ size: leftAnchor, isAnchor: true }]
  const half = (n: number, size: number) => {
    for (let i = 0; i < Math.trunc(n / 2); i++) tmp.push({ size, isAnchor: false })
  }
  half(a.smallCount, a.smallSize)
  half(a.mediumCount, a.mediumSize)
  for (let i = 0; i < a.largeCount; i++) tmp.push({ size: a.largeSize, isAnchor: false })
  half(a.mediumCount, a.mediumSize)
  half(a.smallCount, a.smallSize)
  tmp.push({ size: rightAnchor, isAnchor: true })
  return keylineListWithAlignment(mainAxis, itemSpacing, 'center', tmp)
}

function largeCountRange(min: number, max: number): number[] {
  return Array.from({ length: max - min + 1 }, (_, i) => max - i)
}

/** Multi-browse: grandes, un mediano y un chico (`multiBrowseKeylineList`). */
export function multiBrowseKeylines(input: KeylineInput): KeylineList {
  const { availableSpace: W, itemSpacing, itemCount, preferredItemSize } = input
  const minS = input.minSmallItemSize ?? MIN_SMALL_ITEM_SIZE
  const maxS = input.maxSmallItemSize ?? MAX_SMALL_ITEM_SIZE
  if (W <= 0 || preferredItemSize <= 0) return []
  let smallCounts = [1]
  const mediumCounts = [1, 0]
  const targetLarge = Math.min(preferredItemSize, W)
  const targetSmall = clamp(targetLarge / 3, minS, maxS)
  const targetMedium = (targetLarge + targetSmall) / 2
  if (W < minS * 2) smallCounts = [0]
  const minAvailableLargeSpace = W - targetMedium * Math.max(...mediumCounts) - maxS * Math.max(...smallCounts)
  const minLarge = Math.max(1, Math.floor(minAvailableLargeSpace / targetLarge))
  const maxLarge = Math.ceil(W / targetLarge)
  const largeCounts = largeCountRange(minLarge, maxLarge)
  let a = findLowestCostArrangement(W, itemSpacing, targetSmall, minS, maxS, smallCounts, targetMedium, mediumCounts, targetLarge, largeCounts)
  if (a && arrangementItemCount(a) > itemCount) {
    let surplus = arrangementItemCount(a) - itemCount
    let smallCount = a.smallCount
    let mediumCount = a.mediumCount
    while (surplus > 0) {
      if (smallCount > 0) smallCount -= 1
      else if (mediumCount > 1) mediumCount -= 1
      surplus -= 1
    }
    a = findLowestCostArrangement(W, itemSpacing, targetSmall, minS, maxS, [smallCount], targetMedium, [mediumCount], targetLarge, largeCounts)
  }
  if (!a) return []
  return leftAligned(W, itemSpacing, ANCHOR_SIZE, ANCHOR_SIZE, a)
}

/**
 * Hero: grandes y un chico (dos con `centered`), sin medianos (`heroKeylineList`). Para la entrega
 * B del ADR-0051; el Carousel todavía no lo expone.
 */
export function heroKeylines(input: Omit<KeylineInput, 'preferredItemSize'> & { centered?: boolean | undefined; preferredItemSize: number | null }): KeylineList {
  const { availableSpace: W, itemSpacing, itemCount } = input
  const minS = input.minSmallItemSize ?? MIN_SMALL_ITEM_SIZE
  const maxS = input.maxSmallItemSize ?? MAX_SMALL_ITEM_SIZE
  if (W <= 0) return []
  const shouldCenter = !!input.centered && itemCount >= 3
  let smallCounts = itemCount <= 1 ? [0] : shouldCenter ? [2] : [1]
  const targetLarge = Math.min(input.preferredItemSize ?? W, W)
  const targetSmall = clamp(targetLarge / 3, minS, maxS)
  const fullscreenThreshold = minS * Math.max(...smallCounts) + minS * 1.25
  if (W < fullscreenThreshold) smallCounts = [0]
  const minAvailableLargeSpace = W - minS * Math.max(...smallCounts)
  const minLarge = Math.max(1, Math.floor(minAvailableLargeSpace / targetLarge))
  const maxLarge = Math.ceil(W / targetLarge)
  const a = findLowestCostArrangement(W, itemSpacing, targetSmall, minS, maxS, smallCounts, 0, [0], targetLarge, largeCountRange(minLarge, maxLarge))
  if (!a) return []
  return shouldCenter && itemCount >= arrangementItemCount(a)
    ? centerAligned(W, itemSpacing, ANCHOR_SIZE, ANCHOR_SIZE, a)
    : leftAligned(W, itemSpacing, ANCHOR_SIZE, ANCHOR_SIZE, a)
}

// --- Strategy.kt ---

function shiftedForContentPadding(from: KeylineList, mainAxis: number, itemSpacing: number, contentPadding: number, pivot: Keyline, pivotIndex: number): KeylineList {
  const nonAnchors = from.filter((k) => !k.isAnchor).length
  const reduction = contentPadding / nonAnchors
  const next = keylineListWithPivot(
    mainAxis,
    itemSpacing,
    pivotIndex,
    pivot.offset - reduction / 2 + contentPadding,
    from.map((k) => ({ size: k.size - Math.abs(reduction), isAnchor: k.isAnchor })),
  )
  return next.map((k, i) => ({ ...k, unadjustedOffset: from[i]!.unadjustedOffset }))
}

function moveAndShift(from: KeylineList, srcIndex: number, dstIndex: number, mainAxis: number, itemSpacing: number): KeylineList {
  const dir = srcIndex > dstIndex ? 1 : -1
  const src = from[srcIndex]!
  const pivot = from[pivotIndexOf(from)]!
  const delta = (src.size - src.cutoff + itemSpacing) * dir
  const moved = [...from]
  moved.splice(srcIndex, 1)
  moved.splice(dstIndex, 0, src)
  return keylineListWithPivot(mainAxis, itemSpacing, pivotIndexOf(from) + dir, pivot.offset + delta, moved.map((k) => ({ size: k.size, isAnchor: k.isAnchor })))
}

function startSteps(def: KeylineList, mainAxis: number, itemSpacing: number, beforePadding: number): KeylineList[] {
  if (def.length === 0) return []
  const steps: KeylineList[] = [def]
  if (isFirstFocalItemAtStartOfContainer(def)) {
    if (beforePadding !== 0) steps.push(shiftedForContentPadding(def, mainAxis, itemSpacing, beforePadding, def[firstFocalIndex(def)]!, firstFocalIndex(def)))
    return steps
  }
  const start = firstNonAnchorIndex(def)
  const end = firstFocalIndex(def)
  const n = end - start
  if (n <= 0 && def[firstFocalIndex(def)]!.cutoff > 0) {
    steps.push(moveAndShift(def, 0, 0, mainAxis, itemSpacing))
    return steps
  }
  for (let i = 0; i < n; i++) {
    const prev = steps[steps.length - 1]!
    const original = start + i
    let dst = def.length - 1
    if (original > 0) dst = firstIndexAfterFocalRangeWithSize(prev, def[original - 1]!.size) - 1
    steps.push(moveAndShift(prev, firstNonAnchorIndex(def), dst, mainAxis, itemSpacing))
  }
  if (beforePadding !== 0) {
    const last = steps[steps.length - 1]!
    steps[steps.length - 1] = shiftedForContentPadding(last, mainAxis, itemSpacing, beforePadding, last[firstFocalIndex(last)]!, firstFocalIndex(last))
  }
  return steps
}

function endSteps(def: KeylineList, mainAxis: number, itemSpacing: number, afterPadding: number): KeylineList[] {
  if (def.length === 0) return []
  const steps: KeylineList[] = [def]
  if (isLastFocalItemAtEndOfContainer(def, mainAxis)) {
    if (afterPadding !== 0) steps.push(shiftedForContentPadding(def, mainAxis, itemSpacing, -afterPadding, def[lastFocalIndex(def)]!, lastFocalIndex(def)))
    return steps
  }
  const start = lastFocalIndex(def)
  const end = lastNonAnchorIndex(def)
  const n = end - start
  if (n <= 0 && def[lastFocalIndex(def)]!.cutoff > 0) {
    steps.push(moveAndShift(def, 0, 0, mainAxis, itemSpacing))
    return steps
  }
  for (let i = 0; i < n; i++) {
    const prev = steps[steps.length - 1]!
    const original = end - i
    let dst = 0
    if (original < def.length - 1) dst = lastIndexBeforeFocalRangeWithSize(prev, def[original + 1]!.size) + 1
    steps.push(moveAndShift(prev, lastNonAnchorIndex(def), dst, mainAxis, itemSpacing))
  }
  if (afterPadding !== 0) {
    const last = steps[steps.length - 1]!
    steps[steps.length - 1] = shiftedForContentPadding(last, mainAxis, itemSpacing, -afterPadding, last[lastFocalIndex(last)]!, lastFocalIndex(last))
  }
  return steps
}

function interpolationPoints(total: number, steps: readonly KeylineList[], shiftingLeft: boolean): number[] {
  const points = [0]
  if (total === 0 || steps.length === 0) return points
  for (let i = 1; i < steps.length; i++) {
    const prev = steps[i - 1]!
    const curr = steps[i]!
    const shifted = shiftingLeft
      ? curr[0]!.unadjustedOffset - prev[0]!.unadjustedOffset
      : prev[prev.length - 1]!.unadjustedOffset - curr[curr.length - 1]!.unadjustedOffset
    points.push(i === steps.length - 1 ? 1 : points[i - 1]! + shifted / total)
  }
  return points
}

function lerpRange(outMin: number, outMax: number, inMin: number, inMax: number, value: number): number {
  if (value <= inMin) return outMin
  if (value >= inMax) return outMax
  return mix(outMin, outMax, (value - inMin) / (inMax - inMin))
}

/** Los keylines de un contenedor y lo que se deriva de ellos (`Strategy`). */
export interface Strategy {
  defaultKeylines: KeylineList
  startSteps: KeylineList[]
  endSteps: KeylineList[]
  availableSpace: number
  itemSpacing: number
  /** El tamaño de todos los ítems en el eje: el del primer keyline focal. */
  itemSize: number
  minItemSize: number
  maxItemSize: number
  startShiftDistance: number
  endShiftDistance: number
  startShiftPoints: number[]
  endShiftPoints: number[]
  valid: boolean
}

export function createStrategy(defaultKeylines: KeylineList, availableSpace: number, itemSpacing: number, beforePadding = 0, afterPadding = 0): Strategy {
  const start = startSteps(defaultKeylines, availableSpace, itemSpacing, beforePadding)
  const end = endSteps(defaultKeylines, availableSpace, itemSpacing, afterPadding)
  const startShift = start.length === 0 ? 0 : Math.max(start[start.length - 1]![0]!.unadjustedOffset - start[0]![0]!.unadjustedOffset, beforePadding)
  const endShift =
    end.length === 0 ? 0 : Math.max(end[0]![end[0]!.length - 1]!.unadjustedOffset - end[end.length - 1]![end[end.length - 1]!.length - 1]!.unadjustedOffset, afterPadding)
  const all = [defaultKeylines, ...start, ...end].filter((l) => l.length > 0)
  const sizes = all.flatMap((l) => l.map((k) => k.size))
  const itemSize = defaultKeylines.length > 0 ? defaultKeylines[firstFocalIndex(defaultKeylines)]!.size : 0
  return {
    defaultKeylines,
    startSteps: start,
    endSteps: end,
    availableSpace,
    itemSpacing,
    itemSize,
    minItemSize: sizes.length ? Math.min(...sizes) : 0,
    maxItemSize: sizes.length ? Math.max(...sizes) : 0,
    startShiftDistance: startShift,
    endShiftDistance: endShift,
    startShiftPoints: interpolationPoints(startShift, start, true),
    endShiftPoints: interpolationPoints(endShift, end, false),
    valid: defaultKeylines.length > 0 && availableSpace !== 0 && itemSize !== 0,
  }
}

/** Los keylines para un desplazamiento (`Strategy.getKeylineListForScrollOffset`). */
export function keylinesForScrollOffset(s: Strategy, scrollOffset: number, maxScrollOffset: number): KeylineList {
  const offset = Math.max(0, scrollOffset)
  const startShiftOffset = s.startShiftDistance
  const endShiftOffset = Math.max(0, maxScrollOffset - s.endShiftDistance)
  if (offset >= startShiftOffset && offset <= endShiftOffset) return s.defaultKeylines

  let interpolation = lerpRange(1, 0, 0, startShiftOffset, offset)
  let points = s.startShiftPoints
  let steps: readonly KeylineList[] = s.startSteps
  if (offset > endShiftOffset) {
    interpolation = lerpRange(0, 1, endShiftOffset, maxScrollOffset, offset)
    points = s.endShiftPoints
    steps = s.endSteps
    if (endShiftOffset < 0.01 && s.startSteps.length === 2 && s.endSteps.length === 2) {
      steps = [s.startSteps[s.startSteps.length - 1]!, s.endSteps[s.endSteps.length - 1]!]
    }
  }
  let from = 0
  let to = 0
  let stepped = 0
  let lower = points[0] ?? 0
  for (let i = 1; i < steps.length; i++) {
    const upper = points[i]!
    if (interpolation <= upper) {
      from = i - 1
      to = i
      stepped = lerpRange(0, 1, lower, upper, interpolation)
      break
    }
    lower = upper
  }
  return lerpList(steps[from]!, steps[to]!, stepped)
}

/** Desplazamiento máximo (`calculateMaxScrollOffset`). */
export function maxScrollOffset(s: Strategy, itemCount: number): number {
  return Math.max(0, s.itemSize * itemCount + s.itemSpacing * (itemCount - 1) - s.availableSpace)
}

/**
 * Lo que hay que restar al comienzo del ítem para ajustarlo (`getSnapPositionOffset`): su primer
 * keyline focal en su lugar, o el paso de los bordes que le toca. En la web es el
 * `scroll-margin-inline-start` del ítem.
 */
export function snapOffset(s: Strategy, itemIndex: number, itemCount: number): number {
  if (!s.valid) return 0
  const focalStart = (l: KeylineList) => l[firstFocalIndex(l)]!.unadjustedOffset - s.itemSize / 2
  const focalEnd = (l: KeylineList) => l[lastFocalIndex(l)]!.unadjustedOffset - s.itemSize / 2
  let offset = Math.round(focalStart(s.defaultKeylines))
  if (itemIndex <= s.startSteps.length - 1) {
    const step = clamp(s.startSteps.length - 1 - itemIndex, 0, s.startSteps.length - 1)
    offset = Math.round(focalStart(s.startSteps[step]!))
  }
  const last = itemCount - 1
  if (itemIndex >= last - (s.endSteps.length - 1) && itemCount > focalCount(s.defaultKeylines)) {
    const step = clamp(s.endSteps.length - 1 - (last - itemIndex), 0, s.endSteps.length - 1)
    offset = Math.round(focalEnd(s.endSteps[step]!))
  }
  return offset
}

/** Lo que dibuja un ítem: el ancho de su máscara y el corrimiento que lo junta con los vecinos. */
export interface ItemState {
  /** Ancho visible (la máscara, centrada en el ítem). */
  size: number
  /** Corrimiento en el eje, en px (positivo hacia el final en LTR). */
  translate: number
  /** Lo que la máscara recorta de cada lado: `(itemSize - size) / 2`. */
  inset: number
}

/** El estado del ítem `index` con el desplazamiento `scrollOffset` (`Modifier.carouselItem`). */
export function itemState(s: Strategy, index: number, scrollOffset: number, itemCount: number): ItemState {
  const max = maxScrollOffset(s, itemCount)
  const keylines = keylinesForScrollOffset(s, scrollOffset, max)
  const center = index * (s.itemSize + s.itemSpacing) + s.itemSize / 2 - scrollOffset
  const before = keylineBefore(keylines, center)
  const after = keylineAfter(keylines, center)
  const progress = before === after ? 1 : (center - before.unadjustedOffset) / (after.unadjustedOffset - before.unadjustedOffset)
  const k = lerpKeyline(before, after, progress)
  let translate = k.offset - center
  if (before === after) translate += (center - k.unadjustedOffset) / k.size
  return { size: k.size, translate, inset: (s.itemSize - k.size) / 2 }
}

/**
 * Los desplazamientos donde conviene poner un keyframe para el ítem `index`: el principio, el
 * final, cada cruce del centro del ítem con un keyline de los de por defecto (donde la función
 * cambia de pendiente) y, en los tramos de los bordes (donde los keylines se interpolan y la función
 * deja de ser lineal), una muestra cada `step` px. Ordenados y sin repetir.
 */
export function keyframeOffsets(s: Strategy, index: number, itemCount: number, step = 4): number[] {
  const max = maxScrollOffset(s, itemCount)
  const points = new Set<number>([0, max])
  const lists = [s.defaultKeylines, ...s.startSteps, ...s.endSteps]
  for (const list of lists) {
    for (const k of list) {
      const at = index * (s.itemSize + s.itemSpacing) + s.itemSize / 2 - k.unadjustedOffset
      if (at > 0 && at < max) points.add(at)
    }
  }
  const startEnd = Math.min(s.startShiftDistance, max)
  for (let x = step; x < startEnd; x += step) points.add(x)
  points.add(startEnd)
  const endStart = Math.max(0, max - s.endShiftDistance)
  for (let x = endStart; x < max; x += step) points.add(x)
  points.add(endStart)
  return [...points].sort((a, b) => a - b)
}
