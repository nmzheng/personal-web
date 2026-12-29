import { useEffect, useRef, useState } from 'react'
import { allPhotos } from '../content'
import { PhotoImage } from './PhotoImage'

type Props = { index: number | null; onChange: (index: number | null) => void }

/** How far a finger has to move sideways to flip to the next photo in a pile. */
const SWIPE = 40

/** One photo, or a pile of them, opened up with its story. */
export function PhotoViewer({ index, onChange }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const isOpen = index !== null
  const [copied, setCopied] = useState<number | null>(null)
  // Which photo of the pile is on top. Opening another story starts from its first.
  const [flip, setFlip] = useState({ index, page: 0 })
  const page = flip.index === index ? flip.page : 0
  const touch = useRef(0)

  useEffect(() => {
    if (isOpen) dialog.current?.showModal()
    else dialog.current?.close()
  }, [isOpen])

  // The button that was used can disappear or switch off on the next story.
  // Keep the focus in here, or the arrow keys stop working.
  useEffect(() => {
    const el = dialog.current
    const focused = document.activeElement
    if (isOpen && el && (!el.contains(focused) || focused?.matches(':disabled'))) el.focus()
  }, [isOpen, index])

  const photo = index === null ? null : allPhotos[index]
  const pages = photo ? [photo, ...(photo.more ?? [])] : []
  const shown = photo ? { ...photo, focus: undefined, ...pages[page] } : null
  /** Goes round to the start after the last one. */
  const turn = (by: number) => setFlip({ index, page: (page + by + pages.length) % pages.length })
  const step = (by: number) => {
    if (index !== null && allPhotos[index + by]) onChange(index + by)
  }

  return (
    <dialog
      ref={dialog}
      className="viewer"
      tabIndex={-1}
      aria-labelledby="viewer-title"
      onClose={() => onChange(null)}
      onClick={(e) => {
        if (e.target === dialog.current) onChange(null)
      }}
      onKeyDown={(e) => {
        // Through the pile first, then on to the next story.
        const by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
        if (!by) return
        if (pages[page + by]) turn(by)
        else step(by)
      }}
    >
      {photo && shown && index !== null && (
        <div className="viewer-body">
          <div
            className="picture"
            onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              const moved = e.changedTouches[0].clientX - touch.current
              if (pages.length > 1 && Math.abs(moved) > SWIPE) turn(moved < 0 ? 1 : -1)
            }}
          >
            <PhotoImage key={shown.image} photo={shown} seed={index} />
            {pages.length > 1 && (
              <div className="flip">
                <button type="button" aria-label="Previous photo in this pile" onClick={() => turn(-1)}>
                  ←
                </button>
                <span aria-live="polite">
                  {page + 1} of {pages.length}
                </span>
                <button type="button" aria-label="Next photo in this pile" onClick={() => turn(1)}>
                  →
                </button>
              </div>
            )}
          </div>
          <div className="story">
            <h2 id="viewer-title">{shown.title}</h2>
            <p className="caption">{shown.caption}</p>
            {shown.story.map((text) => (
              <p key={text}>{text}</p>
            ))}
            {photo.link && (
              <p>
                <a href={photo.link.url}>{photo.link.label}</a>
              </p>
            )}
            <div className="controls">
              <button type="button" disabled={index === 0} onClick={() => step(-1)}>
                previous
              </button>
              <button type="button" disabled={index === allPhotos.length - 1} onClick={() => step(1)}>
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
