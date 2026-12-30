import { useCallback, useEffect, useLayoutEffect, useRef, type MouseEvent, type PointerEvent, type RefObject } from 'react'
import { prefersReducedMotion } from '../motion'

/** How far to drag before it counts, as a part of the photo's width. */
const FAR = 0.18
/** A quick flick counts however short it is, in pixels per millisecond. */
const FLICK = 0.35
const SLOP = 6
/** How long the next photo takes to slide in, in milliseconds. */
const SLIDE = 300
/** How far a trackpad has to be swiped, and how long it has to rest before the next one. */
const WHEEL = 40
const WHEEL_REST = 120

/**
 * Flipping through photos by dragging with a finger or mouse, swiping on a
 * trackpad, or calling `go`. The photo follows the hand, and the next one slides in.
 * A finger can do it from anywhere in `area`; a mouse only from the photo, so
 * words can still be selected. `words` slides along with the photo.
 */
export function useSwipe(
  area: RefObject<HTMLElement | null>,
  at: number,
  count: number,
  show: (at: number) => void,
  active: boolean,
) {
  const picture = useRef<HTMLDivElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const words = useRef<HTMLDivElement>(null)
  const drag = useRef({ id: -1, moved: false, start: 0, startY: 0, x: 0, t: 0, speed: 0 })
  /** Where the strip slides back from once the new photo is in place, in pixels. */
  const from = useRef(0)

  const offset = () => new DOMMatrix(getComputedStyle(strip.current!).transform).m41
  const place = (x: number) => {
    for (const el of [strip.current!, words.current!]) {
      el.getAnimations().forEach((a) => a.cancel())
      el.style.transform = x ? `translateX(${x}px)` : ''
    }
  }
  const settle = (x: number) => {
    place(0)
    if (!x || prefersReducedMotion()) return
    for (const el of [strip.current!, words.current!]) {
      el.animate([{ transform: `translateX(${x}px)` }, { transform: 'none' }], {
        duration: SLIDE,
        easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)',
      })
    }
  }

  const go = useCallback(
    (by: number) => {
      if (!strip.current) return
      const next = at + by
      if (next < 0 || next >= count) return settle(offset())
      from.current = offset() + by * picture.current!.clientWidth
      show(next)
    },
    [at, count, show],
  )

  // The new photo is now the middle one, so start it from where it was.
  useLayoutEffect(() => {
    if (!strip.current) return
    settle(from.current)
    from.current = 0
    // Words that were scrolled down start from the top again once they are out of sight.
    const reset = setTimeout(() => {
      words.current?.querySelectorAll('[inert]').forEach((el) => (el.scrollTop = 0))
    }, SLIDE)
    return () => clearTimeout(reset)
  }, [at])

  // React's wheel events can't be cancelled, and the browser would go back a page.
  const wheel = useRef({ sum: 0, t: 0, done: false, size: 0 })
  useEffect(() => {
    const el = area.current
    if (!active || !el) return
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      e.preventDefault()
      const w = wheel.current
      const size = Math.abs(e.deltaX)
      // A trackpad keeps going for a while after the fingers have left. Only a
      // rest, or a clear new push, starts another swipe.
      if (e.timeStamp - w.t > WHEEL_REST || (w.done && size > w.size * 1.6 + 8)) {
        w.sum = 0
        w.done = false
      }
      w.t = e.timeStamp
      w.size = size
      if (w.done) return
      w.sum += e.deltaX
      if (Math.abs(w.sum) < WHEEL) return
      w.done = true
      go(Math.sign(w.sum))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [area, active, go])

  const handlers = {
    onPointerDown(e: PointerEvent) {
      if (e.button !== 0 || drag.current.id !== -1) return
      if (e.pointerType === 'mouse' && !picture.current?.contains(e.target as Node)) return
      const { pointerId: id, clientX: x, clientY: startY, timeStamp: t } = e
      drag.current = { id, moved: false, start: x, startY, x, t, speed: 0 }
    },
    onPointerMove(e: PointerEvent) {
      const d = drag.current
      if (d.id !== e.pointerId) return
      if (!d.moved) {
        const across = Math.abs(e.clientX - d.start)
        if (across < SLOP || across < Math.abs(e.clientY - d.startY)) return
        d.moved = true
        area.current!.setPointerCapture(e.pointerId)
        // Pick it up from wherever it is, even if it was still sliding.
        d.start = e.clientX - offset()
      }
      const dt = Math.max(e.timeStamp - d.t, 1)
      d.speed = d.speed * 0.4 + ((e.clientX - d.x) / dt) * 0.6
      d.x = e.clientX
      d.t = e.timeStamp
      const x = e.clientX - d.start
      // Past the first or last photo it only gives a little.
      const next = at + (x < 0 ? 1 : -1)
      place(next >= 0 && next < count ? x : x * 0.25)
    },
    onPointerUp(e: PointerEvent) {
      const d = drag.current
      if (d.id !== e.pointerId) return
      d.id = -1
      if (!d.moved) return
      const x = offset()
      const speed = e.timeStamp - d.t > 80 ? 0 : d.speed
      const flicked = Math.abs(speed) > FLICK && Math.sign(speed) === Math.sign(x)
      if (flicked || Math.abs(x) > picture.current!.clientWidth * FAR) go(x < 0 ? 1 : -1)
      else settle(x)
    },
    // Letting go of a drag shouldn't press the photo, or whatever else it started on.
    // Clicks from the keyboard have no detail.
    onClickCapture(e: MouseEvent) {
      if (!drag.current.moved || !e.detail) return
      drag.current.moved = false
      e.preventDefault()
      e.stopPropagation()
    },
    onPointerCancel() {
      if (drag.current.moved) settle(offset())
      drag.current.id = -1
    },
  }

  return { picture, strip, words, go, handlers }
}
