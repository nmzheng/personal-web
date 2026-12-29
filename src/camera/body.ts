import {
  BufferGeometry,
  Float32BufferAttribute,
  Shape,
  ShapeGeometry,
  Vector2,
} from "three";
import { TessellateModifier } from "three/examples/jsm/modifiers/TessellateModifier.js";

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
 * Seen from above, the front is level around the lens, then slopes back
 * towards the grip, and a little at the very end on the lens side.
 */
const GRIP_TAPER = 0.26;
const LENS_TAPER = 0.06;

/** Where the lens comes out, and the level the front rises to around it. */
export const LENS_X = 0.295;
export const LENS_LEVEL = FRONT + 0.02;
/**
 * The rounded collar around the lens: level out to `inner`, then rounding back
 * by `depth` at `outer`. On the front only a thin lip of it shows; at the top
 * and bottom, where the front rounds off, more does. `blend` softens the
 * curves where it meets the body. Measured from references/top.png.
 */
const COLLAR = { inner: 0.645, outer: 0.678, depth: 0.13, blend: 0.07 };

/** Rounding of the left and right ends. */
const END_ROUND = 0.03;

/** The top is highest at the screen side and slopes down this much towards the lens side. */
const TOP_DROP = 0.03;

/**
 * The side profile's corners: how far each reaches along the depth (z) and the
 * height (y), and how much the front face bows. The front is flat nearly to its
 * edges, as in references/back.png (which shows the front), and the back is
 * flat with crisp edges all the way along, as in references/front.png (which
 * shows the back). The ends are only slightly rounder than the middle.
 */
const FRONT_CORNER = {
  middle: { z: 0.12, y: 0.13, bow: 0.006 },
  end: { z: 0.135, y: 0.16, bow: 0.01 },
};
const BACK_CORNER = {
  middle: { z: 0.04, y: 0.04 },
  end: { z: 0.04, y: 0.045 },
  /** The grey panels on the ends are rounder than the silver around them. */
  panel: { z: 0.12, y: 0.15 },
};

/** Where the front face is at a given x. */
export function frontZ(x: number) {
  return FRONT * taperScale(x);
}

/**
 * The top's high point, at the back (screen side), and how far the top tips
 * forward from there. Parts on top are tipped about this point to match.
 */
export const TOP_PIVOT_Z = BACK + BACK_CORNER.middle.z;
const TOP_FRONT_Z = FRONT - FRONT_CORNER.middle.z;
export const TOP_TILT = Math.atan(TOP_DROP / (TOP_FRONT_Z - TOP_PIVOT_Z));

/**
 * The back is thicker behind the screen. It steps in by STEP on the grip side,
 * where the buttons are, and a little at the lens-side end. Each step slopes
 * down between two x positions.
 */
export const STEP = 0.028;
const GRIP_STEP = { from: -0.733, to: -0.772 };
const LENS_STEP = { from: 1.19, to: 1.228, depth: 0.02 };

/** 0 at `from`, 1 at `to`, easing in between. */
function ramp(x: number, from: number, to: number) {
  const t = Math.min(Math.max((x - from) / (to - from), 0), 1);
  return t * t * (3 - 2 * t);
}

const gripStep = (x: number) => ramp(x, GRIP_STEP.from, GRIP_STEP.to);
const lensStep = (x: number) => ramp(x, LENS_STEP.from, LENS_STEP.to);

/** How much the steps scale the back half at a given x. */
function backScale(x: number) {
  return 1 + (STEP * gripStep(x) + LENS_STEP.depth * lensStep(x)) / BACK;
}

/** Where the back face is at a given x. */
export function backZ(x: number) {
  return BACK * backScale(x);
}

/**
 * The rectangle the display sits in, standing up from the back and covering
 * nearly all of the thicker part, as measured from references/front.png. It
 * goes `depth` into the body, so no gap shows where the back's edges round off.
 */
export const SCREEN_FRAME = { x: 0.2275, y: -0.008, w: 1.911, h: 1.345, height: 0.014, depth: 0.04 };

/** The display itself. */
export const SCREEN: { position: [number, number, number]; size: [number, number] } = {
  position: [SCREEN_FRAME.x, SCREEN_FRAME.y, BACK - SCREEN_FRAME.height - 0.001],
  size: [1.825, 1.244],
}

/** The strap's mounting loop, on the grip side near the back, beside the port door. */
export const LUG: [number, number, number] = [-W / 2 - 0.02, -0.1, -0.15];

/** Points round each corner, and along the front face. The front's have the curves around the lens to follow. */
const CORNER_POINTS = 14;
const FRONT_CORNER_POINTS = 40;
const FACE_POINTS = 144;
/** Points along each flat stretch of the top and bottom, so the shine runs smoothly into the corners. */
const FLAT_POINTS = 10;

type Outline = { p: Vector2; n: Vector2 }[];

/**
 * The outline seen from the side (z across, y up), as points with their outward
 * normals, before the taper and the steps. `front` and `back` go from 0, the
 * middle's corners, to 1, the ends'. It always has the same number of points,
 * so cross-sections can be joined up.
 */
function sideOutline(front: number, back: number, backCorner?: { z: number; y: number }): Outline {
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  const { middle: fm, end: fe } = FRONT_CORNER;
  const { middle: bm, end: be } = BACK_CORNER;
  const f = { z: mix(fm.z, fe.z, front), y: mix(fm.y, fe.y, front), bow: mix(fm.bow, fe.bow, front) };
  const b = backCorner ?? { z: mix(bm.z, be.z, back), y: mix(bm.y, be.y, back) };
  const face = (y: number) => FRONT - f.bow * (y / TOP) ** 2;
  const slope = TOP_DROP / (TOP_FRONT_Z - TOP_PIVOT_Z);
  const top = (z: number) => TOP - slope * (z - TOP_PIVOT_Z);

  const pts: Vector2[] = [];
  /** Points from one depth to another along the top or bottom, without the last. */
  const flat = (from: number, to: number, y: (z: number) => number, skipFirst = false) => {
    for (let i = skipFirst ? 1 : 0; i < FLAT_POINTS; i++) {
      const z = mix(from, to, i / FLAT_POINTS);
      pts.push(new Vector2(z, y(z)));
    }
  };
  // The top and bottom each have a point at z = 0, where the scaling of the
  // front half meets the back half's.
  flat(0, face(-TOP) - f.z, () => -TOP);
  const quarter = (i: number, points = CORNER_POINTS) => (i / points) * (Math.PI / 2);
  for (let i = 0; i <= FRONT_CORNER_POINTS; i++) {
    const a = quarter(i, FRONT_CORNER_POINTS);
    const y = -TOP + f.y * (1 - Math.sin(Math.PI / 2 - a));
    pts.push(new Vector2(face(y) - f.z * (1 - Math.sin(a)), y));
  }
  const faceEnd = TOP - f.y;
  const faceTop = top(face(faceEnd)) - f.y;
  for (let i = 1; i < FACE_POINTS; i++) {
    const t = i / FACE_POINTS;
    pts.push(new Vector2(face(mix(-faceEnd, faceEnd, t)), mix(-faceEnd, faceTop, t)));
  }
  for (let i = 0; i <= FRONT_CORNER_POINTS; i++) {
    const a = quarter(i, FRONT_CORNER_POINTS);
    const z = face(faceEnd + f.y * Math.sin(a)) - f.z * (1 - Math.cos(a));
    pts.push(new Vector2(z, top(z) - f.y * (1 - Math.sin(a))));
  }
  flat(face(TOP) - f.z, 0, top, true);
  flat(0, BACK + b.z, top);
  for (let i = 0; i <= CORNER_POINTS; i++) {
    const a = quarter(i);
    const z = BACK + b.z * (1 - Math.sin(a));
    // Carries on along the top's slope, so there's no ledge where the corner starts.
    pts.push(new Vector2(z, top(z) - b.y * (1 - Math.cos(a))));
  }
  for (let i = 0; i <= CORNER_POINTS; i++) {
    const a = quarter(i);
    pts.push(new Vector2(BACK + b.z * (1 - Math.cos(a)), -TOP + b.y * (1 - Math.sin(a))));
  }
  flat(BACK + b.z, 0, () => -TOP, true);
  return pts.map((p, i) => {
    const prev = pts[(i - 1 + pts.length) % pts.length];
    const next = pts[(i + 1) % pts.length];
    // The outline runs anticlockwise, so the outward normal is to the right.
    return { p, n: new Vector2(next.y - prev.y, prev.x - next.x).normalize() };
  });
}

/** How much of the ends' rounder corners there is at a given x. */
const frontEnd = (x: number) => ramp(Math.abs(x), x > 0 ? 1.08 : 0.75, W / 2 - END_ROUND);
const backEnd = (x: number) => gripStep(x) + lensStep(x);

/** How far the surface has turned in at the rounded left and right ends. */
function endInset(x: number) {
  const t = Math.min(Math.max((Math.abs(x) - (W / 2 - END_ROUND)) / END_ROUND, 0), 1);
  return END_ROUND * (1 - Math.sqrt(1 - t * t));
}

/** A point on the side outline moved in by `inset`, or by `back` of that where it faces the back. */
function moveIn({ p, n }: Outline[number], inset: number, back = 1) {
  return new Vector2(p.x - n.x * inset * (n.x < 0 ? back : 1), p.y - n.y * inset);
}

/** How much the taper scales the front half at a given x. */
function taperScale(x: number) {
  const grip = Math.max(-0.3 - x, 0) / (W / 2 - 0.3);
  const lens = Math.max(x - 0.85, 0) / (W / 2 - 0.85);
  // The grip side bends into its slope, then runs straight.
  return 1 - (GRIP_TAPER * 1.15 * grip * grip) / (grip + 0.15) - LENS_TAPER * lens * lens;
}

/** How far forward the collar around the lens reaches at (x, y). */
function collarZ(x: number, y: number) {
  const { inner, outer, depth } = COLLAR;
  const t = Math.max(Math.hypot(x - LENS_X, y) - inner, 0) / (outer - inner);
  // A quarter of an ellipse, carrying on in a straight line once it is steep.
  const steep = 0.9;
  const u = Math.min(t, steep);
  const root = Math.sqrt(1 - u * u);
  return LENS_LEVEL - depth * (1 - root + ((t - u) * steep) / Math.sqrt(1 - steep * steep));
}

/**
 * Joins the collar around the lens onto the front. Takes and returns the
 * front's z at (x, y), for a point at `depth` on the side profile.
 */
function swell(x: number, y: number, z: number, depth: number) {
  const collar = collarZ(x, y);
  // No softening right at the ring, so it stands out evenly all the way round.
  const blend = COLLAR.blend * ramp(Math.hypot(x - LENS_X, y), COLLAR.inner, COLLAR.outer) + 1e-6;
  const near = Math.max(blend - Math.abs(collar - z), 0) / blend;
  const joined = Math.max(collar, z) + (near * near * blend) / 4;
  return z + (joined - z) * ramp(depth, 0.13, 0.2);
}

/** Depth on the straight side profile that ends up at world depth z, at a given x. */
function profileZ(x: number, z: number) {
  return z / (z > 0 ? taperScale(x) : backScale(x));
}

/** The cross-section at x, as [y, z] points in the same order at every x. */
function crossSection(x: number): [number, number][] {
  const inset = endInset(x);
  return sideOutline(frontEnd(x), backEnd(x)).map((point) => {
    // The back rounds off half as much, so it stays flat right up to the ends.
    const { x: z, y } = moveIn(point, inset, 0.5);
    return [y, swell(x, y, z * (z > 0 ? taperScale(x) : backScale(x)), z)];
  });
}

export function bodyGeometry(): BufferGeometry {
  // Cross-sections from the grip end to the lens end: evenly spaced, and
  // closer together across the steps in the back and round the ends.
  const straight = W / 2 - END_ROUND;
  const rounded = Array.from({ length: 12 }, (_, i) => straight + END_ROUND * Math.sin(((i + 1) / 12) * (Math.PI / 2)));
  const sections = rounded.map((x) => -x).reverse();
  const stretch = (from: number, to: number, spacing: number) => {
    const count = Math.ceil((to - from) / spacing);
    for (let i = 0; i < count; i++) sections.push(from + ((to - from) * i) / count);
  };
  stretch(-straight, GRIP_STEP.to, 0.016);
  stretch(GRIP_STEP.to, GRIP_STEP.from, 0.0035);
  // Closest around the lens, to follow the curves of the collar there.
  stretch(GRIP_STEP.from, LENS_X - 0.75, 0.016);
  stretch(LENS_X - 0.75, LENS_X + 0.75, 0.005);
  stretch(LENS_X + 0.75, LENS_STEP.from, 0.016);
  stretch(LENS_STEP.from, straight, 0.0035);
  sections.push(straight, ...rounded);

  const positions: number[] = [];
  const outlines = sections.map(crossSection);
  sections.forEach((x, i) => {
    for (const [y, z] of outlines[i]) positions.push(x, y, z);
  });
  const around = positions.length / 3 / sections.length;
  const index: number[] = [];
  for (let i = 0; i < sections.length - 1; i++) {
    for (let j = 0; j < around; j++) {
      const k = (j + 1) % around;
      const [a, b] = [i * around + j, i * around + k];
      // Split each square along the curves around the lens rather than across
      // them, or they'd look rippled.
      if ((sections[i] - LENS_X) * outlines[i][j][0] < 0) index.push(a, a + around, b + around, a, b + around, b);
      else index.push(a, a + around, b, b, a + around, b + around);
    }
  }
  // Close the two ends, fanning out from a point in the middle of each.
  for (const [section, x] of [[0, -W / 2], [sections.length - 1, W / 2]]) {
    const centre = positions.length / 3;
    positions.push(x, 0, 0);
    for (let j = 0; j < around; j++) {
      const [a, b] = [section * around + j, section * around + ((j + 1) % around)];
      index.push(centre, ...(x < 0 ? [a, b] : [b, a]));
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();

  // Away from the rounded ends, take the normals from the shape itself rather
  // than from the triangles, whose edges would show as faint lines in the shine.
  const normals = geometry.attributes.normal;
  const h = 0.006;
  sections.forEach((x, i) => {
    if (Math.abs(x) > straight - h) return;
    const here = outlines[i];
    const [before, after] = [crossSection(x - h), crossSection(x + h)];
    for (let j = 0; j < around; j++) {
      const [y0, z0] = here[(j - 1 + around) % around];
      const [y1, z1] = here[(j + 1) % around];
      const [dy, dz] = [y1 - y0, z1 - z0];
      const slopeY = (after[j][0] - before[j][0]) / (2 * h);
      const slopeZ = (after[j][1] - before[j][1]) / (2 * h);
      const n = [dz * slopeY - dy * slopeZ, -dz, dy];
      const length = Math.hypot(...n);
      normals.setXYZ(i * around + j, n[0] / length, n[1] / length, n[2] / length);
    }
  });
  return geometry;
}

/*
 * Shapes on the top, seen from above, measured from references/top.png.
 * Shape x is world x; shape y is world -z (so negative y is towards the lens).
 */

/** A rectangle with its own corner radius and front edge at its lens-side (+x) and grip-side (-x) ends. */
function endRoundedRect(
  xLens: number,
  xGrip: number,
  zFront: number,
  zFrontGrip: number,
  zBack: number,
  rLens: number,
  rGrip: number,
) {
  const f = -zFront;
  const fg = -zFrontGrip;
  const b = -zBack;
  const s = new Shape();
  s.moveTo(xLens - rLens, f);
  s.lineTo(xGrip + rGrip, fg);
  s.quadraticCurveTo(xGrip, fg, xGrip, fg + rGrip);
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

/** Where the parts on the top stop at each end, just before the edge rounds off. */
export const TOP_END = W / 2 - END_ROUND - 0.004;

/** Back edge of the control recess; the seam between the front and back shells runs along it. */
export const SEAM_Z = topZ(-0.125);

/** Front edge of the silver bar between the shells, which runs from the recess to the lens-side end. */
export const BAR_Z = SEAM_Z + 0.046;

/**
 * The recess the controls sit in, up to where it narrows into the silver bar. Its sloping silver wall sweeps in from the
 * lens side in an S-curve and runs to a rounded end at the grip.
 */
export function controlRecessShape() {
  // The front edge follows the front of the body, closer to the back at the grip.
  const front = -0.138;
  const frontGrip = -0.095;
  const back = -SEAM_Z;
  const end = -TOP_END;
  const r = 0.02;
  const s = new Shape();
  s.moveTo(0.12, front);
  s.lineTo(-0.3, front);
  s.lineTo(end + r, frontGrip);
  s.quadraticCurveTo(end, frontGrip, end, frontGrip + r);
  s.lineTo(end, back - r);
  s.quadraticCurveTo(end, back, end + r, back);
  s.lineTo(0.5, back);
  s.lineTo(0.5, -BAR_Z);
  s.bezierCurveTo(0.34, -BAR_Z, 0.27, front, 0.12, front);
  return s;
}

/** The black panel at the bottom of the recess, rounded more at its lens-side end. */
export function controlPanelShape(grow = 0) {
  return endRoundedRect(
    0.185 + grow,
    -1.167 - grow,
    0.108 + grow,
    0.066 + grow,
    topZ(-0.103) - grow,
    0.09,
    0.05,
  );
}

/*
 * The bottom, measured from references/bottom.png at 2576 px wide. In that
 * photo +x is to the left and the screen side is at the top.
 */

/** Photo pixels per unit. */
export const BOTTOM_SCALE = 990;

/** The part of the photo the markings on the bottom cover, in its pixels. */
export const BOTTOM_PHOTO = { left: 85, right: 2460, top: 92, bottom: 500 };

/** World x and z of a point in the photo, where the back of the screen is at y = 78. */
export function bottomPoint(px: number, py: number) {
  return { x: W / 2 - (px - 35) / BOTTOM_SCALE, z: BACK - SCREEN_FRAME.height + (py - 78) / BOTTOM_SCALE };
}

/*
 * The body's outer surface, for laying flat parts onto it so they follow its
 * rounded edges instead of floating over them.
 */

/** Linear lookup through points sorted by `key`. */
function lookup(points: Vector2[], key: "x" | "y", value: "x" | "y") {
  const sorted = [...points].sort((a, b) => a[key] - b[key]);
  return (k: number) => {
    if (k <= sorted[0][key]) return sorted[0][value];
    if (k >= sorted[sorted.length - 1][key]) return sorted[sorted.length - 1][value];
    // Halve the range until k is between two neighbours; this runs a lot.
    let low = 0;
    let high = sorted.length - 1;
    while (high - low > 1) {
      const middle = (low + high) >> 1;
      if (sorted[middle][key] < k) low = middle;
      else high = middle;
    }
    const a = sorted[low];
    const b = sorted[high];
    const t = (k - a[key]) / (b[key] - a[key] || 1);
    return a[value] + (b[value] - a[value]) * t;
  };
}

type Surfaces = Record<"top" | "bottom" | "front", (k: number) => number>;

/** Surfaces worked out so far, for corners in steps of 1 / LEVELS between the middle's and the ends'. */
const known = new Map<number, Surfaces>();
const LEVELS = 16;

function surfaces(front: number, back: number): Surfaces {
  const key = front * (LEVELS + 1) + back;
  let found = known.get(key);
  if (!found) {
    const outline = sideOutline(front / LEVELS, back / LEVELS);
    const facing = (test: (n: Vector2) => boolean) => outline.filter((o) => test(o.n)).map((o) => o.p);
    found = {
      top: lookup(facing((n) => n.y > 0), "x", "y"),
      bottom: lookup(facing((n) => n.y < 0), "x", "y"),
      front: lookup(facing((n) => n.x > 0), "y", "x"),
    };
    known.set(key, found);
  }
  return found;
}

/** Where a surface is at x, for a position k across it, blending between the nearest known corners. */
function surfaceAt(which: keyof Surfaces, x: number, k: number) {
  const f = frontEnd(x) * LEVELS;
  const b = backEnd(x) * LEVELS;
  const [f0, b0] = [Math.floor(f), Math.floor(b)];
  const across = (level: number) => {
    const a = surfaces(level, b0)[which](k);
    return b === b0 ? a : a + (surfaces(level, b0 + 1)[which](k) - a) * (b - b0);
  };
  const a = across(f0);
  return f === f0 ? a : a + (across(f0 + 1) - a) * (f - f0);
}

/** Height of the body's top surface above (x, z). */
export function topY(x: number, z: number) {
  return surfaceAt("top", x, profileZ(x, z)) - endInset(x);
}

/** Height of the body's bottom surface below (x, z). */
export function bottomY(x: number, z: number) {
  return surfaceAt("bottom", x, profileZ(x, z)) + endInset(x);
}

/** Depth of the body's front surface at (x, y). */
export function frontSurfaceZ(x: number, y: number) {
  const depth = surfaceAt("front", x, y) - endInset(x);
  return swell(x, y, depth * taperScale(x), depth);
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
  /** -1 for surfaces that face the negative way along the axis. */
  facing: 1 | -1 = 1,
) {
  const result = new TessellateModifier(0.015, 12).modify(geometry);
  geometry.dispose();
  const pos = result.attributes.position;
  const nor = result.attributes.normal;
  // Slopes are measured over about one step of the outline, so the shine is smooth.
  const h = 0.016;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    // The other coordinate on the surface: z for the top and bottom, y for the front.
    const b = axis === "y" ? pos.getZ(i) : pos.getY(i);
    const value = surface(x, b);
    const dx = (surface(x + h, b) - surface(x - h, b)) / (2 * h);
    const db = (surface(x, b + h) - surface(x, b - h)) / (2 * h);
    if (axis === "y") {
      pos.setY(i, value + facing * lift);
      nor.setXYZ(i, -dx * facing, facing, -db * facing);
    } else {
      pos.setZ(i, value + facing * lift);
      nor.setXYZ(i, -dx * facing, -db * facing, facing);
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

/** Lay a geometry that lies flat (facing down) onto the bottom, `lift` below it. */
export function onBottom(geometry: BufferGeometry, lift: number) {
  return bend(geometry, "y", bottomY, lift, -1);
}

/** Lay a geometry that faces forward onto the front, `lift` in front of it. */
export function onFront(geometry: BufferGeometry, lift: number) {
  return bend(geometry, "z", frontSurfaceZ, lift);
}

/** How far the grey panels sit in from the edge of each side's flat face. */
const SIDE_PANEL_INSET = 0.02;

/**
 * The grey panel on one end of the body (side -1 is the grip side at -x, +1
 * the lens side at +x), following the shape of that side, tapered as the body
 * is. Its UVs run 0..1 across it: u from the back edge forward on the grip
 * side and from the front edge back on the lens side, v from bottom to top.
 */
export function sidePanelGeometry(side: -1 | 1) {
  const front = taperScale((side * W) / 2);
  const back = backScale((side * W) / 2);
  // Shape x is world z (mirrored on the +x side so the panel faces outwards).
  const points = sideOutline(1, 1, BACK_CORNER.panel).map((point) => {
    const { x: z, y } = moveIn(point, END_ROUND + SIDE_PANEL_INSET);
    return new Vector2(-side * z * (z > 0 ? front : back), y);
  });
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
