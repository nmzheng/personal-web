import type { MouseEvent } from 'react'

export const PHOTO_NAME = 'nicoles-camera.jpg'

/** iPads say they are Macs, but Macs don't have touch screens. */
const isApple = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)

/**
 * iPhones and iPads put downloads in the Files app. Their share menu has "Save
 * Image", which goes to the camera roll, so open that instead. Everywhere else
 * the link downloads the photo as usual.
 */
export function savePhoto(e: MouseEvent<HTMLAnchorElement>, file: File) {
  if (!isApple() || !navigator.canShare?.({ files: [file] })) return
  e.preventDefault()
  const { href } = e.currentTarget
  navigator.share({ files: [file] }).catch((error: unknown) => {
    // They closed the menu without picking anything.
    if (error instanceof DOMException && error.name === 'AbortError') return
    const link = document.createElement('a')
    link.href = href
    link.download = PHOTO_NAME
    link.click()
  })
}
