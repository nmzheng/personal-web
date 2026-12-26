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

/**
 * The headline and the line under it, sized so both are the same length
 * whatever they say. On phones the second one runs over two lines, and the
 * longer of those matches the headline.
 */
export function Intro() {
  const box = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const fit = () => {
      if (!box.current) return
      const [title, line] = box.current.children
      const lineStyle = getComputedStyle(line)
      const width = inkWidth(site.greeting, getComputedStyle(title))
      const words = site.intro.split(' ')
      const halves = words
        .slice(1)
        .map((_, i) =>
          Math.max(
            inkWidth(words.slice(0, i + 1).join(' '), lineStyle),
            inkWidth(words.slice(i + 1).join(' '), lineStyle),
          ),
        )
      const { style } = box.current
      style.setProperty('--title-width', String(width))
      style.setProperty('--fit-one', String(width / inkWidth(site.intro, lineStyle)))
      style.setProperty('--fit-two', String(width / Math.min(...halves)))
    }
    fit()
    // Measure again once the real font has loaded.
    document.fonts.ready.then(fit)
  }, [])

  return (
    <div ref={box} className="intro">
      <h1>{site.greeting}</h1>
      <p>{site.intro}</p>
    </div>
  )
}
