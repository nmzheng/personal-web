import { useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import {
  CatmullRomCurve3,
  Matrix4,
  TubeGeometry,
  Vector3,
  type Mesh,
  type Object3D,
} from "three";
import { backZ, frontZ, H, LUG, W } from "./body";

/** Gaps between the cord's particles, and the length of each. */
const SEGMENTS = 8;
const SEGMENT_LENGTH = 0.05;
const SLEEVE_LENGTH = 0.1;
/** Particles around the braided loop. More is smoother but floppier. */
const LOOP_PARTICLES = 10;

const GRAVITY = new Vector3(0, -20, 0);
/** How quickly the strap loses speed, per second. Higher settles faster. */
const DRAG = 1.6;
/** How much a particle's speed is cut when it touches the camera (0..1), so it doesn't skate. */
const FRICTION = 0.35;
/** Passes over the links each step; more makes the strap less stretchy. */
const ITERATIONS = 12;
/**
 * The physics runs in fixed steps this long, however fast the screen
 * refreshes, so it moves the same on every display and stays stable.
 */
const STEP = 1 / 120;
const MAX_STEPS_PER_FRAME = 8;

const CORD_RADIUS = 0.009;
const LOOP_RADIUS = 0.02;

const v = (x: number, y: number, z: number) => new Vector3(x, y, z);

/**
 * The braided loop's resting shape, with (0, 0, 0) at the bottom of the sleeve
 * and hanging down -y. The simulated loop bends away from this and springs back.
 */
const LOOP_SHAPE = new CatmullRomCurve3(
  [
    v(0, 0, 0),
    v(-0.03, -0.11, -0.02),
    v(-0.06, -0.34, -0.06),
    v(-0.04, -0.52, -0.06),
    v(-0.04, -0.98, -0.04),
    v(0.05, -0.46, 0.03),
    v(0.05, -0.2, 0.03),
    v(0.02, -0.05, 0.01),
  ],
  true,
);

const strapMaterial = { color: "#161616", roughness: 0.75, metalness: 0 };

// ---------------------------------------------------------------- the strap's particles and links

type Particle = {
  pos: Vector3;
  prev: Vector3;
  /** 0 is pinned; smaller is heavier, so it gives way less when a link pulls. */
  invMass: number;
  /** How far it's kept from the camera: the thickness of the part it's in. */
  radius: number;
};

/** A link pulls its two particles towards `length` apart, by `stiffness` (0..1) per pass. */
type Link = { a: number; b: number; length: number; stiffness: number };

type StrapModel = {
  particles: Particle[];
  links: Link[];
  /** The particles at the top and bottom of the sleeve. */
  sleeveTop: number;
  sleeveBottom: number;
  /** Particles around the loop, starting and ending at the bottom of the sleeve. */
  loop: number[];
};

/**
 * Lay the strap out hanging straight down from the mounting loop, and join it
 * up. Every link's length is taken from this starting layout, so the strap
 * settles back into this shape.
 */
function buildStrap(): StrapModel {
  const particles: Particle[] = [];
  const add = (pos: Vector3, invMass: number, radius: number) => {
    particles.push({ pos, prev: pos.clone(), invMass, radius });
    return particles.length - 1;
  };
  const links: Link[] = [];
  const link = (a: number, b: number, stiffness: number) => {
    const length = particles[a].pos.distanceTo(particles[b].pos);
    links.push({ a, b, length, stiffness });
  };

  // The cord. Particle 0 is pinned to the mounting loop.
  const lug = v(...LUG);
  const cord: number[] = [];
  for (let i = 0; i <= SEGMENTS; i++) {
    const pos = lug.clone().add(v(0, -i * SEGMENT_LENGTH, 0));
    cord.push(add(pos, i === 0 ? 0 : 1, CORD_RADIUS));
  }
  for (let i = 0; i < SEGMENTS; i++) link(cord[i], cord[i + 1], 1);
  // A little bending stiffness, so the cord curves instead of kinking.
  for (let i = 0; i < SEGMENTS - 1; i++) link(cord[i], cord[i + 2], 0.08);

  // The sleeve: a stiff piece from the end of the cord, kept roughly in line with it.
  const sleeveTop = cord[SEGMENTS];
  const sleeveBottom = add(
    particles[sleeveTop].pos.clone().add(v(0, -SLEEVE_LENGTH, 0)),
    0.6,
    0.035,
  );
  link(sleeveTop, sleeveBottom, 1);
  link(cord[SEGMENTS - 1], sleeveBottom, 0.5);

  // The loop: a ring of particles from the bottom of the sleeve, in LOOP_SHAPE.
  const shape = LOOP_SHAPE.getSpacedPoints(LOOP_PARTICLES);
  const loop = [sleeveBottom];
  for (let i = 1; i < LOOP_PARTICLES; i++) {
    const pos = particles[sleeveBottom].pos.clone().add(shape[i]);
    loop.push(add(pos, 0.8, LOOP_RADIUS));
  }
  loop.push(sleeveBottom); // closes the ring
  for (let i = 0; i < LOOP_PARTICLES; i++) link(loop[i], loop[i + 1], 1);
  // Links that skip a particle resist bending, so the loop keeps its shape.
  for (let i = 0; i < LOOP_PARTICLES; i++) {
    link(loop[i], loop[(i + 2) % LOOP_PARTICLES], 0.15);
  }
  // Keep both sides of the loop leaving the sleeve in line with it.
  link(sleeveTop, loop[1], 0.3);
  link(sleeveTop, loop[LOOP_PARTICLES - 1], 0.3);

  return { particles, links, sleeveTop, sleeveBottom, loop };
}

// ---------------------------------------------------------------- one physics step

// Scratch values, reused every step so nothing is allocated in the loop.
const velocity = new Vector3();
const gap = new Vector3();
const toLocal = new Matrix4();
const local = new Vector3();

/** Carry each particle on by its last movement, slowed by drag, plus gravity. */
function integrate(particles: Particle[], h: number) {
  const keep = Math.max(0, 1 - DRAG * h);
  for (const p of particles) {
    if (p.invMass === 0) continue;
    velocity.subVectors(p.pos, p.prev).multiplyScalar(keep);
    p.prev.copy(p.pos);
    p.pos.add(velocity).addScaledVector(GRAVITY, h * h);
  }
}

/** Move each link's particles towards its length, the lighter one moving more. */
function satisfy(particles: Particle[], links: Link[]) {
  for (const { a, b, length, stiffness } of links) {
    const pa = particles[a];
    const pb = particles[b];
    const total = pa.invMass + pb.invMass;
    if (total === 0) continue;
    gap.subVectors(pb.pos, pa.pos);
    const dist = gap.length();
    if (dist === 0) continue;
    const correction = ((dist - length) / dist) * stiffness;
    pa.pos.addScaledVector(gap, (correction * pa.invMass) / total);
    pb.pos.addScaledVector(gap, (-correction * pb.invMass) / total);
  }
}

/**
 * Push any particle that has ended up inside the camera body out through the
 * nearest face, and slow it by FRICTION. The body is treated as a box
 * (ignoring its rounded edges), checked in the camera's own coordinates so
 * the box turns with it.
 */
function collide(particles: Particle[], body: Object3D) {
  toLocal.copy(body.matrixWorld).invert();
  for (const p of particles) {
    if (p.invMass === 0) continue;
    local.copy(p.pos).applyMatrix4(toLocal);

    const r = p.radius;
    const left = -W / 2 - r;
    const right = W / 2 + r;
    const bottom = -H / 2 - r;
    const top = H / 2 + r;
    const back = backZ(local.x) - r;
    // The front tapers, deeper towards the lens side.
    const front = frontZ(local.x) + r;
    const inside =
      local.x > left &&
      local.x < right &&
      local.y > bottom &&
      local.y < top &&
      local.z > back &&
      local.z < front;
    if (!inside) continue;

    // Leave through whichever face is closest.
    const exits: [distance: number, exit: () => void][] = [
      [local.x - left, () => (local.x = left)],
      [right - local.x, () => (local.x = right)],
      [local.y - bottom, () => (local.y = bottom)],
      [top - local.y, () => (local.y = top)],
      [local.z - back, () => (local.z = back)],
      [front - local.z, () => (local.z = front)],
    ];
    exits.reduce((a, b) => (b[0] < a[0] ? b : a))[1]();

    p.pos.copy(local).applyMatrix4(body.matrixWorld);
    p.prev.lerp(p.pos, FRICTION);
  }
}

function step(model: StrapModel, anchor: Vector3, body: Object3D | null) {
  integrate(model.particles, STEP);
  model.particles[0].pos.copy(anchor);
  // Links and collisions are solved together, so the strap wraps around the
  // camera's corners instead of being pulled back through them.
  for (let n = 0; n < ITERATIONS; n++) {
    satisfy(model.particles, model.links);
    if (body) collide(model.particles, body);
  }
}

// ---------------------------------------------------------------- the component

/**
 * `anchor` is where the mounting loop is in the world, and `body` the group
 * that turns with the camera, so the strap can keep out of it.
 */
export function Strap({
  anchor,
  body,
}: {
  anchor: RefObject<Vector3>;
  body: RefObject<Object3D | null>;
}) {
  const model = useMemo(() => buildStrap(), []);
  // Built from the particles' own vectors, so they follow them as they move.
  const curves = useMemo(() => {
    const at = (i: number) => model.particles[i].pos;
    return {
      cord: new CatmullRomCurve3(
        Array.from({ length: model.sleeveTop + 1 }, (_, i) => at(i)),
      ),
      loop: new CatmullRomCurve3(model.loop.slice(0, -1).map(at), true),
    };
  }, [model]);

  const cord = useRef<Mesh>(null);
  const sleeve = useRef<Mesh>(null);
  const loop = useRef<Mesh>(null);
  // Time not yet simulated, and where the anchor was at the last step.
  const clock = useRef({ pending: 0, anchor: new Vector3(...LUG) });
  const stepAnchor = useMemo(() => new Vector3(), []);
  const sleeveDirection = useMemo(() => new Vector3(), []);
  const up = useMemo(() => new Vector3(0, 1, 0), []);

  useFrame((_, frameDelta) => {
    // Capped, so a long pause (like switching tabs) doesn't fling the strap.
    const c = clock.current;
    c.pending += Math.min(frameDelta, 0.1);
    const steps = Math.min(Math.floor(c.pending / STEP), MAX_STEPS_PER_FRAME);
    c.pending = steps === MAX_STEPS_PER_FRAME ? 0 : c.pending - steps * STEP;

    // Glide the anchor from where it was to where it is now across the
    // steps, so a fast turn tugs the strap smoothly instead of jerking it.
    for (let s = 1; s <= steps; s++) {
      stepAnchor.lerpVectors(c.anchor, anchor.current, s / steps);
      step(model, stepAnchor, body.current);
    }
    if (steps > 0) c.anchor.copy(anchor.current);

    if (cord.current) {
      cord.current.geometry.dispose();
      cord.current.geometry = new TubeGeometry(
        curves.cord,
        32,
        CORD_RADIUS,
        8,
        false,
      );
    }
    if (loop.current) {
      loop.current.geometry.dispose();
      loop.current.geometry = new TubeGeometry(
        curves.loop,
        96,
        LOOP_RADIUS,
        10,
        true,
      );
    }
    // The sleeve spans its two particles; cylinders stand along +y, so turn
    // its +y (the narrow top) towards the cord.
    if (sleeve.current) {
      const top = model.particles[model.sleeveTop].pos;
      const bottom = model.particles[model.sleeveBottom].pos;
      sleeve.current.position.lerpVectors(top, bottom, 0.5);
      sleeveDirection.subVectors(top, bottom).normalize();
      sleeve.current.quaternion.setFromUnitVectors(up, sleeveDirection);
    }
  });

  return (
    <group>
      <mesh ref={cord}>
        <meshStandardMaterial {...strapMaterial} />
      </mesh>
      <mesh ref={sleeve}>
        <cylinderGeometry args={[0.03, 0.038, SLEEVE_LENGTH, 24]} />
        <meshStandardMaterial color="#111" roughness={0.45} />
      </mesh>
      <mesh ref={loop}>
        <meshStandardMaterial {...strapMaterial} />
      </mesh>
    </group>
  );
}
