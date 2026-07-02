import { useMemo, useRef, useEffect } from 'react'
import * as THREE from 'three'
import type { BodyMeasurements, Garment, FitDelta } from '../../types'
import { createGarmentGeometry } from '../../utils/garmentMesh'

interface Props {
  measurements: BodyMeasurements
  garment: Garment
  selectedSize: string
  fitDeltas: FitDelta[]
  showHeatmap: boolean
}

export function GarmentModel({ measurements, garment, showHeatmap, fitDeltas }: Props) {
  const meshRef = useRef<THREE.Mesh>(null)

  // Create geometry with or without heatmap vertex colors based on showHeatmap
  const geometry = useMemo(() => {
    const geo = createGarmentGeometry({
      category: garment.category,
      measurements,
      fitDeltas,
      showHeatmap,
      height: measurements.height,
    })
    return geo
  }, [measurements, garment.category, showHeatmap, fitDeltas])

  // Material changes based on heatmap toggle
  const material = useMemo(() => {
    const colors: Record<string, number> = {
      top: 0x3b82f6,
      bottom: 0x2563eb,
      dress: 0xec4899,
      outerwear: 0x4a5568,
    }

    return new THREE.MeshPhysicalMaterial({
      roughness: 0.85,
      metalness: 0,
      sheen: 1,
      sheenRoughness: 0.7,
      sheenColor: new THREE.Color(0xffffff),
      clearcoat: 0,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.96,
      depthWrite: true,
      vertexColors: showHeatmap,
      color: new THREE.Color(colors[garment.category] || 0x3b82f6),
    })
  }, [showHeatmap, garment.category])

  // Dispose previous geometry on unmount
  useEffect(() => {
    return () => {
      geometry.dispose()
    }
  }, [geometry])

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      material={material}
      position={[0, 0, 0]}
    />
  )
}
