import { useCallback, useEffect, useRef, useState } from 'react'
import { allPhotos } from '../content'
import { PhotoImage } from './PhotoImage'
import { useSwipe } from './useSwipe'

type Props = { index: number | null; onChange: (index: number | null) => void }

/** Every photo there is, piles included, in the order they are flipped through. */
const slides = allPhotos.flatMap((photo, index) =>
  [photo, ...(photo.more ?? [])].map((page, n) => ({
    index,
    page: n,
    /** What is on this page, with the first one filling in for anything it leaves out. */
    content: { ...photo, ...page, focus: undefined },
  })),
)
const firstOf = (index: number) => slides.findIndex((s) => s.index === index)

/**
 * One photo opened up with its story. Clicking or swiping it goes through its
 * pile, then on to the next story. The buttons go straight to another story.
 */
export function PhotoViewer({ index, onChange }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const isOpen = index !== null
  const [copied, setCopied] = useState<number | null>(null)
  // Opening another story starts from the first photo of its pile.
  const [last, setLast] = useState(0)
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

  const show = useCallback(
    (slide: number) => {
      setLast(slide)
      onChange(slides[slide].index)
    },
    [onChange],
  )
  const { picture, strip, go, handlers } = useSwipe(at, slides.length, show, isOpen)

  const { content } = slides[at]
  const pile = isOpen ? slides.filter((s) => s.index === index) : []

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
    >
      {isOpen && (
        <div className="viewer-body">
          <div className="picture" ref={picture} {...handlers}>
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
                      <PhotoImage photo={slides[n].content} seed={slides[n].index} eager />
                    </div>
                  ),
              )}
            </div>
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
            <h2 id="viewer-title">{content.title}</h2>
            <p className="caption">{content.caption}</p>
            {content.story.map((text) => (
              <p key={text}>{text}</p>
            ))}
            {content.link && (
              <p>
                <a href={content.link.url}>{content.link.label}</a>
              </p>
            )}
            <div className="controls">
              <button type="button" disabled={index === 0} onClick={() => show(firstOf(index - 1))}>
                previous
              </button>
              <button
                type="button"
                disabled={index === allPhotos.length - 1}
                onClick={() => show(firstOf(index + 1))}
              >
                next
              </button>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href).then(
                    () => setCopied(index),
                    () => window.prompt('Copy this link', window.location.href),
                  )
                }}
              >
                {copied === index ? 'copied' : 'copy link'}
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
