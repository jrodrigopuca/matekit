// Port de los keylines del carrusel (src/internal/carousel-keylines.ts, ADR-0051): los números de
// las pruebas de Compose (MultiBrowseTest.kt y StrategyTest.kt, androidHostTest, rama androidx-main
// leída el 2026-12-02), los del kit (docs/research/07-jetpack-compose.md § Carousel) y la regla que
// hace usable al carrusel: cada ítem, en su posición de ajuste, se ve entero.
// Uso: pnpm test

import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  createStrategy,
  heroKeylines,
  itemState,
  keyframeOffsets,
  keylineListFromSizes,
  keylinesForScrollOffset,
  maxScrollOffset,
  multiBrowseKeylines,
  snapOffset,
  type KeylineList,
} from '../src/internal/carousel-keylines.ts'

const close = (actual: number, expected: number, tolerance = 0.01, what = '') =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${what} ${actual} ≠ ${expected}`)
const visible = (l: KeylineList) => l.filter((k) => !k.isAnchor).map((k) => Math.round(k.size * 100) / 100)

test('multi-browse en 380 con separación 8: 186 da 186 / 122 / 56 y 188 da 188 / 122 / 54', () => {
  assert.deepEqual(visible(multiBrowseKeylines({ availableSpace: 380, itemSpacing: 8, itemCount: 10, preferredItemSize: 186 })), [186, 122, 56])
  assert.deepEqual(visible(multiBrowseKeylines({ availableSpace: 380, itemSpacing: 8, itemCount: 10, preferredItemSize: 188 })), [188, 122, 54])
})

test('MultiBrowseTest.adjustsForItemSpacing: posiciones de los keylines en 380', () => {
  const list = multiBrowseKeylines({ availableSpace: 380, itemSpacing: 8, itemCount: 10, preferredItemSize: 186 })
  const s = createStrategy(list, 380, 8)
  assert.equal(s.itemSize, 186)
  close(list[1]!.offset, 93)
  close(list[3]!.offset + list[3]!.size / 2, 380)
  close(list[3]!.size, 56)
  const max = 186 * 10 + 8 * 10 - 380
  assert.deepEqual(keylinesForScrollOffset(s, 0, max).map((k) => k.unadjustedOffset), [-101, 93, 287, 481, 675])
})

test('MultiBrowseTest: sin lugar, ítem grande achicado, sin chicos, vacío y menos ítems que keylines', () => {
  assert.equal(createStrategy(multiBrowseKeylines({ availableSpace: 500, itemSpacing: 0, itemCount: 10, preferredItemSize: 120 }), 500, 0).itemSize, 120)
  const small = multiBrowseKeylines({ availableSpace: 100, itemSpacing: 0, itemCount: 10, preferredItemSize: 200 })
  assert.equal(small.length, 4)
  assert.ok(small[1]!.isFocal && small[1]!.size <= 100)
  assert.equal(small[2]!.size, 40)
  const none = multiBrowseKeylines({ availableSpace: 40, itemSpacing: 0, itemCount: 10, preferredItemSize: 200 })
  assert.equal(none.filter((k) => !k.isAnchor).length, 1)
  assert.deepEqual(multiBrowseKeylines({ availableSpace: 0, itemSpacing: 0, itemCount: 10, preferredItemSize: 200 }), [])
  assert.deepEqual(multiBrowseKeylines({ availableSpace: -10, itemSpacing: 0, itemCount: 10, preferredItemSize: 200 }), [])
  const proportional = multiBrowseKeylines({ availableSpace: 512, itemSpacing: 0, itemCount: 10, preferredItemSize: 200 })
  assert.equal(proportional.length, 6)
  assert.ok(proportional[3]!.size < proportional[2]!.size && proportional[4]!.size < proportional[3]!.size)
  assert.equal(multiBrowseKeylines({ availableSpace: 512, itemSpacing: 0, itemCount: 3, preferredItemSize: 200 }).length, 5)
})

test('StrategyTest.endStepsShouldAccountForItemSpacing: pasos del final en 380', () => {
  const list = keylineListFromSizes(380, 8, 'start', [{ size: 10, isAnchor: true }, { size: 186 }, { size: 122 }, { size: 56 }, { size: 10, isAnchor: true }])
  const s = createStrategy(list, 380, 8)
  assert.deepEqual(s.endSteps[1]!.map((k) => k.offset), [-13, 28, 157, 319, 393])
  assert.deepEqual(s.endSteps[1]!.map((k) => k.unadjustedOffset), [-231, -37, 157, 351, 545])
  assert.deepEqual(s.endSteps[2]!.map((k) => k.offset), [-13, 28, 125, 287, 393])
  assert.deepEqual(s.endSteps[2]!.map((k) => k.unadjustedOffset), [-295, -101, 93, 287, 481])
})

test('StrategyTest.twoLargeOneSmall_shouldAccountForPadding: relleno de 16 en 444', () => {
  const list = keylineListFromSizes(444, 8, 'start', [{ size: 10, isAnchor: true }, { size: 186 }, { size: 186 }, { size: 56 }, { size: 10, isAnchor: true }])
  const s = createStrategy(list, 444, 8, 16, 16)
  assert.equal(s.itemSize, 186)
  const lastStart = s.startSteps.at(-1)!
  close(lastStart[3]!.offset + lastStart[3]!.size / 2, 444, 0.001)
  const lastEnd = s.endSteps.at(-1)!
  close(lastEnd[1]!.size + 8 + lastEnd[2]!.size + 8 + lastEnd[3]!.size, 444 - 16, 0.001)
  close(lastEnd[1]!.offset - lastEnd[1]!.size / 2, 0, 0.001)
})

test('hero en 380: 316 da 316 / 56, sin tamaño 332 / 40, centrado 252 da 56 / 252 / 56', () => {
  assert.deepEqual(visible(heroKeylines({ availableSpace: 380, itemSpacing: 8, itemCount: 6, preferredItemSize: 316 })), [316, 56])
  assert.deepEqual(visible(heroKeylines({ availableSpace: 380, itemSpacing: 8, itemCount: 6, preferredItemSize: null })), [332, 40])
  assert.deepEqual(visible(heroKeylines({ availableSpace: 380, itemSpacing: 8, itemCount: 6, preferredItemSize: 252, centered: true })), [56, 252, 56])
})

test('cada ítem en su posición de ajuste se ve entero y en el lugar del primer focal (multi-browse, varios anchos)', () => {
  for (const [W, count] of [[380, 8], [380, 3], [600, 12], [1200, 20], [280, 5]] as const) {
    const s = createStrategy(multiBrowseKeylines({ availableSpace: W, itemSpacing: 8, itemCount: count, preferredItemSize: 186 }), W, 8)
    const max = maxScrollOffset(s, count)
    for (let i = 0; i < count; i++) {
      const at = Math.min(max, Math.max(0, i * (s.itemSize + 8) - snapOffset(s, i, count)))
      const st = itemState(s, i, at, count)
      close(st.size, s.itemSize, 0.5, `W=${W} ítem ${i} en ${at}:`)
    }
  }
})

test('al principio el primer ítem queda entero y el último, al final; entre medio la máscara cambia sin saltos', () => {
  const count = 8
  const s = createStrategy(multiBrowseKeylines({ availableSpace: 380, itemSpacing: 8, itemCount: count, preferredItemSize: 186 }), 380, 8)
  const max = maxScrollOffset(s, count)
  assert.equal(max, 186 * 8 + 8 * 7 - 380)
  assert.deepEqual([0, 1, 2].map((i) => Math.round(itemState(s, i, 0, count).size)), [186, 122, 56])
  close(itemState(s, count - 1, max, count).size, 186)
  for (let i = 0; i < count; i++) {
    let prev = itemState(s, i, 0, count)
    for (let x = 1; x <= max; x++) {
      const st = itemState(s, i, x, count)
      assert.ok(Math.abs(st.size - prev.size) < 3 && Math.abs(st.translate - prev.translate) < 3, `ítem ${i} salta en ${x}`)
      prev = st
    }
  }
})

test('los keyframes muestreados reproducen la función con error menor a 0,5 px', () => {
  const count = 8
  const s = createStrategy(multiBrowseKeylines({ availableSpace: 380, itemSpacing: 8, itemCount: count, preferredItemSize: 186 }), 380, 8)
  const max = maxScrollOffset(s, count)
  for (let i = 0; i < count; i++) {
    const xs = keyframeOffsets(s, i, count)
    assert.equal(xs[0], 0)
    assert.equal(xs.at(-1), max)
    for (let x = 0; x <= max; x += 0.5) {
      const j = Math.max(1, xs.findIndex((v) => v >= x))
      const a = xs[j - 1]!, b = xs[j]!
      const t = b === a ? 0 : (x - a) / (b - a)
      const sa = itemState(s, i, a, count), sb = itemState(s, i, b, count), real = itemState(s, i, x, count)
      close(sa.translate + (sb.translate - sa.translate) * t, real.translate, 0.5, `ítem ${i} en ${x} (corrimiento):`)
      close(sa.inset + (sb.inset - sa.inset) * t, real.inset, 0.5, `ítem ${i} en ${x} (máscara):`)
    }
  }
})

test('hero y hero centrado: cada ítem en su posición de ajuste se ve entero, en varios anchos y cantidades', () => {
  for (const centered of [false, true]) {
    for (const [W, count] of [[380, 8], [380, 3], [380, 2], [600, 10], [280, 5]] as const) {
      const s = createStrategy(heroKeylines({ availableSpace: W, itemSpacing: 8, itemCount: count, preferredItemSize: centered ? 252 : 316, centered }), W, 8)
      const max = maxScrollOffset(s, count)
      for (let i = 0; i < count; i++) {
        const at = Math.min(max, Math.max(0, i * (s.itemSize + 8) - snapOffset(s, i, count)))
        close(itemState(s, i, at, count).size, s.itemSize, 0.5, `${centered ? 'centrado' : 'hero'} W=${W} n=${count} ítem ${i}:`)
      }
    }
  }
})

test('hero centrado en 380: al principio el primero grande al inicio; los del medio se ajustan centrados (scroll-margin 64)', () => {
  const s = createStrategy(heroKeylines({ availableSpace: 380, itemSpacing: 8, itemCount: 8, preferredItemSize: 252, centered: true }), 380, 8)
  assert.deepEqual([0, 1, 2].map((i) => Math.round(itemState(s, i, 0, 8).size)), [252, 56, 56])
  assert.deepEqual(Array.from({ length: 8 }, (_, i) => snapOffset(s, i, 8)), [0, 64, 64, 64, 64, 64, 64, 128])
  // Con menos de 3 ítems no centra (Compose): el grande al inicio.
  const two = heroKeylines({ availableSpace: 380, itemSpacing: 8, itemCount: 2, preferredItemSize: 252, centered: true })
  close(two.find((k) => k.isFocal)!.offset - two.find((k) => k.isFocal)!.size / 2, 0)
})
