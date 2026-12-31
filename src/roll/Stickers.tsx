import { useEffect, useRef, type MouseEvent, type PointerEvent } from 'react'
import { allPhotos } from '../content'
import { prefersReducedMotion } from '../motion'
import { useNote } from './useNote'

/**
 * Stickers that can be picked up, swung around and thrown. A held sticker
 * hangs from the point it was grabbed by; a thrown one glides to a stop and
 * bounces off the edges of the roll.
 */

const stickers = allPhotos.flatMap((photo, i) => (photo.stickers ?? []).map((s) => ({ ...s, photo: i })))
/** The sticker with something to say to new visitors. */
const talker = stickers.findIndex((s) => s.note)

const CLICK_SLOP = 4
/** How much bigger a held sticker gets. */
const LIFT = 0.07
/** Fastest throw, in pixels per second. */
const MAX_THROW = 2600
/** How quickly a throw slows down. */
const FRICTION = 4.5
const BOUNCE = 0.45
/** How much of the hand's movement turns into swing, and how it settles. */
const SWING = 0.9
const SWING_SPEED = 2 * Math.PI * 1.5
const SWING_DAMPING = 0.45

type Body = {
  /** Middle of the sticker on the roll. */
  x: number
  y: number
  vx: number
  vy: number
  /** Radians away from its usual turn. */
  swing: number
  swingV: number
  lift: number
  /** Where it started, and the width of its photo, to keep its place when the window is resized. */
  home: { x: number; y: number; unit: number } | null
}

type Hold = {
  id: number
  body: number
  moved: boolean
  startX: number
  startY: number
  /** Pointer, in window coordinates. */
  x: number
  y: number
  /** Point it was grabbed by, measured on the unturned sticker from its middle. */
  grab: { x: number; y: number }
  /** Pointer position and speed at the last frame. */
  last: { x: number; y: number; vx: number; vy: number }
  samples: { x: number; y: number; t: number }[]
}

const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max)
const rotate = (x: number, y: number, angle: number) => ({
  x: x * Math.cos(angle) - y * Math.sin(angle),
  y: x * Math.sin(angle) + y * Math.cos(angle),
})
const baseTurn = (i: number) => (stickers[i].turn * Math.PI) / 180

export function Stickers({ visible }: { visible: boolean }) {
  const layer = useRef<HTMLDivElement>(null)
  const note = useRef<HTMLParagraphElement>(null)
  const { shown, hide } = useNote(note, visible)
  const bodies = useRef<Body[]>(
    stickers.map(() => ({ x: 0, y: 0, vx: 0, vy: 0, swing: 0, swingV: 0, lift: 0, home: null })),
  )
  const hold = useRef<Hold | null>(null)
  const frame = useRef(0)
  const time = useRef(0)
  const top = useRef(1)

  const image = (i: number) => layer.current!.children[i] as HTMLElement

  const draw = (i: number) => {
    const b = bodies.current[i]
    image(i).style.transform =
      `translate(${b.x}px, ${b.y}px) translate(-50%, -50%) rotate(${baseTurn(i) + b.swing}rad) scale(${1 + LIFT * b.lift})`
  }

  /** Puts the note's point right above the middle of its sticker. */
  const placeNote = () => {
    if (!note.current) return
    const b = bodies.current[talker]
    note.current.style.left = `${b.x}px`
    note.current.style.top = `${b.y - image(talker).offsetHeight / 2}px`
  }

  /** Keeps a sticker on the roll. */
  const contain = (i: number) => {
    const b = bodies.current[i]
    const el = image(i)
    const w = layer.current!.clientWidth
    const h = layer.current!.clientHeight
    const rx = Math.min(el.offsetWidth / 2, w / 2)
    const ry = Math.min(el.offsetHeight / 2, h / 2)
    if (b.x < rx || b.x > w - rx) b.vx *= -BOUNCE
    if (b.y < ry || b.y > h - ry) b.vy *= -BOUNCE
    b.x = clamp(b.x, rx, w - rx)
    b.y = clamp(b.y, ry, h - ry)
  }

  const step = (now: number) => {
    frame.current = 0
    if (!layer.current) return
    const dt = clamp((now - time.current) / 1000, 0.001, 1 / 30)
    time.current = now
    const still = prefersReducedMotion()
    const origin = layer.current.getBoundingClientRect()
    let busy = hold.current !== null

    bodies.current.forEach((b, i) => {
      const h = hold.current?.body === i && hold.current.moved ? hold.current : null
      let push = 0
      if (h) {
        // Speeding up or slowing down the hand swings the sticker around the
        // point it is held by, more so the further that is from its middle.
        const smooth = 1 - Math.exp(-dt / 0.045)
        const vx = h.last.vx + ((h.x - h.last.x) / dt - h.last.vx) * smooth
        const vy = h.last.vy + ((h.y - h.last.y) / dt - h.last.vy) * smooth
        const ax = clamp((vx - h.last.vx) / dt, -24000, 24000)
        const ay = clamp((vy - h.last.vy) / dt, -24000, 24000)
        h.last = { x: h.x, y: h.y, vx, vy }
        const arm = rotate(-h.grab.x, -h.grab.y, baseTurn(i) + b.swing)
        const { offsetWidth: w, offsetHeight: ht } = image(i)
        const inertia = (w * w + ht * ht) / 12 + arm.x ** 2 + arm.y ** 2
        push = ((arm.y * ax - arm.x * ay) / inertia) * SWING
      } else if (!b.vx && !b.vy && !b.swing && !b.swingV && !b.lift) {
        return
      }

      if (still) {
        b.swing = b.swingV = 0
        b.lift = h ? 1 : 0
      } else {
        b.swingV += (push - SWING_SPEED ** 2 * b.swing - 2 * SWING_DAMPING * SWING_SPEED * b.swingV) * dt
        b.swing = clamp(b.swing + b.swingV * dt, -1.2, 1.2)
        b.lift += ((h ? 1 : 0) - b.lift) * (1 - Math.exp(-dt / 0.07))
      }

      if (h) {
        const arm = rotate(h.grab.x, h.grab.y, baseTurn(i) + b.swing)
        const scale = 1 + LIFT * b.lift
        b.x = h.x - origin.left - arm.x * scale
        b.y = h.y - origin.top - arm.y * scale
      } else {
        const slow = Math.exp(-dt * FRICTION)
        b.vx *= slow
        b.vy *= slow
        b.x += b.vx * dt
        b.y += b.vy * dt
        if (Math.hypot(b.vx, b.vy) < 4) b.vx = b.vy = 0
        if (Math.abs(b.swing) < 0.001 && Math.abs(b.swingV) < 0.01) b.swing = b.swingV = 0
        if (b.lift < 0.005) b.lift = 0
        if (b.vx || b.vy || b.swing || b.swingV || b.lift) busy = true
      }
      contain(i)
      draw(i)
    })
    if (busy) frame.current = requestAnimationFrame(step)
  }

  const wake = () => {
    if (frame.current) return
    time.current = performance.now()
    frame.current = requestAnimationFrame(step)
  }

  // Put each sticker on its photo, and keep it in the same spot as the roll changes size.
  useEffect(() => {
    const el = layer.current!
    const track = el.parentElement!
    const place = () => {
      const origin = el.getBoundingClientRect()
      stickers.forEach((s, i) => {
        const photo = track.querySelector<HTMLElement>(`[data-photo="${s.photo}"]`)!
        const box = photo.firstElementChild!.getBoundingClientRect()
        const unit = photo.offsetWidth
        const home = {
          x: box.left + box.width / 2 - origin.left + (s.x / 100 - 0.5) * unit,
          y: box.top + box.height / 2 - origin.top + (s.y / 100 - 0.5) * box.height,
          unit,
        }
        const b = bodies.current[i]
        const moved = b.home
          ? { x: (b.x - b.home.x) / b.home.unit, y: (b.y - b.home.y) / b.home.unit }
          : { x: 0, y: 0 }
        b.home = home
        b.x = home.x + moved.x * unit
        b.y = home.y + moved.y * unit
        image(i).style.width = `${(s.width / 100) * unit}px`
        draw(i)
      })
      placeNote()
    }
    const observer = new ResizeObserver(place)
    observer.observe(track)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame.current)
      frame.current = 0
    }
  }, [])

  const onPointerDown = (e: PointerEvent<HTMLElement>, i: number) => {
    // The roll underneath shouldn't be pulled along.
    e.stopPropagation()
    if (e.button !== 0 || hold.current) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const b = bodies.current[i]
    const origin = layer.current!.getBoundingClientRect()
    const { clientX: x, clientY: y } = e
    hold.current = {
      id: e.pointerId,
      body: i,
      moved: false,
      startX: x,
      startY: y,
      x,
      y,
      grab: rotate(x - origin.left - b.x, y - origin.top - b.y, -(baseTurn(i) + b.swing)),
      last: { x, y, vx: 0, vy: 0 },
      samples: [],
    }
    b.vx = b.vy = 0
  }

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const h = hold.current
    if (!h || h.id !== e.pointerId) return
    h.x = e.clientX
    h.y = e.clientY
    h.samples = [...h.samples.slice(-7), { x: h.x, y: h.y, t: performance.now() }]
    if (h.moved || Math.hypot(h.x - h.startX, h.y - h.startY) < CLICK_SLOP) return
    h.moved = true
    if (shown || h.body === talker) hide()
    top.current += 1
    e.currentTarget.style.zIndex = String(top.current)
    e.currentTarget.classList.add('held')
    wake()
  }

  const letGo = (e: PointerEvent<HTMLElement>) => {
    const h = hold.current
    if (!h || h.id !== e.pointerId) return
    hold.current = null
    e.currentTarget.classList.remove('held')
    if (!h.moved) return
    const recent = h.samples.filter((s) => performance.now() - s.t < 90)
    if (recent.length > 1 && !prefersReducedMotion()) {
      const [a, z] = [recent[0], recent[recent.length - 1]]
      const seconds = Math.max(z.t - a.t, 16) / 1000
      const b = bodies.current[h.body]
      b.vx = clamp((z.x - a.x) / seconds, -MAX_THROW, MAX_THROW)
      b.vy = clamp((z.y - a.y) / seconds, -MAX_THROW, MAX_THROW)
    }
    justDragged.current = true
    wake()
  }

  // A click that wasn't a drag goes to the photo underneath.
  const justDragged = useRef(false)
  const onClick = (e: MouseEvent) => {
    if (justDragged.current) {
      justDragged.current = false
      return
    }
    for (const el of document.elementsFromPoint(e.clientX, e.clientY)) {
      const photo = el.closest<HTMLElement>('.photo')
      if (photo) return photo.click()
    }
  }

  return (
    <>
      <div className="stickers" ref={layer} aria-hidden>
        {stickers.map((s, i) => (
          <img
            key={`${s.photo}-${s.name}`}
            src={`/stickers/${s.name}.webp`}
            alt=""
            draggable={false}
            onLoad={i === talker ? placeNote : undefined}
            onPointerDown={(e) => {
              justDragged.current = false
              onPointerDown(e, i)
            }}
            onPointerMove={onPointerMove}
            onPointerUp={letGo}
            onPointerCancel={letGo}
            onClick={onClick}
          />
        ))}
      </div>
      {talker >= 0 && (
        <p className="sticker-note" ref={note} data-shown={shown}>
          {stickers[talker].note}
        </p>
      )}
    </>
  )
}
