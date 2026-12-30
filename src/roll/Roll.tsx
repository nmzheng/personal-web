import { useEffect, useRef, type CSSProperties, type MouseEvent, type PointerEvent } from 'react'
import { allPhotos, sections, site, type Photo, type Place } from '../content'
import { useLineUp } from '../lineUp'
import { prefersReducedMotion } from '../motion'
import { newTab } from '../newTab'
import { lastSpot, remember } from '../spot'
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

/** How far the roll moves for each turn of the mouse wheel. */
const WHEEL = 1.6

const size = (photo: Photo) =>
  photo.tall ? 'big tall' : photo.big ? 'big' : photo.small ? 'small' : undefined

type Props = {
  visible: boolean
  /** Where to move to. A new object moves there again, even if it is the same place. */
  target: Place
  onSection: (id: string) => void
  onPhoto: (index: number) => void
}

export function Roll({ visible, target, onSection, onPhoto }: Props) {
  const scroller = useRef<HTMLDivElement>(null)
  const end = useLineUp<HTMLParagraphElement>(site.end)
  const drag = useRef({ active: false, moved: false, startX: 0, x: 0, speed: 0, glide: 0 })
  const wasVisible = useRef(false)
  // Where the page loaded. After a reload, that is wherever the roll was left.
  const loadedAt = useRef(target)

  useEffect(() => {
    const el = scroller.current
    if (!el || !visible) {
      wasVisible.current = false
      return
    }
    cancelAnimationFrame(drag.current.glide)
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
      cancelAnimationFrame(drag.current.glide)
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

  // Touch already drags natively; this gives the mouse the same pull.
  const onPointerDown = (e: PointerEvent) => {
    const d = drag.current
    d.moved = false
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    cancelAnimationFrame(d.glide)
    Object.assign(d, { active: true, startX: e.clientX, x: e.clientX, speed: 0 })
  }
  const onPointerMove = (e: PointerEvent) => {
    const d = drag.current
    if (!d.active) return
    if (!d.moved) {
      if (Math.abs(e.clientX - d.startX) < CLICK_SLOP) return
      d.moved = true
      scroller.current!.setPointerCapture(e.pointerId)
      scroller.current!.classList.add('pulling')
    }
    const dx = e.clientX - d.x
    d.x = e.clientX
    d.speed = d.speed * 0.6 + dx * 0.4
    scroller.current!.scrollLeft -= dx
  }
  const endDrag = () => {
    const d = drag.current
    if (!d.active) return
    d.active = false
    scroller.current!.classList.remove('pulling')
    if (!d.moved || prefersReducedMotion()) return
    const glide = () => {
      d.speed *= 0.95
      if (Math.abs(d.speed) < 0.5 || !scroller.current) return
      scroller.current.scrollLeft -= d.speed
      d.glide = requestAnimationFrame(glide)
    }
    d.glide = requestAnimationFrame(glide)
  }
  // Letting go of a drag over a photo shouldn't open it.
  const onClickCapture = (e: MouseEvent) => {
    if (!drag.current.moved) return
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
                      <span className="caption">{photo.caption}</span>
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
