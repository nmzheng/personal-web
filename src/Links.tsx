import { site } from './content'
import { newTab } from './newTab'

/** Drawn on a 16 by 16 grid. Links without an icon show their label. */
const ICONS: Record<string, string> = {
  github:
    'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z',
  linkedin:
    'M1.5 5.5h2.8V15H1.5zM2.9 1a1.65 1.65 0 1 1 0 3.3 1.65 1.65 0 0 1 0-3.3ZM6.2 5.5h2.7v1.3c.5-.9 1.5-1.55 2.8-1.55 2.7 0 3.3 1.7 3.3 4.1V15h-2.8v-5c0-1.2-.1-2.4-1.5-2.4s-1.7 1.1-1.7 2.3V15H6.2z',
  // A page with a folded corner and lines of writing.
  resume:
    'M2.5 0h7v4.5H14V16H2.5zM10.7.2l3.1 3.1h-3.1zM5 7v1.2h6.5V7zM5 9.6v1.2h6.5V9.6zM5 12.2v1.2h4v-1.2z',
  email: 'M1.5 2.5h13L8 8zM.5 3.6 8 10l7.5-6.4v9.9H.5z',
}

/** How far across each drawing starts, and how wide it is, so the gaps between them come out even. */
const SPAN: Record<string, [start: number, width: number]> = {
  github: [0, 16],
  linkedin: [1.25, 13.75],
  resume: [2.5, 11.5],
  email: [0.5, 15],
}

/** What shows under the icons while pointing at one: where it goes, without the technical start. */
function hint(label: string, url: string | null) {
  if (label === 'resume') return 'download'
  return (url ?? label).replace(/^(mailto:|https?:\/\/(www\.)?)/, '').replace(/\/$/, '')
}

/** Email opens in place and the resume downloads; everything else gets a new tab. */
function opening(label: string, url: string) {
  if (label === 'resume') return { download: true }
  return newTab(url)
}

export function Links() {
  return (
    <ul className="links">
      {site.links.map(({ label, url }) => {
        // Links still to be filled in show faintly, and only while working on the site.
        if (!url && !import.meta.env.DEV) return null
        const [start, width] = SPAN[label] ?? [0, 16]
        const face = ICONS[label] ? (
          <svg viewBox={`${start} 0 ${width} 16`} aria-hidden>
            <path d={ICONS[label]} fillRule="evenodd" />
          </svg>
        ) : (
          label
        )
        return (
          <li key={label}>
            {url ? (
              <a href={url} aria-label={label === 'resume' ? 'download resume' : label} {...opening(label, url)}>
                {face}
              </a>
            ) : (
              <span>{face}</span>
            )}
            <small aria-hidden>{hint(label, url)}</small>
          </li>
        )
      })}
    </ul>
  )
}
