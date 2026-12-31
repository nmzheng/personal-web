import { useCallback, useEffect, useRef, useState } from 'react'
import { allPhotos, sections, type Photo, type Section } from '../content'
import { newTab } from '../newTab'
import { lastSpot, remember } from '../spot'
import { keepDates } from './keepDates'
import { PhotoImage } from './PhotoImage'
import { SectionCard } from './SectionCard'
import { Title } from './Title'
import { useSwipe } from './useSwipe'

type Props = { index: number | null; onChange: (index: number | null) => void }

type Slide = {
  /** The story it belongs to. A break belongs to the story after it. */
  index: number
  /** Its place in the pile, or -1 for a break. */
  page: number
  content: Photo
  /** Only for a break: the section that is about to start. */
  next?: Section
}

/** Every photo of a story, with what is written next to each. */
const pagesOf = (photo: Photo): Slide[] => {
  const index = allPhotos.indexOf(photo)
  return [photo, ...(photo.more ?? [])].map((page, n) => ({
    index,
    page: n,
    /** What is on this page, with the first one filling in for anything it leaves out. */
    content: {
      ...photo,
      ...page,
      focus: undefined,
      // A photo with its own story isn't about the project itself, so it only shows its own.
      tech: page.story ? page.tech : photo.tech,
    },
  }))
}

/** Every photo there is, piles included, in the order they are flipped through, with a break before each new section. */
const slides = sections.flatMap((section, n): Slide[] => {
  const pages = section.photos.flatMap(pagesOf)
  if (n === 0) return pages
  const content = { title: 'up next', caption: section.intro, story: [] }
  return [{ index: pages[0].index, page: -1, content, next: section }, ...pages]
})
const firstOf = (index: number) => slides.findIndex((s) => s.index === index && s.page === 0)
/** Where the buttons stop: at every story, and at the breaks. */
const stops = slides.flatMap((s, i) => (s.page <= 0 ? [i] : []))

type WordsProps = {
  slide: Slide
  /** 0 for the photo being looked at, -1 or 1 for the ones waiting on either side. */
  place: number
  onPick: (slide: number) => void
}

/** What is written next to one photo. */
function Words({ slide: { content, next }, place, onPick }: WordsProps) {
  const links = [content.link, content.code && { label: 'see the code', url: content.code }].filter((l) => !!l)
  return (
    <div className="text" style={{ left: `${place * 100}%`, right: `${-place * 100}%` }} inert={place !== 0}>
      <div className="scroll">
        <Title id={place === 0 ? 'viewer-title' : undefined}>{content.title}</Title>
        <p className="caption">{keepDates(content.caption)}</p>
        {content.story.map((text) => (
          <p key={text}>{text}</p>
        ))}
        {next && (
          <ul className="names">
            {next.photos.map((photo) => (
              <li key={photo.title}>
                <button type="button" onClick={() => onPick(firstOf(allPhotos.indexOf(photo)))}>
                  {photo.title}
                </button>
              </li>
            ))}
          </ul>
        )}
        {content.tech && <p className="tech">{content.tech.join(' · ')}</p>}
      </div>
      {links.length > 0 && (
        <p className="out">
          {links.map(({ label, url }) => (
            <a key={url} href={url} {...newTab(url)}>
              {label}
            </a>
          ))}
        </p>
      )}
    </div>
  )
}

/**
 * One photo opened up with its story. Clicking it on the right, or swiping anywhere, goes
 * through its pile, then on to the next story. Clicking on the left goes back. The buttons go
 * straight to another story, or to the break before a new section.
 */
export function PhotoViewer({ index, onChange }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const isOpen = index !== null
  // Opening another story starts from the first photo of its pile.
  // Reloading stays on the same photo of the pile.
  const [last, setLast] = useState(slides[lastSpot?.slide ?? 0] ? (lastSpot?.slide ?? 0) : 0)
  const at = index === null ? 0 : slides[last].index === index ? last : firstOf(index)

  useEffect(() => {
    if (isOpen) {
      dialog.current?.showModal()
      // Without this the first button is outlined before anyone has used it.
      dialog.current?.focus()
    } else {
      dialog.current?.close()
    }
  }, [isOpen])

  // Buttons switch off at the first and last photo. Keep the focus in here
  // then, or the arrow keys stop working.
  useEffect(() => {
    const el = dialog.current
    const focused = document.activeElement
    if (isOpen && el && (!el.contains(focused) || focused?.matches(':disabled'))) el.focus()
  }, [isOpen, at])

  useEffect(() => remember({ slide: at }), [at])

  const show = useCallback(
    (slide: number) => {
      setLast(slide)
      onChange(slides[slide].index)
    },
    [onChange],
  )
  const { picture, strip, words, go, handlers } = useSwipe(dialog, at, slides.length, show, isOpen)

  const stop = stops.findLastIndex((i) => i <= at)
  const pile = isOpen && !slides[at].next ? slides.filter((s) => s.index === index && s.page >= 0) : []

  return (
    <dialog
      ref={dialog}
      className="viewer"
      tabIndex={-1}
      aria-labelledby="viewer-title"
      onClose={() => {
        setLast(0)
        onChange(null)
      }}
      onClick={(e) => {
        if (e.target === dialog.current) onChange(null)
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(1)
        if (e.key === 'ArrowLeft') go(-1)
      }}
      {...handlers}
    >
      {isOpen && (
        <div className="viewer-body">
          <div className="picture" ref={picture}>
            <div className="strip" ref={strip}>
              {[at - 1, at, at + 1].map(
                (n) =>
                  slides[n] && (
                    <div
                      key={n}
                      className="slide"
                      style={{ left: `${(n - at) * 100}%`, right: `${(at - n) * 100}%` }}
                      aria-hidden={n !== at}
                    >
                      {slides[n].next ? (
                        <SectionCard title={slides[n].next.title} />
                      ) : (
                        <PhotoImage photo={slides[n].content} seed={slides[n].index} eager />
                      )}
                    </div>
                  ),
              )}
            </div>
            <button
              type="button"
              className="tap back"
              aria-label="Previous photo"
              disabled={at === 0}
              onClick={() => go(-1)}
            />
            <button
              type="button"
              className="tap"
              aria-label="Next photo"
              disabled={at === slides.length - 1}
              onClick={() => go(1)}
            />
            {pile.length > 1 && (
              <div className="dots" role="img" aria-label={`Photo ${slides[at].page + 1} of ${pile.length}`}>
                {pile.map((s) => (
                  <i key={s.page} className={s.page === slides[at].page ? 'now' : undefined} />
                ))}
              </div>
            )}
          </div>
          <div className="story">
            <div className="words">
              <div className="strip" ref={words}>
                {[at - 1, at, at + 1].map(
                  (n) => slides[n] && <Words key={n} slide={slides[n]} place={n - at} onPick={show} />,
                )}
              </div>
            </div>
            <div className="controls">
              <button type="button" disabled={stop === 0} onClick={() => show(stops[stop - 1])}>
                prev story
              </button>
              <button
                type="button"
                disabled={stop === stops.length - 1}
                onClick={() => show(stops[stop + 1])}
              >
                next story
              </button>
              <button type="button" onClick={() => onChange(null)}>
                close
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  )
}
