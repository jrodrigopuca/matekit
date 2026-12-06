'use client'
// Anterior y siguiente del carrusel (ADR-0051): IconButton cliente que buscan su carrusel en el DOM
// (`closest('.mk-carousel')`), así el Carousel sigue universal y los botones pueden ir en cualquier
// lugar dentro de él (un encabezado con el título, por ejemplo). En los extremos quedan con
// `aria-disabled` y no con `disabled`: el botón sigue en el orden de Tab y el foco no se pierde al
// llegar al final (APG). El HTML del servidor sale como al principio de la fila: anterior
// deshabilitado.

import { useEffect, useMemo, useRef, useState, type MouseEvent, type Ref } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '../../icons/index.ts'
import { cx } from '../../internal/interactive.tsx'
import { mergeRefs } from '../../internal/merge-refs.ts'
import { IconButton, type IconButtonProps } from '../../molecules/IconButton/IconButton.tsx'
import { atEdges, scrollTrackTo, stepTarget, trackOf } from './carousel-dom.ts'
import { carouselStrings } from './strings.ts'

type IconButtonButtonProps = Extract<IconButtonProps, { href?: undefined; render?: undefined }>

/**
 * `CarouselPrevious` and `CarouselNext` props: an `IconButton` (as a button) without `selected`,
 * `disabled` or children, with a default `label`.
 */
export type CarouselButtonProps = Omit<IconButtonButtonProps, 'label' | 'children' | 'selected' | 'disabled' | 'aria-disabled' | 'ref'> & {
  /** Accessible name. */
  label?: string | undefined
  /** Ref to the `<button>`. */
  ref?: Ref<HTMLButtonElement> | undefined
}

function useCarouselStep(dir: 1 | -1) {
  const ref = useRef<HTMLButtonElement>(null)
  // Al principio de la fila (el HTML del servidor): anterior deshabilitado, siguiente no.
  const [disabled, setDisabled] = useState(dir < 0)

  useEffect(() => {
    const root = ref.current?.closest('.mk-carousel')
    const track = root && trackOf(root)
    if (!track) return
    const update = () => {
      const edges = atEdges(track)
      setDisabled(dir < 0 ? edges.start : edges.end)
    }
    update()
    track.addEventListener('scroll', update, { passive: true })
    track.addEventListener('scrollend', update)
    const resize = new ResizeObserver(update)
    resize.observe(track)
    return () => {
      track.removeEventListener('scroll', update)
      track.removeEventListener('scrollend', update)
      resize.disconnect()
    }
  }, [dir])

  const step = () => {
    const root = ref.current?.closest('.mk-carousel')
    const track = root && trackOf(root)
    if (!track) return
    const target = stepTarget(track, dir)
    if (target !== null) scrollTrackTo(track, target)
  }

  return { ref, disabled, step }
}

function CarouselStepButton({ direction, label, className, onClick, ref, ...props }: CarouselButtonProps & { direction: 1 | -1; label: string }) {
  const { ref: own, disabled, step } = useCarouselStep(direction)
  const refs = useMemo(() => mergeRefs(own, ref), [own, ref])
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event)
    if (event.defaultPrevented || disabled) return
    step()
  }
  return (
    <IconButton
      {...props}
      ref={refs}
      label={label}
      aria-disabled={disabled || undefined}
      className={cx('mk-carousel-button', className)}
      onClick={handleClick}
    >
      {direction < 0 ? <ChevronLeftIcon /> : <ChevronRightIcon />}
    </IconButton>
  )
}

/**
 * Scrolls the carousel it is in back by one item. Put it anywhere inside the `Carousel` (usually in
 * a heading row with `CarouselNext`). At the start of the row it stays focusable with
 * `aria-disabled`, so focus is not lost; the arrow points to the start in right-to-left too. When
 * every item is in view (nothing to scroll), both buttons are hidden; if one had focus, focus moves
 * to the row.
 */
export function CarouselPrevious({ label = carouselStrings.previousLabel, ...props }: CarouselButtonProps) {
  return <CarouselStepButton {...props} direction={-1} label={label} />
}

/**
 * Scrolls the carousel it is in forward by one item. At the end of the row it stays focusable with
 * `aria-disabled`. See `CarouselPrevious`.
 */
export function CarouselNext({ label = carouselStrings.nextLabel, ...props }: CarouselButtonProps) {
  return <CarouselStepButton {...props} direction={1} label={label} />
}
