import { useLayoutEffect, useRef } from 'react'
import { lineUp } from '../lineUp'

/** A big title, lined up with the text that comes right after it. */
export function Title({ id, children }: { id?: string; children: string }) {
  const title = useRef<HTMLHeadingElement>(null)

  useLayoutEffect(() => {
    const fit = () => {
      const under = title.current?.nextElementSibling
      if (under) lineUp(title.current!, under as HTMLElement)
    }
    fit()
    // Measure again once the real font has loaded.
    document.fonts.ready.then(fit)
  }, [children])

  return (
    <h2 ref={title} id={id}>
      {children}
    </h2>
  )
}
