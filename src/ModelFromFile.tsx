import { useMemo } from 'react'
import { Center, useGLTF } from '@react-three/drei'
import { Box3, Vector3 } from 'three'

/** Fits any model to about 2.5 units wide, the same size as the placeholder. */
const TARGET_SIZE = 2.5

export function ModelFromFile({ url }: { url: string }) {
  const { scene } = useGLTF(url)

  const scale = useMemo(() => {
    const size = new Box3().setFromObject(scene).getSize(new Vector3())
    const largest = Math.max(size.x, size.y, size.z) || 1
    return TARGET_SIZE / largest
  }, [scene])

  return (
    <Center>
      <primitive object={scene} scale={scale} />
    </Center>
  )
}
