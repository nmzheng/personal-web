import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../motion'
import { takePhoto } from './digicam'

type Stage = 'asking' | 'live' | 'photo' | 'problem'

function explain(error: unknown) {
  const name = error instanceof DOMException ? error.name : ''
  if (name === 'NotAllowedError') {
    return "no camera access, and that's okay! if you change your mind, allow it in your browser's site settings and try again."
  }
  if (name === 'NotFoundError') return "i couldn't find a camera on this device."
  if (name === 'NotReadableError') return 'your camera is busy. close other apps that are using it and try again.'
  return "the camera didn't start. try again, or try another browser."
}

/** Lets a visitor take a photo of themselves. Nothing is uploaded or kept. */
export function PhotoBooth({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [stage, setStage] = useState<Stage>('asking')
  const [problem, setProblem] = useState('')
  const [count, setCount] = useState(0)
  const [photo, setPhoto] = useState<string | null>(null)
  // Goes up to ask for the camera again.
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (open) dialog.current?.showModal()
    else dialog.current?.close()
  }, [open])

  // The camera is only on while this is open, and goes off as soon as it closes.
  useEffect(() => {
    if (!open) return
    let closed = false
    let stream: MediaStream | null = null
    const stop = () => stream?.getTracks().forEach((track) => track.stop())
    const start = async () => {
      try {
        // Missing altogether on pages that aren't served securely.
        if (!navigator.mediaDevices) throw new Error('no camera support')
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } },
          audio: false,
        })
        if (closed) return stop()
        video.current!.srcObject = stream
        await video.current!.play()
        if (!closed) setStage('live')
      } catch (error) {
        stop()
        if (closed) return
        setProblem(explain(error))
        setStage('problem')
      }
    }
    start()
    return () => {
      closed = true
      stop()
      setStage('asking')
      setCount(0)
      setPhoto(null)
    }
  }, [open, attempt])

  // 3, 2, 1, photo.
  useEffect(() => {
    if (count === 0) return
    const timer = setTimeout(() => {
      if (count > 1) return setCount(count - 1)
      setCount(0)
      takePhoto(video.current!).toBlob(
        (blob) => {
          if (!blob) return
          setPhoto(URL.createObjectURL(blob))
          setStage('photo')
        },
        'image/jpeg',
        0.88,
      )
    }, 800)
    return () => clearTimeout(timer)
  }, [count])

  useEffect(() => {
    if (photo) return () => URL.revokeObjectURL(photo)
  }, [photo])

  return (
    <dialog
      ref={dialog}
      className="booth"
      aria-label="Try the camera"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialog.current) onClose()
      }}
    >
      <div className="frame">
        <video ref={video} muted playsInline hidden={stage !== 'live'} />
        {stage === 'asking' && <p className="message">your browser will ask if it can use your camera.</p>}
        {stage === 'problem' && (
          <p className="message" role="alert">
            {problem}
          </p>
        )}
        {count > 0 && (
          <span className="count" role="status">
            {count === 1 ? 'smile!' : count - 1}
          </span>
        )}
        {stage === 'photo' && photo && (
          <>
            <img src={photo} alt="The photo you just took" />
            {!prefersReducedMotion() && <span className="flash" />}
          </>
        )}
      </div>
      <div className="bar">
        <p className="note">photos stay on your device. i never see them.</p>
        <div className="controls">
          <button type="button" onClick={onClose}>
            close
          </button>
          {stage === 'problem' && (
            <button
              type="button"
              onClick={() => {
                setStage('asking')
                setAttempt(attempt + 1)
              }}
            >
              try again
            </button>
          )}
          {stage === 'live' && (
            <button type="button" disabled={count > 0} onClick={() => setCount(4)}>
              take a photo
            </button>
          )}
          {stage === 'photo' && photo && (
            <>
              <button
                type="button"
                onClick={() => {
                  setPhoto(null)
                  setStage('live')
                }}
              >
                retake
              </button>
              <a href={photo} download="nicoles-camera.jpg">
                save it
              </a>
            </>
          )}
        </div>
      </div>
    </dialog>
  )
}
