import { useEffect, useRef, useState } from 'react'
import { allPhotos } from '../content'
import { PhotoImage } from './PhotoImage'

type Props = { index: number | null; onChange: (index: number | null) => void }

/** One photo opened up, with its story. */
export function PhotoViewer({ index, onChange }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const isOpen = index !== null
  const [copied, setCopied] = useState<number | null>(null)

  useEffect(() => {
    if (isOpen) dialog.current?.showModal()
    else dialog.current?.close()
  }, [isOpen])

  const photo = index === null ? null : allPhotos[index]
  const step = (by: number) => {
    if (index !== null && allPhotos[index + by]) onChange(index + by)
  }

  return (
    <dialog
      ref={dialog}
      className="viewer"
      aria-labelledby="viewer-title"
      onClose={() => onChange(null)}
      onClick={(e) => {
        if (e.target === dialog.current) onChange(null)
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') step(1)
        if (e.key === 'ArrowLeft') step(-1)
      }}
    >
      {photo && index !== null && (
        <div className="viewer-body">
          <PhotoImage photo={photo} seed={index} />
          <div className="story">
            <h2 id="viewer-title">{photo.title}</h2>
            <p className="caption">{photo.caption}</p>
            {photo.story.map((text) => (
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
