import { useLayoutEffect, useRef } from 'react'
import { site } from './content'

/** Width of the drawn letters, as a multiple of the font size. */
function inkWidth(text: string, style: CSSStyleDeclaration) {
  const ctx = document.createElement('canvas').getContext('2d')!
  ctx.font = `${style.fontWeight} 1000px ${style.fontFamily}`
  const { actualBoundingBoxLeft: left, actualBoundingBoxRight: right } = ctx.measureText(text)
  const spacing = (parseFloat(style.letterSpacing) || 0) / parseFloat(style.fontSize)
  return (left + right) / 1000 + spacing * (text.length - 1)
}

/** The narrowest `words` can be when they run over `lines` lines, given how wide a piece of text is. */
function narrowest(words: string[], lines: number, widthOf: (text: string) => number): number {
  if (lines === 1) return widthOf(words.join(' '))
  const options = words
    .slice(lines - 1)
    .map((_, i) =>
      Math.max(widthOf(words.slice(0, i + 1).join(' ')), narrowest(words.slice(i + 1), lines - 1, widthOf)),
    )
  return Math.min(...options)
}

/** The smallest the text under the headline gets, in pixels, and the most lines it runs over. */
const SMALLEST = 15
const MOST_LINES = 3

/**
 * The headline and the text under it, sized so the text's longest line is as
 * long as the headline whatever they say, over as few lines as stay readable.
 */
export function Intro() {
  const box = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const fit = () => {
      if (!box.current) return
      const [title, text] = box.current.children as HTMLCollectionOf<HTMLElement>
      const titleStyle = getComputedStyle(title)
      const textStyle = getComputedStyle(text)
      const width = inkWidth(site.title, titleStyle) * parseFloat(titleStyle.fontSize)
      const words = site.intro.split(' ')
      let size = 0
      for (let lines = 1; size < SMALLEST && lines <= MOST_LINES; lines++) {
        size = width / narrowest(words, lines, (part) => inkWidth(part, textStyle))
      }
      text.style.fontSize = `${size}px`
      // A little wider than the letters, so rounding never pushes a word down.
      text.style.maxWidth = `${width + size * 0.2}px`
    }
    fit()
    // Measure again once the real font has loaded, and when the headline changes size.
    document.fonts.ready.then(fit)
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])

  return (
    <div ref={box} className="intro">
      <h1>{site.title}</h1>
      <p>{site.intro}</p>
    </div>
  )
}
