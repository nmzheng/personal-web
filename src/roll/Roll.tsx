import { useEffect, useRef, type CSSProperties, type MouseEvent, type PointerEvent } from 'react'
import { allPhotos, sections, site, type Photo, type Place } from '../content'
import { useLineUp } from '../lineUp'
import { prefersReducedMotion } from '../motion'
import { newTab } from '../newTab'
import { lastSpot, remember } from '../spot'
import { keepDates } from './keepDates'
import { PhotoImage } from './PhotoImage'
import { Stickers } from './Stickers'
import { Title } from './Title'

const CLICK_SLOP = 6
/**
 * How the photos under each pile landed: how far across and down (in % of the
 * photo) and how far turned. The top photos are all straight, so this is the
 * only mess on the roll. Each pile uses the next one.
 */
const SCATTER = [
  [[3, -4, 4], [-3, -2, -3]],
  [[-3, -3, -5], [3, -1, 2]],
  [[4, -1, 2], [-2, -4, -3]],
  [[-4, 0, -3], [2, -4, 5]],
  [[1, -5, -2], [-4, 1, 4]],
]
const piles = allPhotos.filter((photo) => photo.more)
const scatter = (photo: Photo) => piles.indexOf(photo) % SCATTER.length

/** How quickly the roll slows down after it is let go, per millisecond. */
const FRICTION = 0.0025

/** How far the roll moves for each turn of the mouse wheel. */
const WHEEL = 1.6

const size = (photo: Photo) =>
  photo.tall ? 'big tall' : photo.big ? 'big' : photo.small ? 'small' : undefined

/** `leaving` is for a story that was just closed: its photo should be there, without the roll sliding past everything. */
export type Target = Place & { leaving?: boolean }

type Props = {
  visible: boolean
  /** Where to move to. A new object moves there again, even if it is the same place. */
  target: Target
  onSection: (id: string) => void
  onPhoto: (index: number) => void
}

export function Roll({ visible, target, onSection, onPhoto }: Props) {
  const scroller = useRef<HTMLDivElement>(null)
  const end = useLineUp<HTMLParagraphElement>(site.end)
  const drag = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    x: 0,
    y: 0,
    t: 0,
    /** Pixels per millisecond. */
    speed: 0,
    /** Where the roll is, kept here because browsers round it. */
    left: 0,
    glide: 0,
  })
  const stopGlide = () => {
    cancelAnimationFrame(drag.current.glide)
    drag.current.glide = 0
  }
  const wasVisible = useRef(false)
  // Where the page loaded. After a reload, that is wherever the roll was left.
  const loadedAt = useRef(target)

  useEffect(() => {
    const el = scroller.current
    if (!el || !visible) {
      wasVisible.current = false
      return
    }
    stopGlide()
    const find = () => {
      if (target === loadedAt.current && lastSpot?.middle !== undefined) {
        return lastSpot.middle * el.scrollWidth - el.clientWidth / 2
      }
      if (target.photo !== null) {
        const box = el.querySelector(`[data-photo="${target.photo}"]`)!.getBoundingClientRect()
        return el.scrollLeft + box.left + box.width / 2 - el.clientWidth / 2
      }
      return el.querySelector<HTMLElement>(`[data-section="${target.section}"]`)?.offsetLeft ?? 0
    }
    if (target.leaving) {
      const photo = el.querySelector<HTMLElement>(`[data-photo="${target.photo}"]`)!
      const box = photo.getBoundingClientRect()
      const middle = box.left + box.width / 2
      if (middle < 0 || middle > el.clientWidth) el.scrollTo({ left: find(), behavior: 'instant' })
      // The browser hands the focus back to the photo that was clicked. Move it along too.
      const focus = requestAnimationFrame(() => photo.focus({ preventScroll: true }))
      return () => cancelAnimationFrame(focus)
    }
    // Jump when the roll first appears; slide when moving around inside it.
    const smooth = wasVisible.current && !prefersReducedMotion()
    el.scrollTo({ left: find(), behavior: smooth ? 'smooth' : 'instant' })
    if (!wasVisible.current) el.focus({ preventScroll: true })
    wasVisible.current = true

    // The titles change width when the font comes in, which moves everything
    // after them. Line it up again, unless the roll has been moved since.
    if (document.fonts.status !== 'loading') return
    const placed = el.scrollLeft
    let stale = false
    document.fonts.ready.then(() => {
      if (!stale && el.scrollLeft === placed) el.scrollTo({ left: find(), behavior: 'instant' })
    })
    return () => {
      stale = true
    }
  }, [visible, target])

  // A normal mouse wheel pulls the roll sideways. React's wheel events can't
  // be cancelled, so this one is added by hand.
  useEffect(() => {
    const el = scroller.current!
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return
      e.preventDefault()
      stopGlide()
      el.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 24 : 1) * WHEEL
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  const onScroll = () => {
    const el = scroller.current!
    const middle = el.scrollLeft + el.clientWidth / 2
    remember({ middle: middle / el.scrollWidth })
    let current = sections[0].id
    for (const s of el.querySelectorAll<HTMLElement>('[data-section]')) {
      if (s.offsetLeft <= middle) current = s.dataset.section!
    }
    onSection(current)
  }

  // A finger going sideways scrolls natively, and the browser cancels the
  // pointer when it does. This gives the mouse the same pull, and lets a finger
  // going up or down pull the roll too: up is forward, like scrolling a page.
  const onPointerDown = (e: PointerEvent) => {
    const d = drag.current
    if (!e.isPrimary) return
    // Touching a gliding roll only stops it, and shouldn't open a photo.
    d.moved = e.pointerType !== 'mouse' && d.glide !== 0
    if (e.button !== 0) return
    stopGlide()
    const { clientX: x, clientY: y } = e
    Object.assign(d, { active: true, startX: x, startY: y, x, y, t: e.timeStamp, speed: 0 })
    d.left = scroller.current!.scrollLeft
  }
  const onPointerMove = (e: PointerEvent) => {
    const d = drag.current
    const el = scroller.current!
    if (!d.active || !e.isPrimary) return
    const mouse = e.pointerType === 'mouse'
    if (!el.classList.contains('pulling')) {
      const far = mouse ? Math.abs(e.clientX - d.startX) : Math.hypot(e.clientX - d.startX, e.clientY - d.startY)
      if (far < CLICK_SLOP) return
      d.moved = true
      el.setPointerCapture(e.pointerId)
      el.classList.add('pulling')
    }
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    const by = mouse || Math.abs(dx) > Math.abs(dy) ? dx : dy
    d.speed = d.speed * 0.6 + (by / Math.max(e.timeStamp - d.t, 1)) * 0.4
    d.x = e.clientX
    d.y = e.clientY
    d.t = e.timeStamp
    pull(by)
  }
  const pull = (by: number) => {
    const d = drag.current
    const el = scroller.current!
    d.left = Math.min(Math.max(d.left - by, 0), el.scrollWidth - el.clientWidth)
    el.scrollLeft = d.left
  }
  const endDrag = (e: PointerEvent) => {
    const d = drag.current
    if (!d.active || !e.isPrimary) return
    d.active = false
    const pulled = scroller.current!.classList.contains('pulling')
    scroller.current!.classList.remove('pulling')
    // Holding still before letting go leaves it where it is.
    if (!pulled || e.type === 'pointercancel' || e.timeStamp - d.t > 80 || prefersReducedMotion()) return
    let last = performance.now()
    const glide = (now: number) => {
      const dt = Math.max(now - last, 0)
      last = now
      d.speed *= Math.exp(-FRICTION * dt)
      if (Math.abs(d.speed) < 0.03 || !scroller.current) {
        d.glide = 0
        return
      }
      pull(d.speed * dt)
      d.glide = requestAnimationFrame(glide)
    }
    d.glide = requestAnimationFrame(glide)
  }
  // Letting go of a drag over a photo shouldn't open it.
  const onClickCapture = (e: MouseEvent) => {
    // Clicks from the keyboard have no detail.
    if (!drag.current.moved || !e.detail) return
    drag.current.moved = false
    e.preventDefault()
    e.stopPropagation()
  }

  return (
    <main
      ref={scroller}
      className="roll"
      data-visible={visible}
      inert={!visible}
      tabIndex={0}
      aria-label="Camera roll, scrolls sideways"
      onScroll={onScroll}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onClickCapture={onClickCapture}
    >
      <div className="track">
        {sections.map((section, n) => (
          <section key={section.id} data-section={section.id} aria-label={section.title}>
            <header>
              <Title>{section.title}</Title>
              <p>{section.intro}</p>
              {n === 0 && <p className="welcome">{site.welcome}</p>}
            </header>
            <ul>
              {section.photos.map((photo) => {
                const i = allPhotos.indexOf(photo)
                return (
                  <li key={photo.title} className={size(photo)}>
                    <button
                      type="button"
                      className={photo.more ? 'photo pile' : 'photo'}
                      data-photo={i}
                      onClick={() => onPhoto(i)}
                    >
                      <PhotoImage photo={photo} seed={i} />
                      {photo.more?.slice(0, 2).map((page, n) => {
                        const [x, y, turn] = SCATTER[scatter(photo)][n]
                        return (
                          <img
                            key={page.image}
                            className="under"
                            style={{ '--x': `${x}%`, '--y': `${y}%`, '--turn': `${turn}deg`, zIndex: -1 - n } as CSSProperties}
                            src={page.image}
                            alt=""
                            draggable={false}
                            loading="lazy"
                          />
                        )
                      })}
                      <span className="heading">
                        <span className="title">{photo.title}</span>
                        {photo.tech && (
                          <span className="tech">
                            {photo.tech.map((name) => (
                              <span key={name}>{name}</span>
                            ))}
                          </span>
                        )}
                      </span>
                      <span className="caption">{keepDates(photo.caption)}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
        <footer>
          <p className="end" ref={end}>{site.end}</p>
          <p className="reach-out">
            <span>{site.reachOut}</span>
            {['email', 'linkedin'].map((label) => {
              const url = site.links.find((link) => link.label === label)?.url
              return (
                url && (
                  <a key={label} href={url} {...newTab(url)}>
                    {url.startsWith('mailto:') ? url.slice('mailto:'.length) : label}
                  </a>
                )
              )
            })}
          </p>
        </footer>
        <Stickers visible={visible} />
      </div>
    </main>
  )
}
