import { useEffect, useRef, type MouseEvent, type PointerEvent } from 'react'
import { allPhotos, sections, site } from '../content'
import { prefersReducedMotion } from '../motion'
import { PhotoImage } from './PhotoImage'

/** Small, uneven turns so the photos look laid out by hand. */
const TURNS = [-1.6, 1.2, -0.7, 1.9, -1.1, 0.6]
const CLICK_SLOP = 6

type Props = {
  visible: boolean
  /** Section to move to. A new object moves there again, even if it is the same section. */
  target: { id: string }
  onSection: (id: string) => void
  onPhoto: (index: number) => void
}

export function Roll({ visible, target, onSection, onPhoto }: Props) {
  const scroller = useRef<HTMLDivElement>(null)
  const drag = useRef({ active: false, moved: false, startX: 0, x: 0, speed: 0, glide: 0 })
  const wasVisible = useRef(false)

  useEffect(() => {
    const el = scroller.current
    if (!el || !visible) {
      wasVisible.current = false
      return
    }
    cancelAnimationFrame(drag.current.glide)
    const section = el.querySelector<HTMLElement>(`[data-section="${target.id}"]`)
    // Jump when the roll first appears; slide when moving around inside it.
    const smooth = wasVisible.current && !prefersReducedMotion()
    el.scrollTo({ left: section?.offsetLeft ?? 0, behavior: smooth ? 'smooth' : 'instant' })
    if (!wasVisible.current) el.focus({ preventScroll: true })
    wasVisible.current = true
  }, [visible, target])

  // A normal mouse wheel pulls the roll sideways. React's wheel events can't
  // be cancelled, so this one is added by hand.
  useEffect(() => {
    const el = scroller.current!
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return
      e.preventDefault()
      cancelAnimationFrame(drag.current.glide)
      el.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 24 : 1)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  const onScroll = () => {
    const el = scroller.current!
    const middle = el.scrollLeft + el.clientWidth / 2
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

  const contact = [
    ...(site.email ? [{ label: 'email', url: `mailto:${site.email}` }] : []),
    ...(site.resume ? [{ label: 'resume', url: site.resume }] : []),
    ...site.links,
  ]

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
        {sections.map((section) => (
          <section key={section.id} data-section={section.id} aria-label={section.title}>
            <header>
              <h2>{section.title}</h2>
              <p>{section.intro}</p>
            </header>
            <ul>
              {section.photos.map((photo) => {
                const i = allPhotos.indexOf(photo)
                return (
                  <li key={photo.title} className={photo.big ? 'big' : undefined}>
                    <button
                      type="button"
                      className="photo"
                      style={{ rotate: `${TURNS[i % TURNS.length]}deg` }}
                      onClick={() => onPhoto(i)}
                    >
                      <PhotoImage photo={photo} seed={i} />
                      <span className="title">{photo.title}</span>
                      <span className="caption">{photo.caption}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
        <footer>
          <p className="end">that's the whole roll.</p>
          {contact.length > 0 && (
            <p className="contact">
              {contact.map((c) => (
                <a key={c.url} href={c.url}>
                  {c.label}
                </a>
              ))}
            </p>
          )}
        </footer>
      </div>
    </main>
  )
}
