import { useMemo, type ComponentProps } from 'react'
import { RoundedBox } from '@react-three/drei'
import { Shape, type MeshStandardMaterialParameters, type Texture } from 'three'
import {
  BACK,
  SCREEN,
  bodyGeometry,
  controlPanelShape,
  controlRecessShape,
  FRONT,
  FRONT_ANGLE,
  LUG,
  SEAM_Z,
  TOP,
  TOP_PIVOT_Z,
  TOP_TILT,
  W,
} from './body'
import {
  buttonTexture,
  dialTexture,
  flashTexture,
  flashTopTexture,
  icons,
  labelTexture,
  lensFaceTexture,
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
/** Cylinders in three.js stand along y; these turn them to face front or back. */
const FACE_FRONT: [number, number, number] = [QUARTER, 0, 0]
const FACE_BACK: [number, number, number] = [-QUARTER, 0, 0]

const mat = {
  body: { color: '#c4bcb7', metalness: 0.7, roughness: 0.34 },
  panel: { color: '#d0cac5', metalness: 0.75, roughness: 0.3 },
  chrome: { color: '#e4e1de', metalness: 1, roughness: 0.16 },
  brushed: { color: '#bcb8b5', metalness: 0.95, roughness: 0.28 },
  black: { color: '#151515', metalness: 0.3, roughness: 0.42 },
  gloss: { color: '#0c0c0c', metalness: 0.2, roughness: 0.18 },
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

/** Printed text, `length` units long. */
function Label({
  text,
  font,
  color,
  length,
  ...props
}: MeshProps & { text: string; font: string; color: string; length: number }) {
  const { map, aspect } = useMemo(() => labelTexture(text, font, color), [text, font, color])
  return <Sticker map={map} size={[length, length / aspect]} {...props} />
}

/** A round button on the back, with its face drawn on a texture. */
function BackButton({ map, r, position }: { map: Texture; r: number; position: [number, number] }) {
  const [x, y] = position
  return (
    <group position={[x, y, BACK]}>
      <mesh rotation={FACE_BACK} position={[0, 0, -0.004]}>
        <cylinderGeometry args={[r + 0.014, r + 0.014, 0.008, 48]} />
        <meshStandardMaterial color="#56514e" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh rotation={FACE_BACK} position={[0, 0, -0.014]}>
        <cylinderGeometry args={[r, r, 0.022, 48]} />
        <meshStandardMaterial {...mat.panel} />
      </mesh>
      <Sticker map={map} size={[2 * r, 2 * r]} rotation={[0, HALF_TURN, 0]} position={[0, 0, -0.026]} />
    </group>
  )
}

function Lens() {
  const face = useMemo(() => lensFaceTexture(), [])
  const base = FRONT + 0.02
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
    <group position={[0.295, 0, 0]}>
      {/* Raised ring on the body that the lens comes out of. */}
      <mesh rotation={FACE_FRONT} position={[0, 0, FRONT + 0.01]}>
        <cylinderGeometry args={[0.62, 0.63, 0.02, 72]} />
        <meshStandardMaterial {...mat.panel} />
      </mesh>
      <mesh position={[0, 0, FRONT + 0.0205]}>
        <ringGeometry args={[0.5, 0.56, 72]} />
        <meshStandardMaterial color="#77716d" metalness={0.8} roughness={0.35} />
      </mesh>

      {parts}

      {/* Inside the window: dark housing and the glass. */}
      <mesh position={[0, 0, tip - 0.1]}>
        <circleGeometry args={[0.38, 48]} />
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
  // The front face is turned slightly by the body's taper; everything on it follows.
  return (
    <group rotation={[0, FRONT_ANGLE, 0]}>
      <Lens />
      <Sticker map={flash} size={[0.46, 0.11]} position={[0.9, 0.585, FRONT + 0.002]} />
      {/* Autofocus-assist lamp and microphone hole. */}
      <mesh rotation={FACE_FRONT} position={[-0.22, 0.54, FRONT + 0.004]}>
        <cylinderGeometry args={[0.032, 0.032, 0.008, 32]} />
        <meshPhysicalMaterial color="#141414" roughness={0.1} clearcoat={1} />
      </mesh>
      <mesh position={[-0.39, 0.55, FRONT + 0.002]}>
        <circleGeometry args={[0.012, 16]} />
        <meshStandardMaterial color="#111" />
      </mesh>
      <Label
        text="Canon"
        font="bold {size} Georgia, 'Times New Roman', serif"
        color="#f5f3f0"
        length={0.6}
        rotation={[0, 0, QUARTER]}
        position={[-0.82, 0, FRONT + 0.002]}
      />
      <Label
        text="IXY"
        font="500 {size} Helvetica, Arial, sans-serif"
        color="#3c3a39"
        length={0.26}
        rotation={[0, 0, QUARTER]}
        position={[-0.53, 0, FRONT + 0.002]}
      />
    </group>
  )
}

/** A flat shape lying on the top surface, `lift` above it. Shape y is world -z. */
function TopShape({ shape, lift, ...material }: { shape: Shape; lift: number } & MeshStandardMaterialParameters) {
  return (
    <mesh rotation={[-QUARTER, 0, 0]} position={[0, TOP + lift, 0]}>
      <shapeGeometry args={[shape, 32]} />
      <meshStandardMaterial {...material} polygonOffset polygonOffsetFactor={-1} />
    </mesh>
  )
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
function RoundButton({ w, d, r, height, ...material }: { w: number; d: number; r: number; height: number } & MeshStandardMaterialParameters) {
  const bevel = Math.min(r * 0.6, height * 0.45)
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

/** Things printed on the top, readable from behind the camera. Positions are in world x and z. */
function TopPrint({ map, x, z, size, lift = 0.0006 }: { map: Texture; x: number; z: number; size: [number, number]; lift?: number }) {
  return (
    <group rotation={[0, HALF_TURN, 0]}>
      <Sticker map={map} size={size} rotation={[-QUARTER, 0, 0]} position={[-x, TOP + lift, -z]} />
    </group>
  )
}

function Top() {
  const shapes = useMemo(
    () => ({ recess: controlRecessShape(), outline: controlPanelShape(0.008), panel: controlPanelShape() }),
    [],
  )
  const textures = useMemo(() => ({ print: topPrintTexture(), flash: flashTopTexture() }), [])
  const onOff = useMemo(() => labelTexture('ON/OFF', '500 {size} Helvetica, Arial, sans-serif', '#cfcbc7'), [])
  // Measured from references/top.png (positions in world x and z).
  const shutter = { x: -0.56, z: -0.01 }
  const power = { x: -0.217, z: -0.005 }
  const mode = { x: -0.933, z: -0.005 }
  const panelTop = TOP + 0.003

  // The top slopes down from the screen side towards the lens side. The parts
  // are placed as if it were flat at y = TOP, then the whole group is tipped
  // forward about the top's back edge.
  return (
    <group position={[0, TOP, TOP_PIVOT_Z]} rotation={[TOP_TILT, 0, 0]}>
      <group position={[0, -TOP, -TOP_PIVOT_Z]}>
        {/* Seam between the front and back shells, across the whole top. */}
        <mesh rotation={[-QUARTER, 0, 0]} position={[0, TOP + 0.0004, SEAM_Z]}>
          <planeGeometry args={[2.42, 0.006]} />
          <meshStandardMaterial color="#3d3936" roughness={0.6} polygonOffset polygonOffsetFactor={-1} />
        </mesh>

        {/* The control recess: sloping darker wall, a black rim, then the gloss black panel. */}
        <TopShape shape={shapes.recess} lift={0.001} color="#8f8984" metalness={0.85} roughness={0.26} />
        <TopShape shape={shapes.outline} lift={0.002} color="#050505" roughness={0.5} />
        <TopShape shape={shapes.panel} lift={0.003} {...mat.gloss} />

        {/* Flash window wrapping over the front edge on the lens side. Lifted a
            little more than the rest, because the taper raises the surface there. */}
        <Sticker
          map={textures.flash}
          size={[0.46, 0.045]}
          rotation={[-QUARTER, 0, 0]}
          position={[0.905, TOP + 0.003, 0.228]}
        />

        {/* Printed markings along the back edge. */}
        <TopPrint map={textures.print} x={0} z={-0.19} size={[2.4, 0.08]} />

        {/* Shutter: chrome zoom ring in a dark recess, zoom lever tab at the front, notch at the back. */}
        <group position={[shutter.x, panelTop, shutter.z]}>
          <mesh position={[0, 0.0005, 0]}>
            <cylinderGeometry args={[0.152, 0.152, 0.001, 48]} />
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

        {/* ON/OFF, printed on the black panel. */}
        <TopPrint map={onOff.map} x={-0.005} z={-0.005} size={[0.215, 0.215 / onOff.aspect]} lift={0.0036} />

        {/* Mode switch: slider at the lens-side end of its slot. */}
        <group position={[mode.x, panelTop, mode.z]}>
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
    }),
    [],
  )
  return (
    <group>
      {/* Raised frame around the screen, then the screen. */}
      <RoundedBox args={[1.91, 1.31, 0.02]} radius={0.008} position={[0.23, -0.015, BACK]}>
        <meshStandardMaterial {...mat.panel} />
      </RoundedBox>
      <mesh position={SCREEN.position} rotation={[0, HALF_TURN, 0]}>
        <planeGeometry args={SCREEN.size} />
        {screen ? (
          // Lit from within, so its colours match the page exactly.
          <meshBasicMaterial map={screen} toneMapped={false} />
        ) : (
          <meshStandardMaterial color="#06080c" roughness={0.12} envMapIntensity={0.25} />
        )}
      </mesh>

      <BackButton map={faces.play} r={0.078} position={[-0.86, 0.37]} />
      <BackButton map={faces.record} r={0.078} position={[-1.09, 0.37]} />
      <BackButton map={faces.wifi} r={0.078} position={[-0.86, -0.37]} />
      <BackButton map={faces.menu} r={0.078} position={[-1.09, -0.37]} />
      <BackButton map={faces.dial} r={0.215} position={[-0.98, 0]} />
      <group position={[0, 0, -0.012]}>
        <BackButton map={faces.func} r={0.085} position={[-0.98, 0]} />
      </group>

      {/* Status lamp. */}
      <mesh position={[-0.81, -0.52, BACK - 0.002]} rotation={[0, HALF_TURN, 0]}>
        <circleGeometry args={[0.022, 24]} />
        <meshStandardMaterial color="#111" />
      </mesh>
    </group>
  )
}

function Sides() {
  const ports = useMemo(() => sidePanelTexture(sideExtras.ports), [])
  const speaker = useMemo(() => sidePanelTexture(sideExtras.speaker), [])
  // The grey panels fill nearly the whole side, inside a thin silver border.
  // The grip side is a little shallower because of the taper, so its panel
  // sits slightly further back.
  const size: [number, number] = [0.41, 1.26]
  const panel = { metalness: 0.1, roughness: 0.85, bumpScale: 0.6, transparent: true, alphaTest: 0.5 }
  return (
    <group>
      <mesh position={[-W / 2 - 0.002, -0.005, -0.02]} rotation={[0, -QUARTER, 0]}>
        <planeGeometry args={size} />
        <meshStandardMaterial map={ports} bumpMap={ports} {...panel} />
      </mesh>
      <mesh position={[W / 2 + 0.002, -0.005, 0]} rotation={[0, QUARTER, 0]}>
        <planeGeometry args={size} />
        <meshStandardMaterial map={speaker} bumpMap={speaker} {...panel} />
      </mesh>
      {/* Strap mounting loop; the strap itself hangs from here (see Strap.tsx). */}
      <mesh position={LUG}>
        <torusGeometry args={[0.03, 0.009, 12, 32]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.5} />
      </mesh>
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
    </group>
  )
}
