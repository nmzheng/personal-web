import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer } from '@react-three/drei'
import { MathUtils, Vector3, type CanvasTexture, type Group, type PerspectiveCamera } from 'three'
import { MODEL_URL } from '../config'
import { ElphCamera } from '../camera/ElphCamera'
import { Strap } from '../camera/Strap'
import { LUG, SCREEN } from '../camera/body'
import { canvasTexture } from '../camera/textures'
import { ModelFromFile } from '../ModelFromFile'
import { prefersReducedMotion } from '../motion'
import { Water } from './Water'

/** Seconds to flip the camera round and move into its screen. */
const FLIP_TIME = 2.2
/** Seconds to move from taking a photo into the screen, or back. */
const GLIDE_TIME = 1
/** Seconds for the twirl from a visitor's photo to the photo of you. */
const TWIRL_TIME = 1.4
/** How far through the twirl the camera starts moving into the screen. */
const TWIRL_ZOOM = 0.85
/** Radians of turn per pixel dragged. */
const DRAG_SPEED = 0.008
const TOUCH_SPEED = 0.011
/** Moving further than this (in pixels) is a drag, not a click. Fingers wobble more than a mouse. */
const CLICK_SLOP = 6
const TOUCH_SLOP = 12
/** Fastest the camera keeps spinning after a flick, in radians per second. */
const MAX_COAST = 9
/** Two fingers landing within this many milliseconds are a pinch. Later ones are just resting there. */
const PINCH_TIME = 400
/** Spreading two fingers this many times further apart zooms into the screen. */
const PINCH_OPEN = 1.25
/** How the camera sits before anyone touches it: turned a little, to show the lens. */
const REST_TURN = -0.35
const FOV = 35
/** Pixels kept free for the menu above and the buttons below while taking a photo. */
const ROOM_ABOVE = 72
const ROOM_BELOW = 150
/** Where your name at the top of the opening screen ends, in pixels. */
const NAME_END = 47
/** The least space kept between the strap and the headline there, in pixels. */
const GAP = 14
/** From the middle of the camera, without its strap, down to the end of the strap. */
const HANG = 1.4
/** How far the middle of the camera is above the middle of the view. */
const HIGH = 0.1
const WATER_Y = -1.35

/** Height of the view, one unit away from the lens. */
const VIEW = 2 * Math.tan(MathUtils.degToRad(FOV / 2))
/** Middle of the display once the camera has been turned to show its back. */
const SCREEN_CENTER = new Vector3(-SCREEN.position[0], SCREEN.position[1], -SCREEN.position[2])

/** What the display shows: the photo of you, or a drawn stand-in until there is one. */
function screenTexture(portrait: string | null) {
  const texture = canvasTexture(1536, 1047, (ctx, w, h) => {
    ctx.fillStyle = '#c9dbe4'
    ctx.fillRect(0, 0, w, h)
    if (portrait) return
    ctx.fillStyle = '#7fa5bc'
    ctx.beginPath()
    ctx.arc(w / 2, h * 0.4, h * 0.17, 0, Math.PI * 2)
    ctx.ellipse(w / 2, h * 1.02, h * 0.36, h * 0.38, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#143750'
    ctx.font = '500 52px Helvetica, Arial, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('[a photo of you]', w / 2, h * 0.9)
  })
  if (portrait) {
    const image = new Image()
    image.onload = () => {
      const { width: w, height: h } = texture.image
      const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight)
      const [iw, ih] = [image.naturalWidth * scale, image.naturalHeight * scale]
      // Tall photos lose more from the bottom than the top, to keep the face in.
      texture.image.getContext('2d')!.drawImage(image, (w - iw) / 2, (h - ih) * 0.3, iw, ih)
      texture.needsUpdate = true
    }
    image.src = portrait
  }
  return texture
}

type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => void

function paint(texture: CanvasTexture, draw: Draw) {
  draw(texture.image.getContext('2d')!, texture.image.width, texture.image.height)
  texture.needsUpdate = true
}

type Props = {
  open: boolean
  /** Turned round to take a photo, with `drawScreen` painting its display every frame. */
  trying: boolean
  drawScreen: Draw
  arrived: boolean
  portrait: string | null
  onOpen: () => void
  onArrive: () => void
}

function Rig({ open, trying, drawScreen, arrived, portrait, onOpen, onArrive }: Props) {
  const tiltGroup = useRef<Group>(null)
  const turnGroup = useRef<Group>(null)
  const floating = useRef<Group>(null)
  // Where the strap's mounting loop is in the world, updated every frame.
  // Starts at LUG so the strap doesn't jump on the first frame.
  const lug = useRef(new Vector3(...LUG))
  const eye = useRef({ home: new Vector3(), close: new Vector3(), end: new Vector3(), look: new Vector3() })
  // Where dragging has turned (left/right) and tipped (up/down) the camera.
  const drag = useRef({
    turn: REST_TURN,
    tilt: 0,
    active: false,
    touch: false,
    // Whether the press that is starting is on the camera itself, and whether letting go would open it.
    hit: false,
    tap: false,
    // Where and when it started, and when it last moved.
    x: 0,
    y: 0,
    began: 0,
    last: 0,
    // Upside down, left and right are swapped.
    side: 1,
    // How fast it is turning and tipping, to keep going after a flick.
    turning: 0,
    tipping: 0,
  })
  // The fingers on the scene, and how far apart they were when a pinch began.
  const fingers = useRef(new Map<number, { x: number; y: number }>())
  const pinch = useRef(0)
  // 0 is facing you, 1 is inside the screen.
  const progress = useRef(arrived ? 1 : 0)
  const screen = useMemo(() => screenTexture(portrait), [portrait])
  useEffect(() => () => screen.dispose(), [screen])
  const viewfinder = useMemo(() => canvasTexture(1024, 698, () => {}), [])
  useEffect(() => () => viewfinder.dispose(), [viewfinder])
  const busy = open || trying
  // Where the headline on the opening screen starts, in pixels from the top.
  const headline = useRef(0)
  const { width, height } = useThree((state) => state.size)
  useLayoutEffect(() => {
    const measure = () => {
      const title = document.querySelector('.landing h1')
      if (!title) return
      // The letters start a little below the top of their line.
      headline.current = title.getBoundingClientRect().top + parseFloat(getComputedStyle(title).fontSize) * 0.17
    }
    measure()
    // The words can still change size once the real font has loaded.
    document.fonts.ready.then(() => requestAnimationFrame(measure))
  }, [width, height])
  // Which of the two places the camera is moving to, or coming back from.
  const toPhoto = useRef(trying)
  // How far between them it is: 0 at the roll, 1 at taking a photo.
  const glide = useRef(trying ? 1 : 0)
  // Going on to the roll after taking a photo, the camera twirls once: from 0
  // to 1. The visitor's photo stays on the display until the lens faces us and
  // hides it, so it comes back round showing the photo of you.
  const twirl = useRef(1)
  const [wasTrying, setWasTrying] = useState(trying)
  const [keepPhoto, setKeepPhoto] = useState(false)
  if (wasTrying !== trying) {
    setWasTrying(trying)
    setKeepPhoto(!trying && open)
  }

  useEffect(() => {
    const spread = () => {
      const [a, b] = fingers.current.values()
      return Math.hypot(a.x - b.x, a.y - b.y)
    }
    const onDown = (e: PointerEvent) => {
      const d = drag.current
      const { hit } = d
      const touch = e.pointerType === 'touch'
      d.hit = false
      if (e.isPrimary) {
        fingers.current.clear()
        pinch.current = 0
      }
      // A finger can start anywhere on the scene: from the side, the camera is too thin to aim for.
      if (busy || !(e.target instanceof HTMLCanvasElement) || !(hit || touch)) return
      fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (fingers.current.size === 1) {
        const side = Math.cos(d.tilt) < 0 ? -1 : 1
        const now = e.timeStamp
        Object.assign(d, { active: true, touch, tap: hit, x: e.clientX, y: e.clientY, began: now, last: now, side })
        Object.assign(d, { turning: 0, tipping: 0 })
      } else {
        d.tap = false
        const together = fingers.current.size === 2 && e.timeStamp - d.began < PINCH_TIME
        pinch.current = together ? Math.max(spread(), 40) : 0
      }
    }
    const onMove = (e: PointerEvent) => {
      const d = drag.current
      if (e.pointerType === 'mouse') d.touch = false
      const finger = fingers.current.get(e.pointerId)
      if (!finger || !d.active) return
      const dx = (e.clientX - finger.x) / fingers.current.size
      const dy = (e.clientY - finger.y) / fingers.current.size
      finger.x = e.clientX
      finger.y = e.clientY
      if (pinch.current) {
        if (spread() < pinch.current * PINCH_OPEN) return
        pinch.current = 0
        fingers.current.clear()
        d.active = false
        onOpen()
        return
      }
      if (d.tap && Math.hypot(e.clientX - d.x, e.clientY - d.y) <= (d.touch ? TOUCH_SLOP : CLICK_SLOP)) return
      d.tap = false
      const turn = dx * d.side * (d.touch ? TOUCH_SPEED : DRAG_SPEED)
      const tip = dy * (d.touch ? TOUCH_SPEED : DRAG_SPEED)
      d.turn += turn
      d.tilt += tip
      const seconds = Math.max(e.timeStamp - d.last, 8) / 1000
      d.last = e.timeStamp
      if (!d.touch) return
      d.turning = MathUtils.clamp(MathUtils.lerp(d.turning, turn / seconds, 0.4), -MAX_COAST, MAX_COAST)
      d.tipping = MathUtils.clamp(MathUtils.lerp(d.tipping, tip / seconds, 0.4), -MAX_COAST, MAX_COAST)
    }
    const onUp = (e: PointerEvent) => {
      const d = drag.current
      if (!fingers.current.delete(e.pointerId)) return
      pinch.current = 0
      // Any finger still down carries on turning it.
      if (fingers.current.size || !d.active) return
      d.active = false
      document.body.style.cursor = ''
      // Holding still before letting go leaves it there.
      if (e.type !== 'pointerup' || e.timeStamp - d.last > 80) d.turning = d.tipping = 0
      if (e.type === 'pointerup' && d.tap) onOpen()
    }
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      document.body.style.cursor = ''
    }
  }, [onOpen, busy])

  const startDrag = (e: ThreeEvent<PointerEvent>) => {
    if (busy) return
    e.stopPropagation()
    drag.current.hit = true
    document.body.style.cursor = 'grabbing'
  }

  useFrame((state, rawDelta) => {
    if (!tiltGroup.current || !turnGroup.current || !floating.current) return
    // The scene pauses while the roll is showing, so the first frame back can be long.
    const delta = Math.min(rawDelta, 0.05)
    const still = prefersReducedMotion()
    const d = drag.current

    const step = still ? 1 : delta / FLIP_TIME
    const before = progress.current
    progress.current = arrived ? 1 : MathUtils.clamp(before + (busy ? step : -step), 0, 1)
    const p = progress.current
    if (busy) toPhoto.current = trying
    if (trying) twirl.current = 0
    else if (!open || arrived || still) twirl.current = 1
    else twirl.current = Math.min(twirl.current + delta / TWIRL_TIME, 1)
    const t = twirl.current
    if (keepPhoto && t >= 0.5) setKeepPhoto(false)
    const spot = toPhoto.current || t < TWIRL_ZOOM ? 1 : 0
    // Only needs to glide when it is already turned round.
    const glideStep = p === 0 || arrived || still ? 1 : delta / GLIDE_TIME
    glide.current += MathUtils.clamp(spot - glide.current, -glideStep, glideStep)
    if (open && !arrived && p === 1 && glide.current === 0) onArrive()
    if (trying) paint(viewfinder, drawScreen)

    // Keep spinning for a moment after a flick.
    if (busy || still) d.turning = d.tipping = 0
    if (!d.active) {
      d.turn += d.turning * delta
      d.tilt += d.tipping * delta
      d.turning = MathUtils.damp(d.turning, 0, 3.5, delta)
      d.tipping = MathUtils.damp(d.tipping, 0, 5, delta)
    }

    const flip = MathUtils.smootherstep(p, 0, 0.7)
    const zoom = MathUtils.smootherstep(p, 0.35, 1)

    // Turn to the back from wherever it was left, going the short way round.
    const backTurn = Math.PI + Math.round((d.turn - Math.PI) / (2 * Math.PI)) * 2 * Math.PI
    const upright = Math.round(d.tilt / (2 * Math.PI)) * 2 * Math.PI
    // It leans towards the mouse, but a finger that has let go isn't anywhere.
    const follow = still || d.active || d.touch ? 0 : 1
    const turn = MathUtils.lerp(d.turn + state.pointer.x * 0.35 * follow, backTurn, flip)
    const tilt = MathUtils.lerp(d.tilt - state.pointer.y * 0.2 * follow, upright, flip)
    // Ease while it is being played with; follow the flip exactly once it starts.
    const ease = (from: number, to: number) => (p > 0.3 || still ? to : MathUtils.damp(from, to, (d.touch ? 24 : 6) + p * 80, delta))
    // The twirl: once round, with a hop, tipping one way going up and the other coming down.
    const spin = t < 1 ? MathUtils.smootherstep(t, 0, 1) * 2 * Math.PI : 0
    const hop = Math.sin(t * Math.PI) ** 2
    turnGroup.current.rotation.y = ease(turnGroup.current.rotation.y, turn + spin)
    tiltGroup.current.rotation.x = ease(tiltGroup.current.rotation.x, tilt + Math.sin(t * 2 * Math.PI) * hop * 0.6)
    floating.current.position.y =
      (still ? 0 : Math.sin(state.clock.elapsedTime * 0.9) * 0.035 * (1 - flip)) + hop * 0.16

    // The strap simulates itself in world space; it just needs to know
    // where its mounting loop has been turned and floated to.
    lug.current.set(...LUG).applyEuler(turnGroup.current.rotation).applyEuler(tiltGroup.current.rotation)
    lug.current.y += floating.current.position.y

    // Start far enough back to fit the whole camera. For the roll, end with the display covering the window.
    const { home, close, end, look } = eye.current
    const aspect = state.size.width / state.size.height
    home.set(0, 0.7, Math.max(5.2, 3.1 / (VIEW * aspect)))
    // On upright screens, center the camera between your name and the headline. The strap hangs below.
    let drop = 0
    if (aspect < 1) {
      const { height } = state.size
      const free = headline.current - NAME_END
      home.z = Math.max(2.85 / (VIEW * aspect), (HANG * height) / (Math.max(free / 2 - GAP, height * 0.17) * VIEW))
      const middle = (NAME_END + free / 2) / height
      drop = (0.5 - middle) * VIEW * home.z - HIGH
      home.y -= drop
    }
    const photo = MathUtils.smootherstep(glide.current, 0, 1)
    end.copy(SCREEN_CENTER)
    let distance = Math.min(SCREEN.size[1] / VIEW, SCREEN.size[0] / (VIEW * aspect)) * 0.96
    if (photo > 0) {
      // Show the whole back of the camera, or only its display on narrow screens.
      const wide = aspect > 1
      const { height } = state.size
      const free = Math.max(height - ROOM_ABOVE - ROOM_BELOW, height * 0.4)
      const back = Math.max((1.62 * height) / (free * VIEW), (wide ? 2.8 : 1.98) / (VIEW * aspect))
      if (wide) end.x *= 1 - photo
      end.y -= ((ROOM_BELOW - ROOM_ABOVE) / 2 / height) * VIEW * back * photo
      distance = MathUtils.lerp(distance, back, photo)
    }
    close.copy(end)
    close.z += distance
    const cam = state.camera as PerspectiveCamera
    cam.position.lerpVectors(home, close, zoom)
    cam.lookAt(look.set(0, -0.12 - drop, 0).lerp(end, zoom))
  })

  return (
    <>
      <group ref={floating}>
        <group
          ref={tiltGroup}
          onPointerDown={startDrag}
          onPointerOver={() => {
            if (!drag.current.active && !busy) document.body.style.cursor = 'pointer'
          }}
          onPointerOut={() => {
            if (!drag.current.active) document.body.style.cursor = ''
          }}
        >
          <group ref={turnGroup}>
            {MODEL_URL ? <ModelFromFile url={MODEL_URL} /> : <ElphCamera screen={trying || (keepPhoto && open) ? viewfinder : screen} />}
          </group>
        </group>
      </group>
      {!MODEL_URL && <Strap anchor={lug} body={turnGroup} />}
      <Water y={WATER_Y - 0.01} rippled={busy} />
    </>
  )
}

export function CameraScene(props: Props) {
  return (
    <Canvas
      className="stage"
      camera={{ position: [0, 0.7, 5.2], fov: FOV, near: 0.05 }}
      dpr={[1, 2]}
      frameloop={props.arrived ? 'never' : 'always'}
      aria-hidden
    >
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 4, 5]} intensity={1.6} />
      <Suspense fallback={null}>
        <Rig {...props} />
      </Suspense>
      <ContactShadows position={[0, WATER_Y, 0]} opacity={0.3} scale={6} blur={2.6} far={2.5} color="#143750" />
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
  )
}
