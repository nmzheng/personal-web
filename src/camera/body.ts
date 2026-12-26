import { ExtrudeGeometry, Shape, type BufferGeometry } from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/**
 * The camera body's dimensions and shape, measured from the photos in
 * /references. 1 unit ≈ 40 mm.
 *
 * Axes: +x is to your right when you face the lens, +y is up, +z points out
 * of the lens (the front).
 */

export const W = 2.5 // width
export const H = 1.42 // height
export const D = 0.57 // depth, at the middle of the camera
export const FRONT = D / 2
export const BACK = -D / 2
export const TOP = H / 2

/**
 * Seen from above, the body is deeper on the lens side than on the grip side.
 * The front half is scaled by up to this much at each end.
 */
const TAPER = 0.15

/** Rounding of the left and right ends. */
const END_ROUND = 0.05

/** The top is highest at the screen side and slopes down this much towards the lens side. */
const TOP_DROP = 0.03

/** Corner radii of the side profile, before the end rounding adds END_ROUND to each. */
const R_FRONT_TOP = 0.005
const R_BACK_TOP = 0.01
const R_FRONT_BOTTOM = 0.06
const R_BACK_BOTTOM = 0.01

/** Where the front face is at a given x. */
export function frontZ(x: number) {
  return FRONT * (1 + (TAPER * x) / (W / 2))
}

/** Turn of the front face about the vertical axis, caused by the taper. */
export const FRONT_ANGLE = -Math.atan((FRONT * TAPER) / (W / 2))

/**
 * The top's high point, at the back (screen side), and how far the top tips
 * forward from there. Parts on top are tipped about this point to match.
 */
export const TOP_PIVOT_Z = BACK + END_ROUND + R_BACK_TOP
const TOP_FRONT_Z = FRONT - END_ROUND - R_FRONT_TOP
export const TOP_TILT = Math.atan(TOP_DROP / (TOP_FRONT_Z - TOP_PIVOT_Z))

/** The display on the back. */
export const SCREEN: { position: [number, number, number]; size: [number, number] } = {
  position: [0.24, -0.015, BACK - 0.0105],
  size: [1.79, 1.22],
}

/** The strap's mounting loop, on the grip side near the back, beside the port door. */
export const LUG: [number, number, number] = [-W / 2 - 0.02, -0.1, -0.15]

/**
 * The side profile (z across, y up), inset by END_ROUND because the rounded
 * ends grow the outline back out by that much.
 */
function sideProfile() {
  const e = END_ROUND
  const zf = FRONT - e
  const zb = BACK + e
  const yt = TOP - e
  const yb = -TOP + e

  const s = new Shape()
  s.moveTo(zf - R_FRONT_BOTTOM, yb)
  s.quadraticCurveTo(zf, yb, zf, yb + R_FRONT_BOTTOM)
  s.lineTo(zf, yt - TOP_DROP - R_FRONT_TOP)
  s.quadraticCurveTo(zf, yt - TOP_DROP, zf - R_FRONT_TOP, yt - TOP_DROP)
  s.lineTo(zb + R_BACK_TOP, yt)
  s.quadraticCurveTo(zb, yt, zb, yt - R_BACK_TOP)
  s.lineTo(zb, yb + R_BACK_BOTTOM)
  s.quadraticCurveTo(zb, yb, zb + R_BACK_BOTTOM, yb)
  s.closePath()
  return s
}

export function bodyGeometry(): BufferGeometry {
  const e = END_ROUND
  const length = W - 2 * e
  const extruded = new ExtrudeGeometry(sideProfile(), {
    depth: length,
    bevelEnabled: true,
    bevelThickness: e,
    bevelSize: e,
    bevelSegments: 10,
    curveSegments: 24,
  })
  // Extrusion runs along z; centre it and turn it so it runs along x.
  extruded.translate(0, 0, -length / 2)
  extruded.rotateY(-Math.PI / 2)

  // Weld the pieces so the normals can be smoothed across them.
  extruded.deleteAttribute('normal')
  extruded.deleteAttribute('uv')
  const geometry = mergeVertices(extruded)
  extruded.dispose()

  const pos = geometry.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const z = pos.getZ(i)
    if (z > 0) pos.setZ(i, z * (1 + (TAPER * pos.getX(i)) / (W / 2)))
  }
  geometry.computeVertexNormals()
  return geometry
}

/*
 * Shapes on the top, seen from above, measured from references/top.png.
 * Shape x is world x; shape y is world -z (so negative y is towards the lens).
 */

/** A rectangle with separate corner radii at its lens-side (+x) and grip-side (-x) ends. */
function endRoundedRect(xLens: number, xGrip: number, zFront: number, zBack: number, rLens: number, rGrip: number) {
  const f = -zFront
  const b = -zBack
  const s = new Shape()
  s.moveTo(xLens - rLens, f)
  s.lineTo(xGrip + rGrip, f)
  s.quadraticCurveTo(xGrip, f, xGrip, f + rGrip)
  s.lineTo(xGrip, b - rGrip)
  s.quadraticCurveTo(xGrip, b, xGrip + rGrip, b)
  s.lineTo(xLens - rLens, b)
  s.quadraticCurveTo(xLens, b, xLens, b - rLens)
  s.lineTo(xLens, f + rLens)
  s.quadraticCurveTo(xLens, f, xLens - rLens, f)
  return s
}

/** Back edge of the control recess; the seam between the front and back shells runs along it. */
export const SEAM_Z = -0.125

/**
 * The recess the controls sit in. Its sloping silver wall sweeps in from the
 * lens side in an S-curve and runs to a rounded end at the grip.
 */
export function controlRecessShape() {
  const front = -0.17
  const back = -SEAM_Z
  const end = -1.19
  const r = 0.07
  const s = new Shape()
  s.moveTo(0.12, front)
  s.lineTo(end + r, front)
  s.quadraticCurveTo(end, front, end, front + r)
  s.lineTo(end, back - r)
  s.quadraticCurveTo(end, back, end + r, back)
  s.lineTo(0.48, back)
  s.bezierCurveTo(0.33, back, 0.26, front, 0.12, front)
  return s
}

/** The black panel at the bottom of the recess, rounded more at its lens-side end. */
export function controlPanelShape(grow = 0) {
  return endRoundedRect(0.185 + grow, -1.167 - grow, 0.107 + grow, -0.103 - grow, 0.09, 0.05)
}
