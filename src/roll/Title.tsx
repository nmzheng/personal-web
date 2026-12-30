import { useLineUp } from '../lineUp'

/** A big title, lined up with the text that comes right after it. */
export function Title({ id, children }: { id?: string; children: string }) {
  const title = useLineUp<HTMLHeadingElement>(children)

  return (
    <h2 ref={title} id={id}>
      {children}
    </h2>
  )
}
