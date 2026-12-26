import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, type ShaderMaterial } from 'three'
import { prefersReducedMotion } from '../motion'

const vertexShader = /* glsl */ `
  varying vec2 vPos;
  void main() {
    vPos = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uDrop;
  uniform vec3 uColor;
  varying vec2 vPos;

  void main() {
    float r = length(vPos);
    // Slow rings, spaced wider the further out they travel.
    float phase = sqrt(r) * 5.0 - uTime * 0.22;
    float toLine = abs(fract(phase) - 0.5);
    float width = fwidth(phase);
    float ring = 1.0 - smoothstep(width * 0.6, width * 1.8, toLine);
    float calm = ring * 0.36 * smoothstep(0.3, 1.2, r) * (1.0 - smoothstep(2.0, 6.5, r));

    // One stronger ring when the camera is clicked.
    float age = uTime - uDrop;
    float drop = (1.0 - smoothstep(0.0, 0.16, abs(r - age * 3.0))) * exp(-age * 1.2) * step(0.0, age);

    gl_FragColor = vec4(uColor, clamp(calm + drop * 0.7, 0.0, 1.0));
    #include <colorspace_fragment>
  }
`

/** Still water under the camera. `rippled` going true sends out a ring. */
export function Water({ y, rippled }: { y: number; rippled: boolean }) {
  const material = useRef<ShaderMaterial>(null)
  const was = useRef(rippled)
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uDrop: { value: -100 }, uColor: { value: new Color('#5f8fae') } }),
    [],
  )

  useFrame((_, delta) => {
    const u = material.current?.uniforms
    if (!u) return
    if (!prefersReducedMotion()) u.uTime.value += Math.min(delta, 0.05)
    if (rippled && !was.current) u.uDrop.value = u.uTime.value
    was.current = rippled
  })

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]}>
      <planeGeometry args={[14, 14]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
      />
    </mesh>
  )
}
