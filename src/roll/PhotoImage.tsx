import type { Photo } from '../content'

type Picture = Pick<Photo, 'image' | 'alt' | 'focus'>

const TINTS = [
  ['#c9dbe4', '#7fa5bc'],
  ['#ebe0c8', '#c3ae84'],
  ['#7ea3ba', '#d5e4eb'],
  ['#2f5b78', '#8fb3c9'],
]

/** The photo, or rings on a plain colour until there is one. */
export function PhotoImage({ photo, seed, eager }: { photo: Picture; seed: number; eager?: boolean }) {
  if (photo.image) {
    return (
      <img
        src={photo.image}
        alt={photo.alt ?? ''}
        style={{ objectPosition: photo.focus }}
        draggable={false}
        loading={eager ? 'eager' : 'lazy'}
      />
    )
  }
  const [ground, line] = TINTS[(seed * 3 + (seed >> 2)) % TINTS.length]
  const cx = 60 + ((seed * 137) % 280)
  const cy = 50 + ((seed * 89) % 200)
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="400" height="300" fill={ground} />
      <g fill="none" stroke={line} strokeWidth="2">
        {Array.from({ length: 24 }, (_, i) => (
          <circle key={i} cx={cx} cy={cy} r={14 + i * 17} />
        ))}
      </g>
    </svg>
  )
}
