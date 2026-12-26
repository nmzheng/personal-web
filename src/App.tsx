import { useCallback, useEffect, useState, type MouseEvent } from 'react'
import { sections, site } from './content'
import { CameraScene } from './scene/CameraScene'
import { PhotoViewer } from './roll/PhotoViewer'
import { Roll } from './roll/Roll'

/** The section named in the address (#projects), or null for the camera. */
function sectionFromUrl() {
  const id = window.location.hash.slice(1)
  return sections.some((s) => s.id === id) ? id : null
}

export default function App() {
  const [target, setTarget] = useState(() => {
    const id = sectionFromUrl()
    return id ? { id } : null
  })
  // True once we are inside the camera's screen and the roll has taken over.
  // A link straight to a section starts there.
  const [arrived, setArrived] = useState(target !== null)
  const [current, setCurrent] = useState(target?.id ?? sections[0].id)
  const [photo, setPhoto] = useState<number | null>(null)
  const open = target !== null

  // The browser's back and forward buttons.
  useEffect(() => {
    const onPop = () => {
      const id = sectionFromUrl()
      setTarget(id ? { id } : null)
      setArrived(id !== null)
      setPhoto(null)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const openCamera = useCallback(() => {
    const { id } = sections[0]
    history.pushState(null, '', `#${id}`)
    setTarget({ id })
  }, [])

  const arrive = useCallback(() => setArrived(true), [])

  // Menu links skip the flip, for people in a hurry.
  const goTo = (e: MouseEvent, id: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    if (sectionFromUrl() !== id) history.pushState(null, '', `#${id}`)
    setTarget({ id })
    setArrived(true)
  }

  const goHome = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    if (!open) return
    history.pushState(null, '', window.location.pathname)
    setTarget(null)
    setArrived(false)
  }

  return (
    <>
      <CameraScene
        open={open}
        arrived={arrived}
        screenTitle={sections[0].title}
        onOpen={openCamera}
        onArrive={arrive}
      />

      <div className="landing" data-visible={!open} inert={open}>
        <h1>{site.greeting}</h1>
        <p>{site.intro}</p>
        <button type="button" onClick={openCamera}>
          open the camera
        </button>
      </div>

      <Roll
        visible={open && arrived}
        target={target ?? { id: sections[0].id }}
        onSection={setCurrent}
        onPhoto={setPhoto}
      />

      <nav className="menu" aria-label="Main">
        <a className="home" href="./" onClick={goHome}>
          nicole zheng
        </a>
        {sections.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            aria-current={open && arrived && current === s.id ? 'true' : undefined}
            onClick={(e) => goTo(e, s.id)}
          >
            {s.title}
          </a>
        ))}
        {site.resume && <a href={site.resume}>resume</a>}
      </nav>

      <PhotoViewer index={photo} onChange={setPhoto} />
    </>
  )
}
