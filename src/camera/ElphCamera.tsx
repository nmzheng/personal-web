import { useMemo, type ComponentProps, type ReactNode } from 'react'
import { RoundedBox } from '@react-three/drei'
import {
  BackSide,
  CircleGeometry,
  PlaneGeometry,
  Shape,
  ShapeGeometry,
  type BufferGeometry,
  type MeshStandardMaterialParameters,
  type Texture,
} from 'three'
import {
  BACK,
  BAR_Z,
  BOTTOM_PHOTO,
  BOTTOM_SCALE,
  bottomPoint,
  bottomY,
  SCREEN,
  SCREEN_FRAME,
  bodyGeometry,
  controlPanelShape,
  controlRecessShape,
  LENS_LEVEL,
  LENS_X,
  LUG,
  onBottom,
  onFront,
  onTop,
  SEAM_Z,
  sidePanelGeometry,
  STEP,
  TOP,
  TOP_END,
  TOP_PIVOT_Z,
  TOP_TILT,
  topZ,
} from './body'
import { bottomTexture, screwTexture } from './bottomTexture'
import {
  buttonTexture,
  dialTexture,
  flashTexture,
  flashTopTexture,
  icons,
  ixyTexture,
  labelTexture,
  lensFaceTexture,
  movieIconTexture,
  sideExtras,
  sidePanelTexture,
  topPrintTexture,
} from './textures'

/**
 * A Canon ELPH 360 HS (sold as the IXY 650 in Japan) built from simple shapes,
 * measured from the photos in /references. The body's shape is in body.ts.
 */

const HALF_TURN = Math.PI
const QUARTER = Math.PI / 2
/** Cylinders in three.js stand along y; this turns them to face the front. */
const FACE_FRONT: [number, number, number] = [QUARTER, 0, 0]

const mat = {
  body: { color: '#c4bcb7', metalness: 0.7, roughness: 0.34 },
  panel: { color: '#d0cac5', metalness: 0.75, roughness: 0.3 },
  chrome: { color: '#e4e1de', metalness: 1, roughness: 0.16 },
  brushed: { color: '#bcb8b5', metalness: 0.95, roughness: 0.28 },
  black: { color: '#151515', metalness: 0.3, roughness: 0.42 },
  gloss: { color: '#0c0c0c', metalness: 0.2, roughness: 0.18 },
  /** Back buttons: the same silver as the body, a little smoother. */
  button: { color: '#c9c2bd', metalness: 0.72, roughness: 0.3 },
  /** The shallow dish each back button sits in. */
  recess: { color: '#d6d0cb', metalness: 0.6, roughness: 0.24 },
  /** The silver around the controls and between the shells. */
  bar: { color: '#958f8a', metalness: 0.9, roughness: 0.2 },
  print: { metalness: 0.2, roughness: 0.5 },
}

type MeshProps = ComponentProps<'mesh'>

/** A flat textured plane laid on a surface. */
function Sticker({ map, size, ...props }: MeshProps & { map: Texture; size: [number, number] }) {
  return (
    <mesh {...props}>
      <planeGeometry args={size} />
      <meshStandardMaterial
        map={map}
        transparent
        alphaTest={0.05}
        polygonOffset
        polygonOffsetFactor={-2}
        {...mat.print}
      />
    </mesh>
  )
}

/** Text printed up the front at x, `length` units long and `stretch` times wider than the font, following its curve. */
function FrontLabel({ text, font, color, length, stretch, x }: { text: string; font: string; color: string; length: number; stretch: number; x: number }) {
  const { map, geometry } = useMemo(() => {
    const { map, aspect } = labelTexture(text, font, color)
    const flat = sheet(length, length / aspect / stretch).rotateZ(QUARTER).translate(x, 0, 0)
    return { map, geometry: onFront(flat, 0.001) }
  }, [text, font, color, length, stretch, x])
  return <Decal geometry={geometry} map={map} {...mat.print} />
}

/** The two thin steps the lens comes out of, outside in: [radius, front]. Measured from references/top.png. */
const LENS_STEPS = [
  [0.622, LENS_LEVEL + 0.014],
  [0.593, LENS_LEVEL + 0.03],
]
const LENS_RING = LENS_STEPS[1][1]

function Lens() {
  const face = useMemo(() => lensFaceTexture(), [])
  const base = LENS_RING
  // Three barrel stages, measured from the top-down photo: [radius, length].
  const stages: [number, number, 'black' | 'brushed'][] = [
    [0.475, 0.25, 'black'],
    [0.42, 0.11, 'black'],
    [0.39, 0.17, 'brushed'],
  ]
  let z = base
  const parts = stages.map(([r, len, kind], i) => {
    const center = z + len / 2
    z += len
    return (
      <group key={i}>
        <mesh rotation={FACE_FRONT} position={[0, 0, center]}>
          {/* The last stage is open at the front so the glass shows through the window. */}
          <cylinderGeometry args={[r, r, len, 72, 1, i === stages.length - 1]} />
          <meshStandardMaterial {...mat[kind]} />
        </mesh>
        {/* Silver band at the front of each black stage. Open-ended so it doesn't
            overlap the stage's own end cap. */}
        {kind === 'black' && (
          <mesh rotation={FACE_FRONT} position={[0, 0, z - 0.015]}>
            <cylinderGeometry args={[r + 0.006, r + 0.006, 0.03, 72, 1, true]} />
            <meshStandardMaterial {...mat.chrome} />
          </mesh>
        )}
      </group>
    )
  })
  const tip = z

  return (
    <group position={[LENS_X, 0, 0]}>
      {/* They run back into the body, so no gap shows around them. */}
      {LENS_STEPS.map(([r, front]) => (
        <mesh key={r} rotation={FACE_FRONT} position={[0, 0, front - 0.05]}>
          <cylinderGeometry args={[r, r, 0.1, 96]} />
          <meshStandardMaterial {...mat.panel} />
        </mesh>
      ))}
      <mesh position={[0, 0, LENS_RING + 0.0005]}>
        <ringGeometry args={[0.5, 0.56, 72]} />
        <meshStandardMaterial color="#77716d" metalness={0.8} roughness={0.35} />
      </mesh>

      {parts}

      {/* Inside the window: dark housing and the glass. */}
      <mesh rotation={FACE_FRONT} position={[0, 0, tip - 0.05]}>
        <cylinderGeometry args={[0.385, 0.385, 0.1, 72, 1, true]} />
        <meshStandardMaterial color="#050505" roughness={0.6} side={BackSide} />
      </mesh>
      <mesh position={[0, 0, tip - 0.1]}>
        <circleGeometry args={[0.387, 72]} />
        <meshStandardMaterial color="#050505" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, tip - 0.12]} scale={[1, 1, 0.45]}>
        <sphereGeometry args={[0.17, 48, 24]} />
        <meshPhysicalMaterial
          color="#0e1a12"
          metalness={0.1}
          roughness={0.04}
          clearcoat={1}
          clearcoatRoughness={0.02}
          iridescence={0.8}
          iridescenceIOR={1.6}
        />
      </mesh>
      <mesh position={[0, 0, tip - 0.055]}>
        <ringGeometry args={[0.15, 0.2, 48]} />
        <meshStandardMaterial color="#1c1c1c" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* Engraved front face with the window cut out. */}
      <mesh position={[0, 0, tip + 0.001]}>
        <circleGeometry args={[0.39, 96]} />
        <meshStandardMaterial map={face} alphaTest={0.5} {...mat.brushed} />
      </mesh>
    </group>
  )
}

function Front() {
  const flash = useMemo(() => flashTexture(), [])
  // Autofocus-assist lamp and microphone hole.
  const [lamp, microphone] = useMemo(
    () => [onFront(new CircleGeometry(0.032, 40).translate(-0.234, 0.536, 0), 0.002), onFront(new CircleGeometry(0.012, 24).translate(-0.389, 0.548, 0), 0.002)],
    [],
  )
  // Laid onto the surface, because its top runs onto the rounded top edge.
  const flashWindow = useMemo(() => onFront(sheet(0.465, 0.11).translate(0.904, 0.6, 0), 0.002), [])
  return (
    <>
      <Decal geometry={flashWindow} map={flash} {...mat.print} />
      <Decal geometry={lamp} color="#141414" roughness={0.12} />
      <Decal geometry={microphone} color="#111" />
      <FrontLabel text="Canon" font="bold {size} Georgia, 'Times New Roman', serif" color="#f5f3f0" length={0.662} stretch={1.1} x={-0.814} />
      <FrontLabel text="IXY" font="600 {size} Helvetica, Arial, sans-serif" color="#3c3a39" length={0.363} stretch={1.54} x={-0.525} />
      <Lens />
    </>
  )
}

/** A flat part laid onto the body, already bent to follow its surface (see body.ts). */
function Decal({ geometry, ...material }: { geometry: BufferGeometry } & MeshStandardMaterialParameters) {
  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial
        transparent={!!material.map}
        alphaTest={material.map ? 0.05 : 0}
        polygonOffset
        polygonOffsetFactor={-1}
        {...material}
      />
    </mesh>
  )
}

/** A flat `w` by `d` rectangle, already in pieces small enough to bend, which is much quicker than splitting it later. */
function sheet(w: number, d: number) {
  const pieces = (length: number) => Math.ceil(length / 0.0105)
  return new PlaneGeometry(w, d, pieces(w), pieces(d))
}

/** A flat shape lying on the top, `lift` above it. Shape y is world -z. */
function topShape(shape: Shape, lift: number) {
  return onTop(new ShapeGeometry(shape, 32).rotateX(-QUARTER), lift)
}

/** A `w` by `d` patch on the top centred on (x, z), with the texture's top towards the back. */
function topPatch(x: number, z: number, w: number, d: number, lift: number) {
  return onTop(sheet(w, d).rotateX(-QUARTER).translate(x, 0, z), lift)
}

/** Like topPatch, but printed to read from behind the camera. */
function topPrint(x: number, z: number, w: number, d: number, lift: number) {
  return onTop(sheet(w, d).rotateX(-QUARTER).rotateY(HALF_TURN).translate(x, 0, z), lift)
}

/** A rounded rectangle centred on the origin, `w` across and `d` deep. */
function roundedRect(w: number, d: number, r: number) {
  const x = w / 2
  const y = d / 2
  const s = new Shape()
  s.moveTo(-x + r, -y)
  s.lineTo(x - r, -y)
  s.quadraticCurveTo(x, -y, x, -y + r)
  s.lineTo(x, y - r)
  s.quadraticCurveTo(x, y, x - r, y)
  s.lineTo(-x + r, y)
  s.quadraticCurveTo(-x, y, -x, y - r)
  s.lineTo(-x, -y + r)
  s.quadraticCurveTo(-x, -y, -x + r, -y)
  return s
}

/** A flat rounded rectangle lying on a surface (in a group whose y is up). */
function FlatRound({ w, d, r, y = 0, ...material }: { w: number; d: number; r: number; y?: number } & MeshStandardMaterialParameters) {
  const shape = useMemo(() => roundedRect(w, d, r), [w, d, r])
  return (
    <mesh rotation={[-QUARTER, 0, 0]} position={[0, y, 0]}>
      <shapeGeometry args={[shape, 12]} />
      <meshStandardMaterial {...material} polygonOffset polygonOffsetFactor={-1} />
    </mesh>
  )
}

/** A rounded, slightly domed button standing up from a surface (in a group whose y is up). */
function RoundButton({
  w,
  d,
  r,
  height,
  bevel = Math.min(r * 0.6, height * 0.45),
  ...material
}: { w: number; d: number; r: number; height: number; bevel?: number } & MeshStandardMaterialParameters) {
  const shape = useMemo(() => roundedRect(w - 2 * bevel, d - 2 * bevel, Math.max(r - bevel, 0.002)), [w, d, r, bevel])
  return (
    <mesh rotation={[-QUARTER, 0, 0]} position={[0, bevel, 0]}>
      <extrudeGeometry
        args={[shape, { depth: height - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 12 }]}
      />
      <meshStandardMaterial {...material} />
    </mesh>
  )
}

/** Where the silver bar between the shells starts, at the end of the control recess. */
const BAR_START = 0.499

function Top() {
  const textures = useMemo(() => ({ print: topPrintTexture(), flash: flashTopTexture(), ixy: ixyTexture() }), [])
  const onOff = useMemo(() => labelTexture('ON/OFF', '500 {size} Helvetica, Arial, sans-serif', '#cfcbc7'), [])
  // Flat parts, bent to follow the top's rounded front and back edges.
  const flat = useMemo(
    () => ({
      seam: topPatch(0, SEAM_Z, 2 * TOP_END, 0.006, 0.0004),
      bar: topPatch((BAR_START + TOP_END) / 2, (SEAM_Z + BAR_Z) / 2, TOP_END - BAR_START, BAR_Z - SEAM_Z, 0.0012),
      barEdge: topPatch((BAR_START + TOP_END) / 2, BAR_Z, TOP_END - BAR_START, 0.005, 0.0018),
      recess: topShape(controlRecessShape(), 0.001),
      outline: topShape(controlPanelShape(0.008), 0.002),
      panel: topShape(controlPanelShape(), 0.003),
      flash: topPatch(0.905, 0.165, 0.46, 0.04, 0.0015),
      print: topPrint(0, topZ(-0.176), 2.4, 0.08, 0.0006),
      ixy: topPrint(0.989, BAR_Z + 0.058, 0.3535, 0.077, 0.0008),
      onOff: topPrint(-0.005, topZ(-0.005), 0.215, 0.215 / onOff.aspect, 0.0036),
    }),
    [onOff.aspect],
  )
  // Measured from references/top.png (positions in world x and z).
  const shutter = { x: -0.56, z: topZ(-0.01) }
  const power = { x: -0.217, z: topZ(-0.005) }
  const mode = { x: -0.933, z: topZ(-0.005) }
  const panelTop = TOP + 0.003

  return (
    <group>
      {/* Seam between the front and back shells, across the whole top. */}
      <Decal geometry={flat.seam} color="#3d3936" roughness={0.6} />

      {/* The control recess: sloping silver wall that narrows into the bar between the shells, a black rim, then the gloss black panel. */}
      <Decal geometry={flat.recess} {...mat.bar} />
      <Decal geometry={flat.bar} {...mat.bar} />
      <Decal geometry={flat.barEdge} color="#3d3936" roughness={0.6} polygonOffsetFactor={-2} />
      <Decal geometry={flat.outline} color="#050505" roughness={0.5} />
      <Decal geometry={flat.panel} {...mat.gloss} />

      {/* Flash window wrapping over the front edge on the lens side. */}
      <Decal geometry={flat.flash} map={textures.flash} {...mat.print} />

      {/* Printed markings along the back edge, the model name, and ON/OFF on the black panel. */}
      <Decal geometry={flat.print} map={textures.print} {...mat.print} />
      <Decal geometry={flat.ixy} map={textures.ixy} {...mat.print} />
      <Decal geometry={flat.onOff} map={onOff.map} {...mat.print} polygonOffsetFactor={-3} />

      {/* The buttons. The top slopes down from the screen side towards the
          lens side, so they're placed as if it were flat at y = TOP, then the
          group is tipped forward about the top's back edge. */}
      <group position={[0, TOP, TOP_PIVOT_Z]} rotation={[TOP_TILT, 0, 0]}>
        <group position={[0, -TOP, -TOP_PIVOT_Z]}>
          {/* Shutter: chrome zoom ring in a dark recess, zoom lever tab at the front, notch at the back. */}
          <group position={[shutter.x, panelTop, shutter.z]}>
            {/* Runs down into the body, so no gap shows where the top curves away at the front. */}
            <mesh position={[0, -0.0295, 0]}>
              <cylinderGeometry args={[0.152, 0.152, 0.06, 48]} />
              <meshStandardMaterial color="#060606" roughness={0.5} />
            </mesh>
            <mesh rotation={[QUARTER, 0, 0]} position={[0, 0.012, 0]}>
              <torusGeometry args={[0.128, 0.013, 16, 64]} />
              <meshStandardMaterial {...mat.chrome} />
            </mesh>
            <mesh position={[0, 0.011, 0]}>
              <cylinderGeometry args={[0.112, 0.114, 0.02, 48]} />
              <meshStandardMaterial {...mat.gloss} />
            </mesh>
            <mesh position={[0, 0.021, 0]} scale={[1, 0.22, 1]}>
              <sphereGeometry args={[0.112, 48, 16, 0, Math.PI * 2, 0, QUARTER]} />
              <meshStandardMaterial {...mat.gloss} />
            </mesh>
            <RoundedBox args={[0.065, 0.018, 0.04]} radius={0.006} position={[0, 0.013, 0.155]}>
              <meshStandardMaterial {...mat.chrome} />
            </RoundedBox>
            <mesh position={[0, 0.013, -0.142]}>
              <boxGeometry args={[0.012, 0.012, 0.012]} />
              <meshStandardMaterial {...mat.chrome} />
            </mesh>
          </group>

          {/* Power button: domed rounded square in its own darker recess. */}
          <group position={[power.x, panelTop, power.z]}>
            <FlatRound w={0.165} d={0.135} r={0.05} y={0.0006} color="#020202" roughness={0.35} />
            <RoundButton w={0.12} d={0.098} r={0.035} height={0.022} color="#161616" metalness={0.2} roughness={0.2} />
          </group>

          {/* Mode switch: slider at the lens-side end of its slot. */}
          <group position={[mode.x, panelTop + 0.003, mode.z]}>
            <FlatRound w={0.178} d={0.09} r={0.035} y={0.0006} color="#3a3836" metalness={0.5} roughness={0.35} />
            <FlatRound w={0.162} d={0.074} r={0.03} y={0.0012} color="#070707" roughness={0.4} />
            <group position={[0.038, 0, 0]}>
              <RoundButton w={0.056} d={0.066} r={0.022} height={0.02} color="#1e1e1e" roughness={0.3} />
              <group position={[0, 0.016, 0]}>
                <RoundButton w={0.02} d={0.036} r={0.009} height={0.008} color="#4a4a4a" roughness={0.35} />
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  )
}

/** Turns a group so its y axis points straight out of the back, for FlatRound and RoundButton. */
const OUT_OF_BACK: [number, number, number] = [-QUARTER, 0, 0]

/**
 * A rounded-square button on the back, `w` across and `h` tall: it sits in a
 * shallow dished recess with a thin dark gap around it, as on the real camera.
 * Its icon is drawn on `map`, a square texture as wide as the button. `base`
 * raises it off the back, for FUNC./SET sitting on the dial.
 */
function BackButton({
  map,
  x,
  y,
  w,
  h,
  r,
  height = 0.012,
  recess = 0.022,
  base = 0,
}: {
  map?: Texture
  x: number
  y: number
  w: number
  h: number
  r: number
  height?: number
  recess?: number
  base?: number
}) {
  return (
    <group>
      <group position={[x, y, BACK - base]} rotation={OUT_OF_BACK}>
        {/* The dished recess catches more light than the flat back around it. */}
        {recess > 0 && <FlatRound w={w + 2 * recess} d={h + 2 * recess} r={r + recess} y={0.0006} {...mat.recess} />}
        <FlatRound w={w + 0.008} d={h + 0.008} r={r + 0.004} y={0.0012} color="#33302e" roughness={0.5} />
        <RoundButton w={w} d={h} r={r} height={height} {...mat.button} />
      </group>
      {map && <Sticker map={map} size={[w, w]} rotation={[0, HALF_TURN, 0]} position={[x, y, BACK - base - height - 0.0008]} />}
    </group>
  )
}

function Back({ screen }: { screen?: Texture }) {
  const faces = useMemo(
    () => ({
      play: buttonTexture(icons.play),
      record: buttonTexture(icons.record),
      wifi: buttonTexture(icons.wifi),
      menu: buttonTexture(icons.menu),
      func: buttonTexture(icons.func),
      dial: dialTexture(),
      movie: movieIconTexture(),
    }),
    [],
  )
  // Measured from references/front.png, which shows the back.
  const button = { w: 0.16, h: 0.143, r: 0.05 }
  const near = -0.87
  const far = -1.104
  const dial = { x: -1.0, y: 0, w: 0.422, h: 0.396, r: 0.19 }
  return (
    <group>
      {/* The screen's rectangle, standing up from the back. */}
      <group position={[SCREEN_FRAME.x, SCREEN_FRAME.y, BACK + SCREEN_FRAME.depth]} rotation={OUT_OF_BACK}>
        <RoundButton w={SCREEN_FRAME.w} d={SCREEN_FRAME.h} r={0.02} bevel={0.008} height={SCREEN_FRAME.height + SCREEN_FRAME.depth} {...mat.panel} />
      </group>
      <mesh position={SCREEN.position} rotation={[0, HALF_TURN, 0]}>
        <planeGeometry args={SCREEN.size} />
        {screen ? (
          // Lit from within, so its colours match the page exactly.
          <meshBasicMaterial map={screen} toneMapped={false} />
        ) : (
          <meshStandardMaterial color="#06080c" roughness={0.12} envMapIntensity={0.25} />
        )}
      </mesh>

      {/* Everything beside the screen sits lower, past the step in the body. */}
      <group position={[0, 0, STEP]}>
        <BackButton map={faces.play} x={near} y={0.373} {...button} />
        <BackButton map={faces.record} x={far} y={0.373} {...button} />
        <BackButton map={faces.wifi} x={near} y={-0.372} {...button} />
        <BackButton map={faces.menu} x={far} y={-0.372} {...button} />

        {/* Four-way control dial, a rounded square nearly as tall as it is wide,
            with FUNC./SET in the middle. */}
        <BackButton map={faces.dial} {...dial} height={0.009} recess={0.014} />
        <BackButton map={faces.func} x={dial.x} y={dial.y} {...button} base={0.009} height={0.006} recess={0} />

        {/* Movie icon printed above the record button. */}
        <Sticker map={faces.movie} size={[0.06, 0.06]} rotation={[0, HALF_TURN, 0]} position={[far, 0.525, BACK - 0.001]} />

        {/* Status lamp: a small dark rounded square. */}
        <group position={[-0.814, -0.516, BACK]} rotation={OUT_OF_BACK}>
          <FlatRound w={0.026} d={0.03} r={0.008} y={0.001} {...mat.gloss} />
        </group>
      </group>
    </group>
  )
}

function Sides() {
  // The grey panels fill nearly the whole of each side, inside a thin silver
  // border, and follow its shape: rounder at the front, and deeper on the
  // lens side because of the taper.
  const panels = useMemo(() => {
    const make = (side: -1 | 1, extras: (typeof sideExtras)['ports']) => {
      const { geometry, aspect } = sidePanelGeometry(side)
      return { geometry, map: sidePanelTexture(extras, aspect) }
    }
    return [make(-1, sideExtras.ports), make(1, sideExtras.speaker)]
  }, [])
  return (
    <group>
      {panels.map(({ geometry, map }, i) => (
        <mesh key={i} geometry={geometry}>
          <meshStandardMaterial map={map} bumpMap={map} bumpScale={0.6} metalness={0.1} roughness={0.85} />
        </mesh>
      ))}
      {/* Strap mounting loop; the strap itself hangs from here (see Strap.tsx). */}
      <mesh position={LUG}>
        <torusGeometry args={[0.03, 0.009, 12, 32]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.5} />
      </mesh>
    </group>
  )
}

/** Bumps the camera stands on: where they are in references/bottom.png, and their radius there. */
const FEET = [
  [152, 128, 23],
  [117, 450, 27],
  [970, 483, 46],
  [2438, 190, 22],
  [2425, 385, 24],
]
const SCREWS = [
  [833, 202],
  [1135, 393],
]
/** Plain round plugs beside the screws. */
const PLUGS = [
  [1132, 195],
  [830, 397],
]

/** Puts parts on the bottom at a point in references/bottom.png, with their y axis pointing out of it. */
function OnBottom({ at: [px, py], children }: { at: number[]; children: ReactNode }) {
  const { x, z } = bottomPoint(px, py)
  return (
    <group position={[x, bottomY(x, z), z]} rotation={[HALF_TURN, 0, 0]}>
      {children}
    </group>
  )
}

function Bottom() {
  const textures = useMemo(() => ({ markings: bottomTexture(), screw: screwTexture() }), [])
  const markings = useMemo(() => {
    const a = bottomPoint(BOTTOM_PHOTO.left, BOTTOM_PHOTO.top)
    const b = bottomPoint(BOTTOM_PHOTO.right, BOTTOM_PHOTO.bottom)
    // Facing down, with the texture's top towards the back.
    const plane = sheet(a.x - b.x, b.z - a.z).rotateX(QUARTER).rotateY(HALF_TURN)
    return onBottom(plane.translate((a.x + b.x) / 2, 0, (a.z + b.z) / 2), 0.001)
  }, [])

  return (
    <group>
      {/* Seams, info label, hinge and the markings on the card and battery door. */}
      <Decal geometry={markings} map={textures.markings} metalness={0.35} roughness={0.45} />

      {/* Tripod socket: a chrome collar around a threaded hole. */}
      <OnBottom at={[985, 298]}>
        <mesh position={[0, 0.002, 0]} rotation={[-QUARTER, 0, 0]}>
          <circleGeometry args={[0.107, 64]} />
          <meshStandardMaterial color="#1b1714" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.003, 0]} rotation={[QUARTER, 0, 0]}>
          <torusGeometry args={[0.092, 0.011, 16, 64]} />
          <meshStandardMaterial {...mat.chrome} />
        </mesh>
        <mesh position={[0, 0.003, 0]} rotation={[QUARTER, 0, 0]}>
          <torusGeometry args={[0.074, 0.007, 16, 64]} />
          <meshStandardMaterial {...mat.brushed} />
        </mesh>
        <mesh position={[0, 0.004, 0]} rotation={[-QUARTER, 0, 0]}>
          <circleGeometry args={[0.066, 48]} />
          <meshBasicMaterial color="#030303" />
        </mesh>
      </OnBottom>

      {SCREWS.map((at, i) => (
        <OnBottom key={i} at={at}>
          <Sticker map={textures.screw} size={[0.092, 0.092]} position={[0, 0.002, 0]} rotation={[-QUARTER, 0, 0]} />
        </OnBottom>
      ))}

      {PLUGS.map((at, i) => (
        <OnBottom key={i} at={at}>
          <mesh position={[0, 0.0015, 0]} rotation={[-QUARTER, 0, 0]}>
            <circleGeometry args={[0.037, 40]} />
            <meshStandardMaterial color="#6f6762" metalness={0.6} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.0025, 0]} rotation={[-QUARTER, 0, 0]}>
            <circleGeometry args={[0.034, 40]} />
            <meshStandardMaterial {...mat.panel} />
          </mesh>
        </OnBottom>
      ))}

      {FEET.map(([px, py, r], i) => (
        <OnBottom key={i} at={[px, py]}>
          <mesh scale={[1, 0.28, 1]}>
            <sphereGeometry args={[r / BOTTOM_SCALE, 32, 16]} />
            <meshStandardMaterial {...mat.body} />
          </mesh>
        </OnBottom>
      ))}
    </group>
  )
}

/** `screen` is what the display on the back shows; without it the display is off. */
export function ElphCamera({ screen }: { screen?: Texture }) {
  const body = useMemo(() => bodyGeometry(), [])
  return (
    <group>
      <mesh geometry={body}>
        <meshStandardMaterial {...mat.body} />
      </mesh>
      <Front />
      <Top />
      <Back screen={screen} />
      <Sides />
      <Bottom />
    </group>
  )
}
