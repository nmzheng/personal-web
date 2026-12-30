import { useEffect, useRef } from 'react'
import { site } from '../content'
import { PHOTO_NAME, savePhoto } from './savePhoto'
import type { useBooth } from './useBooth'

type Props = { booth: ReturnType<typeof useBooth>; open: boolean; onClose: () => void; onSeePhotos: () => void }

/** The buttons under the camera while a visitor takes a photo of themselves. */
export function PhotoBooth({ booth, open, onClose, onSeePhotos }: Props) {
  const { video, stage, status, counting, photo, shoot, retake, tryAgain } = booth
  const close = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    close.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <>
      <video ref={video} className="booth-video" muted playsInline aria-hidden tabIndex={-1} />
      {open && (
        <div className="booth" role="dialog" aria-label="Take a pic">
          <p className="visually-hidden" role="status">
            {status}
          </p>
          <div className="controls">
            <button ref={close} type="button" onClick={onClose}>
              close
            </button>
            {stage === 'problem' && (
              <button type="button" onClick={tryAgain}>
                try again
              </button>
            )}
            {stage === 'live' && (
              <button type="button" className="main" disabled={counting} onClick={shoot}>
                capture
              </button>
            )}
            {stage === 'photo' && photo && (
              <>
                <button type="button" onClick={retake}>
                  retake
                </button>
                <a href={photo.url} download={PHOTO_NAME} onClick={(e) => savePhoto(e, photo.file)}>
                  save it
                </a>
              </>
            )}
          </div>
          {/* One line here at a time: the promise before the photo, the way on after it. */}
          {stage === 'photo' || stage === 'problem' ? (
            <button type="button" className="quiet" onClick={onSeePhotos}>
              {site.afterPhotoLabel}
            </button>
          ) : (
            <p className="note">don't worry, this is for your eyes only</p>
          )}
        </div>
      )}
    </>
  )
}
