import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { BodyMeasurements } from '../../types'
import { createBodyGeometry } from '../../utils/bodyMesh'

interface Props {
  measurements: BodyMeasurements
}

export function AvatarModel({ measurements }: Props) {
  const meshRef = useRef<THREE.Mesh>(null)

  const geometry = useMemo(() => {
    return createBodyGeometry(measurements)
  }, [measurements])

  const material = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: 0xcbb89f,
    roughness: 0.55,
    metalness: 0,
    clearcoat: 0.15,
    clearcoatRoughness: 0.6,
    flatShading: false,
    side: THREE.DoubleSide,
  }), [])

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      material={material}
      position={[0, 0, 0]}
      castShadow
    />
  )
}
