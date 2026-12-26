import { Suspense, useEffect, useRef } from 'react'
import { Canvas, useFrame, type ThreeEvent } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer } from '@react-three/drei'
import { MathUtils, Vector3, type Group } from 'three'
import { MODEL_URL, SCROLL_SCREENS, TURNS } from './config'
import { ElphCamera } from './camera/ElphCamera'
import { Strap } from './camera/Strap'
import { LUG } from './camera/body'
import { ModelFromFile } from './ModelFromFile'

/** Radians of turn per pixel dragged. */
const DRAG_SPEED = 0.008
/** Furthest the camera can be tipped forward or back: straight down at its top or bottom. */
const MAX_TILT = Math.PI / 2

/** 0 at the top of the page, 1 at the bottom. */
function scrollProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight
  return max > 0 ? MathUtils.clamp(window.scrollY / max, 0, 1) : 0
}

function SpinningModel() {
  const tiltGroup = useRef<Group>(null)
  const turnGroup = useRef<Group>(null)
  const strap = useRef<Group>(null)
  // Where dragging has turned (left/right) and tipped (up/down) the camera.
  // It stays where it is left; scrolling turns it further from there.
  const drag = useRef({ active: false, x: 0, y: 0, turn: 0, tilt: 0 })
  const lug = useRef(new Vector3())

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const d = drag.current
      if (!d.active) return
      d.turn += (e.clientX - d.x) * DRAG_SPEED
      d.tilt = MathUtils.clamp(d.tilt + (e.clientY - d.y) * DRAG_SPEED, -MAX_TILT, MAX_TILT)
      d.x = e.clientX
      d.y = e.clientY
    }
    const onUp = () => {
      drag.current.active = false
      document.body.style.cursor = ''
    }
    // On touch screens, a drag that starts on the camera turns it instead of scrolling the page.
    const holdPage = (e: TouchEvent) => {
      if (drag.current.active) e.preventDefault()
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    window.addEventListener('touchstart', holdPage, { passive: false })
    window.addEventListener('touchmove', holdPage, { passive: false })
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      window.removeEventListener('touchstart', holdPage)
      window.removeEventListener('touchmove', holdPage)
    }
  }, [])

  const startDrag = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    drag.current = { ...drag.current, active: true, x: e.nativeEvent.clientX, y: e.nativeEvent.clientY }
    document.body.style.cursor = 'grabbing'
  }

  useFrame((_, delta) => {
    if (!tiltGroup.current || !turnGroup.current) return
    const d = drag.current
    const turn = scrollProgress() * TURNS * Math.PI * 2 + d.turn
    // Ease toward the target so the motion stays smooth between scroll and drag events.
    turnGroup.current.rotation.y = MathUtils.damp(turnGroup.current.rotation.y, turn, 8, delta)
    tiltGroup.current.rotation.x = MathUtils.damp(tiltGroup.current.rotation.x, d.tilt, 8, delta)

    // Keep the strap hanging straight down from its mounting loop.
    if (strap.current) {
      lug.current.set(...LUG).applyEuler(turnGroup.current.rotation).applyEuler(tiltGroup.current.rotation)
      strap.current.position.copy(lug.current)
      strap.current.rotation.y = turnGroup.current.rotation.y
    }
  })

  return (
    <>
      <group
        ref={tiltGroup}
        onPointerDown={startDrag}
        onPointerOver={() => {
          if (!drag.current.active) document.body.style.cursor = 'grab'
        }}
        onPointerOut={() => {
          if (!drag.current.active) document.body.style.cursor = ''
        }}
      >
        <group ref={turnGroup}>{MODEL_URL ? <ModelFromFile url={MODEL_URL} /> : <ElphCamera />}</group>
      </group>
      {!MODEL_URL && (
        <group ref={strap}>
          <Strap />
        </group>
      )}
    </>
  )
}

export default function App() {
  return (
    <>
      <Canvas
        className="stage"
        camera={{ position: [0, 0.7, 5.2], fov: 35 }}
        dpr={[1, 2]}
        onCreated={({ camera }) => camera.lookAt(0, 0, 0)}
      >
        <ambientLight intensity={0.4} />
        <directionalLight position={[3, 4, 5]} intensity={1.6} />
        <Suspense fallback={null}>
          <SpinningModel />
        </Suspense>
        <ContactShadows position={[0, -1.35, 0]} opacity={0.35} scale={6} blur={2.4} far={2.5} />
        {/* Studio-style reflections, generated locally rather than loaded from a file. */}
        <Environment resolution={256}>
          <Lightformer intensity={2} position={[0, 4, 3]} scale={[8, 2, 1]} />
          <Lightformer intensity={1.2} position={[-5, 1, 0]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} />
          <Lightformer intensity={1.2} position={[5, 1, 0]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} />
          <Lightformer intensity={1.2} position={[0, 1, -5]} rotation-y={Math.PI} scale={[8, 3, 1]} />
          {/* Broad soft light in front, so the brushed-metal front reads as bright silver. */}
          <Lightformer intensity={0.45} position={[0, 0.5, 5]} scale={[10, 5, 1]} />
        </Environment>
      </Canvas>
      <div style={{ height: `${SCROLL_SCREENS * 100}vh` }} aria-hidden />
    </>
  )
}
