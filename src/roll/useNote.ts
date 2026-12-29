import { useEffect, useState, type RefObject } from 'react'

const KEY = 'sticker-note'
/** How long it has to be in view before it shows, so it doesn't flash while sliding past. */
const WAIT = 700

function seen() {
  try {
    return localStorage.getItem(KEY) !== null
  } catch {
    return false
  }
}

/**
 * A note for people who are here for the first time. It shows once it is all in
 * view, and goes away for good when it is scrolled off the screen or `hide` is called.
 */
export function useNote(note: RefObject<HTMLElement | null>, visible: boolean) {
  const [state, setState] = useState<'waiting' | 'shown' | 'done'>(() => (seen() ? 'done' : 'waiting'))

  useEffect(() => {
    if (!visible || state === 'done' || !note.current) return
    let timer = 0
    const observer = new IntersectionObserver(
      ([entry]) => {
        clearTimeout(timer)
        if (state === 'shown') {
          if (!entry.isIntersecting) setState('done')
        } else if (entry.intersectionRatio > 0.98) {
          timer = window.setTimeout(() => {
            setState('shown')
            try {
              localStorage.setItem(KEY, 'seen')
            } catch {
              // Some private windows don't allow saving. It just shows again next time.
            }
          }, WAIT)
        }
      },
      { threshold: [0, 0.99] },
    )
    observer.observe(note.current)
    return () => {
      clearTimeout(timer)
      observer.disconnect()
    }
  }, [note, visible, state])

  return { shown: state === 'shown', hide: () => setState('done') }
}
