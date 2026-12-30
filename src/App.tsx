import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react'
import { hashFor, placeFromHash, sectionOf, sections, site, type Place } from './content'
import { Intro } from './Intro'
import { Links } from './Links'
import { Backup } from './scene/Backup'
import { CameraScene } from './scene/CameraScene'
import { PhotoBooth } from './booth/PhotoBooth'
import { useBooth } from './booth/useBooth'
import { PhotoViewer } from './roll/PhotoViewer'
import { Roll } from './roll/Roll'

const START: Place = { section: sections[0].id, photo: null }

/** Let the browser handle clicks that open a new tab or window. */
const opensElsewhere = (e: MouseEvent) => e.metaKey || e.ctrlKey || e.shiftKey

export default function App() {
  // Where the roll was last sent, or null for the camera.
  const [target, setTarget] = useState(() => placeFromHash(window.location.hash))
  // True once we are inside the camera's screen and the roll has taken over.
  // A link straight to a section or story starts there.
  const [arrived, setArrived] = useState(target !== null)
  const [current, setCurrent] = useState(target?.section ?? START.section)
  const [photo, setPhoto] = useState(target?.photo ?? null)
  // The same as `photo`, but readable straight away inside event handlers.
  const shown = useRef(photo)
  const closing = useRef(false)
  const open = target !== null
  const [trying, setTrying] = useState(false)
  const booth = useBooth(trying)
  // True if 3D doesn't work here, so there is no camera to fly into.
  const [flat, setFlat] = useState(false)

  const show = (index: number | null) => {
    shown.current = index
    setPhoto(index)
  }

  // The browser's back and forward buttons.
  useEffect(() => {
    const onPop = () => {
      // Closing a story goes back a step; the roll should stay where it is.
      if (closing.current) {
        closing.current = false
        return
      }
      const place = placeFromHash(window.location.hash)
      const story = shown.current !== null || (place?.photo ?? null) !== null
      show(place?.photo ?? null)
      setTarget((was) => (place && was && story ? was : place))
      setArrived(place !== null)
      setTrying(false)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const openCamera = useCallback(() => {
    history.pushState(null, '', hashFor(START))
    setTarget({ ...START })
    setTrying(false)
    if (flat) setArrived(true)
  }, [flat])

  const arrive = useCallback(() => setArrived(true), [])

  const goFlat = () => {
    setFlat(true)
    setTrying(false)
    setArrived(open)
  }

  const goTo = (e: MouseEvent, section: string) => {
    if (opensElsewhere(e)) return
    e.preventDefault()
    const place = { section, photo: null }
    if (window.location.hash !== hashFor(place)) history.pushState(null, '', hashFor(place))
    setTarget(place)
  }

  // Your name goes back to the camera, or on to the projects if already there.
  const landing = !open && !trying
  const clickName = (e: MouseEvent) => {
    if (opensElsewhere(e)) return
    e.preventDefault()
    if (landing) return openCamera()
    setTrying(false)
    if (!open) return
    history.pushState(null, '', window.location.pathname)
    setTarget(null)
    setArrived(false)
  }

  // Each story has its own address, so it can be shared.
  const changePhoto = (index: number | null) => {
    const was = shown.current
    if (index === was) return
    show(index)
    if (index !== null) {
      const url = hashFor({ section: sectionOf(index), photo: index })
      if (was === null) history.pushState({ story: true }, '', url)
      else history.replaceState(history.state, '', url)
    } else if (history.state?.story) {
      closing.current = true
      history.back()
    } else {
      history.replaceState(null, '', hashFor({ section: sectionOf(was!), photo: null }))
    }
  }

  return (
    <>
      <Backup onFail={goFlat} onOpen={openCamera}>
        <CameraScene
          open={open}
          trying={trying}
          drawScreen={booth.draw}
          arrived={arrived}
          portrait={site.portrait}
          onOpen={openCamera}
          onArrive={arrive}
        />
      </Backup>

      <div className="landing" data-visible={landing} inert={!landing}>
        <Intro />
        <div className="actions">
          <button type="button" onClick={openCamera}>
            {site.openLabel}
          </button>
          {!flat && (
            <button type="button" onClick={() => setTrying(true)}>
              {site.tryLabel}
            </button>
          )}
        </div>
      </div>

      <Roll visible={open && arrived} target={target ?? START} onSection={setCurrent} onPhoto={changePhoto} />

      <nav className="menu" aria-label="Main">
        <a className="home" href={landing ? hashFor(START) : './'} onClick={clickName}>
          nicole zheng
        </a>
        {open && arrived && (
          <ul className="sections">
            {sections.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  aria-current={current === s.id ? 'true' : undefined}
                  onClick={(e) => goTo(e, s.id)}
                >
                  {s.menu ?? s.title}
                </a>
              </li>
            ))}
          </ul>
        )}
        <Links />
      </nav>

      <PhotoBooth booth={booth} open={trying} onClose={() => setTrying(false)} onSeePhotos={openCamera} />
      <PhotoViewer index={photo} onChange={changePhoto} />
    </>
  )
}
