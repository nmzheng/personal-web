import { CatmullRomCurve3, Vector3 } from 'three'

/**
 * The wrist strap, from the reference photos: a thin cord from the mounting
 * loop to a black sleeve, then a thicker braided loop.
 *
 * Its origin is the mounting loop and it hangs straight down (-y), leaning
 * out to -x (away from the camera's grip side). The parent positions it at
 * the loop each frame, so it keeps hanging down however the camera is turned.
 */

const v = (x: number, y: number, z: number) => new Vector3(x, y, z)

const CORD = new CatmullRomCurve3([v(0, 0, 0), v(-0.03, -0.06, 0), v(-0.06, -0.2, 0.01), v(-0.08, -0.38, 0.02)])

const SLEEVE_TOP = -0.38
const SLEEVE_LENGTH = 0.2

const LOOP = new CatmullRomCurve3(
  [
    v(-0.08, -0.58, 0.02),
    v(-0.11, -0.69, 0),
    v(-0.14, -0.86, -0.04),
    v(-0.11, -0.98, -0.02),
    v(-0.03, -0.94, 0.05),
    v(-0.03, -0.78, 0.05),
    v(-0.06, -0.63, 0.03),
  ],
  true,
)

const strapMaterial = { color: '#161616', roughness: 0.75, metalness: 0 }

export function Strap() {
  return (
    <group>
      <mesh>
        <tubeGeometry args={[CORD, 32, 0.009, 8, false]} />
        <meshStandardMaterial {...strapMaterial} />
      </mesh>
      <mesh position={[-0.08, SLEEVE_TOP - SLEEVE_LENGTH / 2, 0.02]}>
        <cylinderGeometry args={[0.03, 0.038, SLEEVE_LENGTH, 24]} />
        <meshStandardMaterial color="#111" roughness={0.45} />
      </mesh>
      <mesh>
        <tubeGeometry args={[LOOP, 96, 0.02, 10, true]} />
        <meshStandardMaterial {...strapMaterial} />
      </mesh>
    </group>
  )
}
