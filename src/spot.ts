/**
 * Remembers where someone was, so reloading the page brings them back there.
 * It is kept per tab, and only used if the address is still the same: a shared
 * link always opens at the start of what it points to.
 */
type Spot = {
  hash: string
  /** The middle of what was showing on the roll, as a part of its whole length. */
  middle?: number
  /** Which photo was open, counting the ones inside piles. */
  slide?: number
}

const KEY = 'spot'

function read(): Spot | null {
  try {
    const spot: Spot | null = JSON.parse(sessionStorage.getItem(KEY) ?? 'null')
    return spot?.hash === window.location.hash ? spot : null
  } catch {
    return null
  }
}

/** Where they were before this page loaded, if they were here at all. */
export const lastSpot = read()

const now: Omit<Spot, 'hash'> = { ...lastSpot }

export function remember(part: Omit<Spot, 'hash'>) {
  Object.assign(now, part)
}

const save = () => {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ ...now, hash: window.location.hash }))
  } catch {
    // Some private windows don't allow saving. Reloading then starts from the section.
  }
}
window.addEventListener('pagehide', save)
// Phones can drop a page in the background without telling it.
document.addEventListener('visibilitychange', save)
