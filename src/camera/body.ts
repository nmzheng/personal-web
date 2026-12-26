import {
  ExtrudeGeometry,
  Shape,
  ShapeGeometry,
  Vector2,
  type BufferGeometry,
} from "three";
import { TessellateModifier } from "three/examples/jsm/modifiers/TessellateModifier.js";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * The camera body's dimensions and shape, measured from the photos in
 * /references. 1 unit ≈ 40 mm.
 *
 * Axes: +x is to your right when you face the lens, +y is up, +z points out
 * of the lens (the front).
 */

export const W = 2.5; // width
export const H = 1.42; // height
export const D = 0.5; // depth, at the middle of the camera
export const FRONT = D / 2;
export const BACK = -D / 2;
export const TOP = H / 2;

/**
 * Seen from above, the body is deeper on the lens side than on the grip side.
 * The front half is scaled by up to this much at each end.
 */
const TAPER = 0.15;

/** Rounding of the left and right ends. */
const END_ROUND = 0.05;

/** The top is highest at the screen side and slopes down this much towards the lens side. */
const TOP_DROP = 0.03;

/** Corner radii of the side profile, before the end rounding adds END_ROUND to each. */
const R_FRONT_TOP = 0.1;
const R_BACK_TOP = 0.05;
const R_FRONT_BOTTOM = 0.1;
const R_BACK_BOTTOM = 0.05;

/** Where the front face is at a given x. */
export function frontZ(x: number) {
  return FRONT * taperScale(x);
}

/** Turn of the front face about the vertical axis, caused by the taper. */
export const FRONT_ANGLE = -Math.atan((FRONT * TAPER) / (W / 2));

/**
 * The top's high point, at the back (screen side), and how far the top tips
 * forward from there. Parts on top are tipped about this point to match.
 */
export const TOP_PIVOT_Z = BACK + END_ROUND + R_BACK_TOP;
const TOP_FRONT_Z = FRONT - END_ROUND - R_FRONT_TOP;
export const TOP_TILT = Math.atan(TOP_DROP / (TOP_FRONT_Z - TOP_PIVOT_Z));

/** The display on the back. */
export const SCREEN: { position: [number, number, number]; size: [number, number] } = {
  position: [0.24, -0.015, BACK - 0.0105],
  size: [1.79, 1.22],
}

/** The strap's mounting loop, on the grip side near the back, beside the port door. */
export const LUG: [number, number, number] = [-W / 2 - 0.02, -0.1, -0.15];

/**
 * The side profile (z across, y up), inset by END_ROUND because the rounded
 * ends grow the outline back out by that much. `inset` shrinks it further, for
 * the grey panel on each side.
 */
function sideProfile(inset = 0) {
  const e = END_ROUND + inset;
  const zf = FRONT - e;
  const zb = BACK + e;
  const yt = TOP - e;
  const yb = -TOP + e;
  const rft = Math.max(R_FRONT_TOP - inset, 0.005);
  const rbt = Math.max(R_BACK_TOP - inset, 0.005);
  const rfb = Math.max(R_FRONT_BOTTOM - inset, 0.005);
  const rbb = Math.max(R_BACK_BOTTOM - inset, 0.005);

  const s = new Shape();
  s.moveTo(zf - rfb, yb);
  s.quadraticCurveTo(zf, yb, zf, yb + rfb);
  s.lineTo(zf, yt - TOP_DROP - rft);
  s.quadraticCurveTo(zf, yt - TOP_DROP, zf - rft, yt - TOP_DROP);
  s.lineTo(zb + rbt, yt);
  s.quadraticCurveTo(zb, yt, zb, yt - rbt);
  s.lineTo(zb, yb + rbb);
  s.quadraticCurveTo(zb, yb, zb + rbb, yb);
  s.closePath();
  return s;
}

/** How much the taper scales the front half at a given x. */
function taperScale(x: number) {
  return 1 + (TAPER * x) / (W / 2);
}

export function bodyGeometry(): BufferGeometry {
  const e = END_ROUND;
  const length = W - 2 * e;
  const extruded = new ExtrudeGeometry(sideProfile(), {
    depth: length,
    bevelEnabled: true,
    bevelThickness: e,
    bevelSize: e,
    bevelSegments: 10,
    curveSegments: 24,
  });
  // Extrusion runs along z; centre it and turn it so it runs along x.
  extruded.translate(0, 0, -length / 2);
  extruded.rotateY(-Math.PI / 2);

  // Weld the pieces so the normals can be smoothed across them.
  extruded.deleteAttribute("normal");
  extruded.deleteAttribute("uv");
  const geometry = mergeVertices(extruded);
  extruded.dispose();

  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const z = pos.getZ(i);
    if (z > 0) pos.setZ(i, z * taperScale(pos.getX(i)));
  }
  geometry.computeVertexNormals();
  return geometry;
}

/*
 * Shapes on the top, seen from above, measured from references/top.png.
 * Shape x is world x; shape y is world -z (so negative y is towards the lens).
 */

/** A rectangle with separate corner radii at its lens-side (+x) and grip-side (-x) ends. */
function endRoundedRect(
  xLens: number,
  xGrip: number,
  zFront: number,
  zBack: number,
  rLens: number,
  rGrip: number,
) {
  const f = -zFront;
  const b = -zBack;
  const s = new Shape();
  s.moveTo(xLens - rLens, f);
  s.lineTo(xGrip + rGrip, f);
  s.quadraticCurveTo(xGrip, f, xGrip, f + rGrip);
  s.lineTo(xGrip, b - rGrip);
  s.quadraticCurveTo(xGrip, b, xGrip + rGrip, b);
  s.lineTo(xLens - rLens, b);
  s.quadraticCurveTo(xLens, b, xLens, b - rLens);
  s.lineTo(xLens, f + rLens);
  s.quadraticCurveTo(xLens, f, xLens - rLens, f);
  return s;
}

/**
 * The top's layout was measured from the photo on a body 0.57 deep. This
 * fits a depth measured there to the current body.
 */
export function topZ(z: number) {
  return (z * D) / 0.57;
}

/** Back edge of the control recess; the seam between the front and back shells runs along it. */
export const SEAM_Z = topZ(-0.125);

/**
 * The recess the controls sit in. Its sloping silver wall sweeps in from the
 * lens side in an S-curve and runs to a rounded end at the grip.
 */
export function controlRecessShape() {
  const front = -topZ(0.17);
  const back = -SEAM_Z;
  const end = -1.19;
  const r = 0.07;
  const s = new Shape();
  s.moveTo(0.12, front);
  s.lineTo(end + r, front);
  s.quadraticCurveTo(end, front, end, front + r);
  s.lineTo(end, back - r);
  s.quadraticCurveTo(end, back, end + r, back);
  s.lineTo(0.48, back);
  s.bezierCurveTo(0.33, back, 0.26, front, 0.12, front);
  return s;
}

/** The black panel at the bottom of the recess, rounded more at its lens-side end. */
export function controlPanelShape(grow = 0) {
  return endRoundedRect(
    0.185 + grow,
    -1.167 - grow,
    topZ(0.107) + grow,
    topZ(-0.103) - grow,
    0.09,
    0.05,
  );
}

/*
 * The body's outer surface, for laying flat parts onto it so they follow its
 * rounded edges instead of floating over them.
 */

/**
 * The profile grown by END_ROUND (the body's outline seen from the side), as
 * points with their outward normals.
 */
const outline = (() => {
  const pts = sideProfile().getPoints(32);
  if (pts[0].equals(pts[pts.length - 1])) pts.pop();
  return pts.map((p, i) => {
    const prev = pts[(i - 1 + pts.length) % pts.length];
    const next = pts[(i + 1) % pts.length];
    // The profile runs anticlockwise, so the outward normal is to the right.
    const n = new Vector2(next.y - prev.y, prev.x - next.x).normalize();
    return { p: p.clone().addScaledVector(n, END_ROUND), n };
  });
})();

/** Linear lookup through points sorted by `key`. */
function lookup(points: Vector2[], key: "x" | "y", value: "x" | "y") {
  const sorted = [...points].sort((a, b) => a[key] - b[key]);
  return (k: number) => {
    if (k <= sorted[0][key]) return sorted[0][value];
    for (let i = 1; i < sorted.length; i++) {
      const a = sorted[i - 1];
      const b = sorted[i];
      if (k <= b[key]) {
        const t = (k - a[key]) / (b[key] - a[key] || 1);
        return a[value] + (b[value] - a[value]) * t;
      }
    }
    return sorted[sorted.length - 1][value];
  };
}

/** Top surface height at profile depth z; profile x is world z. */
const topAt = lookup(
  outline.filter((o) => o.n.y > 0).map((o) => o.p),
  "x",
  "y",
);
/** Front surface depth at height y, before the taper. */
const frontAt = lookup(
  outline.filter((o) => o.n.x > 0).map((o) => o.p),
  "y",
  "x",
);

/** Height of the body's top surface above (x, z). */
export function topY(x: number, z: number) {
  return topAt(z > 0 ? z / taperScale(x) : z);
}

/** Depth of the body's front surface at (x, y). */
export function frontSurfaceZ(x: number, y: number) {
  return frontAt(y) * taperScale(x);
}

/**
 * Bend a flat geometry onto the body: `place` gets each point and returns
 * where the surface is there. The geometry is split into small triangles
 * first so it can follow the curves.
 */
function bend(
  geometry: BufferGeometry,
  axis: "y" | "z",
  surface: (a: number, b: number) => number,
  lift: number,
) {
  const result = new TessellateModifier(0.015, 12).modify(geometry);
  geometry.dispose();
  const pos = result.attributes.position;
  const nor = result.attributes.normal;
  const h = 0.002;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    // The other coordinate on the surface: z for the top, y for the front.
    const b = axis === "y" ? pos.getZ(i) : pos.getY(i);
    const value = surface(x, b);
    const dx = (surface(x + h, b) - surface(x - h, b)) / (2 * h);
    const db = (surface(x, b + h) - surface(x, b - h)) / (2 * h);
    if (axis === "y") {
      pos.setY(i, value + lift);
      nor.setXYZ(i, -dx, 1, -db);
    } else {
      pos.setZ(i, value + lift);
      nor.setXYZ(i, -dx, -db, 1);
    }
  }
  for (let i = 0; i < nor.count; i++) {
    const len = Math.hypot(nor.getX(i), nor.getY(i), nor.getZ(i));
    nor.setXYZ(i, nor.getX(i) / len, nor.getY(i) / len, nor.getZ(i) / len);
  }
  return result;
}

/** Lay a geometry that lies flat (facing up) onto the top, `lift` above it. */
export function onTop(geometry: BufferGeometry, lift: number) {
  return bend(geometry, "y", topY, lift);
}

/** Lay a geometry that faces forward onto the front, `lift` in front of it. */
export function onFront(geometry: BufferGeometry, lift: number) {
  return bend(geometry, "z", frontSurfaceZ, lift);
}

/** How far the grey panels sit in from the edge of each side's flat face. */
const SIDE_PANEL_INSET = 0.025;

/**
 * The grey panel on one end of the body (side -1 is the grip side at -x, +1
 * the lens side at +x), following the shape of that side, tapered as the body
 * is. Its UVs run 0..1 across it: u from the back edge forward on the grip
 * side and from the front edge back on the lens side, v from bottom to top.
 */
export function sidePanelGeometry(side: -1 | 1) {
  const scale = taperScale((side * W) / 2);
  // Shape x is world z (mirrored on the +x side so the panel faces outwards).
  const points = sideProfile(SIDE_PANEL_INSET)
    .getPoints(24)
    .map((p) => new Vector2(-side * (p.x > 0 ? p.x * scale : p.x), p.y));
  const geometry = new ShapeGeometry(new Shape(points), 24);

  const pos = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  geometry.computeBoundingBox();
  // Copied, because turning the geometry below recomputes its bounding box.
  const min = geometry.boundingBox!.min.clone();
  const max = geometry.boundingBox!.max.clone();
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(
      i,
      (pos.getX(i) - min.x) / (max.x - min.x),
      (pos.getY(i) - min.y) / (max.y - min.y),
    );
  }
  geometry.rotateY((side * Math.PI) / 2);
  geometry.translate((side * W) / 2 + side * 0.001, 0, 0);
  return {
    geometry,
    /** Width over height, for drawing its texture. */
    aspect: (max.x - min.x) / (max.y - min.y),
  };
}
