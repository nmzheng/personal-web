import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../motion'
import { drawMirrored, takePhoto } from './digicam'
import { PHOTO_NAME } from './savePhoto'

type Stage = 'asking' | 'live' | 'photo' | 'problem'

const FONT = "'Familjen Grotesk Variable', Helvetica, Arial, sans-serif"
/** All in milliseconds. */
/** Time to turn round and read the message before the browser's own question pops up. */
const READ_TIME = 4000
const COUNT_TIME = 700
const SMILE_TIME = 800
/** From the start of the flash to the photo. */
const SHUTTER_DELAY = 250
/** The flash stays bright until the photo is ready behind it, then fades. */
const FLASH_HOLD = 400
const FLASH_FADE = 700

function explain(error: unknown) {
  const name = error instanceof DOMException ? error.name : ''
  if (name === 'NotAllowedError') {
    return "no camera access, and that's okay! if you change your mind, allow it in your browser's site settings and try again."
  }
  if (name === 'NotFoundError') return "i couldn't find a camera on this device."
  if (name === 'NotReadableError') return 'your camera is busy. close other apps that are using it and try again.'
  return "the camera didn't start. try again, or try another browser."
}

/** Some browsers can't say; then assume they will ask. */
async function cameraPermission(): Promise<PermissionState> {
  try {
    return (await navigator.permissions.query({ name: 'camera' as PermissionName })).state
  } catch {
    return 'prompt'
  }
}

/** Writes a message in the middle of the display, over as many lines as it needs. */
function drawMessage(ctx: CanvasRenderingContext2D, w: number, h: number, message: string) {
  const size = 44
  ctx.font = `400 ${size}px ${FONT}`
  ctx.fillStyle = '#143750'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const wrap = (width: number) => {
    const lines = ['']
    for (const word of message.split(' ')) {
      const longer = `${lines[lines.length - 1]} ${word}`.trim()
      if (ctx.measureText(longer).width > width) lines.push(word)
      else lines[lines.length - 1] = longer
    }
    return lines
  }
  // As narrow as it goes without needing another line, so no word ends up alone.
  let width = w * 0.74
  let lines = wrap(width)
  for (;;) {
    const narrower = wrap((width -= 10))
    if (narrower.length > lines.length || width < w * 0.2) break
    lines = narrower
  }
  lines.forEach((line, i) => ctx.fillText(line, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.35))
}

/**
 * Lets a visitor take a photo of themselves. The picture is painted onto the
 * 3D camera's display by `draw`. Nothing is uploaded or kept.
 */
export function useBooth(open: boolean) {
  const video = useRef<HTMLVideoElement>(null)
  const [stage, setStage] = useState<Stage>('asking')
  const [problem, setProblem] = useState('')
  // Whether the browser already has permission, so it won't ask.
  const [allowed, setAllowed] = useState(false)
  const [count, setCount] = useState(0)
  const [photo, setPhoto] = useState<{ canvas: HTMLCanvasElement; url: string; file: File } | null>(null)
  // When the flash went off.
  const [flash, setFlash] = useState<number | null>(null)
  // Goes up to ask for the camera again.
  const [attempt, setAttempt] = useState(0)

  // The visitor's camera is only on while this is open, and goes off as soon as it closes.
  useEffect(() => {
    if (!open) return
    let closed = false
    let stream: MediaStream | null = null
    const stop = () => stream?.getTracks().forEach((track) => track.stop())
    const start = async () => {
      try {
        // Missing altogether on pages that aren't served securely.
        if (!navigator.mediaDevices) throw new Error('no camera support')
        const permission = await cameraPermission()
        if (closed) return
        setAllowed(permission === 'granted')
        if (permission === 'prompt' && attempt === 0) {
          await new Promise((resolve) => setTimeout(resolve, READ_TIME))
          if (closed) return
        }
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
      setFlash(null)
      setPhoto(null)
    }
  }, [open, attempt])

  // 3, 2, 1, "smile!", then the flash.
  useEffect(() => {
    if (count === 0) return
    const timer = setTimeout(
      () => {
        setCount(count - 1)
        if (count === 1) setFlash(performance.now())
      },
      count === 1 ? SMILE_TIME : COUNT_TIME,
    )
    return () => clearTimeout(timer)
  }, [count])

  // The photo is taken during the flash, not before it. People keep smiling
  // until they see it, and what a webcam shows is always slightly behind.
  useEffect(() => {
    if (flash === null) return
    const timer = setTimeout(() => {
      const canvas = takePhoto(video.current!)
      canvas.toBlob(
        (blob) => {
          if (!blob) return
          const file = new File([blob], PHOTO_NAME, { type: blob.type })
          setPhoto({ canvas, url: URL.createObjectURL(blob), file })
          setStage('photo')
        },
        'image/jpeg',
        0.88,
      )
    }, SHUTTER_DELAY)
    return () => clearTimeout(timer)
  }, [flash])

  useEffect(() => {
    if (photo) return () => URL.revokeObjectURL(photo.url)
  }, [photo])

  const countdown = count === 0 ? '' : count === 1 ? 'smile!' : String(count - 1)

  const asking = allowed ? 'one sec, starting the camera...' : 'your browser will ask if it can use your camera.'

  const draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = '#c9dbe4'
    ctx.fillRect(0, 0, w, h)
    if (stage === 'asking') drawMessage(ctx, w, h, asking)
    if (stage === 'problem') drawMessage(ctx, w, h, problem)
    if (stage === 'live' && video.current) drawMirrored(ctx, video.current, w, h)
    if (countdown) {
      ctx.save()
      ctx.font = `500 200px ${FONT}`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = '#fff'
      ctx.shadowColor = 'rgba(20, 55, 80, 0.6)'
      ctx.shadowBlur = 30
      ctx.fillText(countdown, w / 2, h / 2)
      ctx.restore()
    }
    if (stage === 'photo' && photo) ctx.drawImage(photo.canvas, 0, 0, w, h)
    if (flash !== null && !prefersReducedMotion()) {
      const left = 1 - Math.max(0, performance.now() - flash - FLASH_HOLD) / FLASH_FADE
      if (left > 0) {
        ctx.fillStyle = `rgba(255, 253, 246, ${0.95 * left * left})`
        ctx.fillRect(0, 0, w, h)
      }
    }
  }

  return {
    video,
    stage,
    /** What the display says, for people who can't see it. */
    status: stage === 'problem' ? problem : stage === 'photo' ? 'photo taken' : stage === 'asking' ? asking : countdown,
    counting: count > 0 || flash !== null,
    photo,
    draw,
    shoot: () => setCount(4),
    retake: () => {
      setFlash(null)
      setPhoto(null)
      setStage('live')
    },
    tryAgain: () => {
      setStage('asking')
      setAttempt(attempt + 1)
    },
  }
}
