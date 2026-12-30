import { useLayoutEffect, useRef } from 'react'

/** Where the drawn letters start and end, as multiples of the font size. */
export function ink(text: string, style: CSSStyleDeclaration) {
  const ctx = document.createElement('canvas').getContext('2d')!
  ctx.font = `${style.fontWeight} 1000px ${style.fontFamily}`
  const { actualBoundingBoxLeft: left, actualBoundingBoxRight: right } = ctx.measureText(text)
  const spacing = (parseFloat(style.letterSpacing) || 0) / parseFloat(style.fontSize)
  return { start: -left / 1000, end: right / 1000 + spacing * (text.length - 1) }
}

/**
 * Letters start a little way in from their own edge: a "p" more than an "s",
 * and more the bigger they are. This moves a title so its first letter is right
 * above the first letter of the text under it.
 */
export function lineUp(title: HTMLElement, under: HTMLElement) {
  const titleStyle = getComputedStyle(title)
  const underStyle = getComputedStyle(under)
  const above = ink(title.textContent, titleStyle).start
  const below = ink(under.textContent, underStyle).start * parseFloat(underStyle.fontSize)
  title.style.marginLeft = `calc(${below}px - ${above}em)`
}

/** Keeps a title lined up with whatever comes right after it. */
export function useLineUp<T extends HTMLElement>(text: string) {
  const title = useRef<T>(null)

  useLayoutEffect(() => {
    const fit = () => {
      const under = title.current?.nextElementSibling
      if (under) lineUp(title.current!, under as HTMLElement)
    }
    fit()
    // Measure again once the real font has loaded.
    document.fonts.ready.then(fit)
  }, [text])

  return title
}
