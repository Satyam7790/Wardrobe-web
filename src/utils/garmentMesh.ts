import * as THREE from 'three'
import type { BodyMeasurements, FitDelta, GarmentCategory } from '../types'

export interface GarmentMeshConfig {
  category: GarmentCategory
  measurements: BodyMeasurements
  fitDeltas: FitDelta[]
  showHeatmap: boolean
  height: number
}

export function createGarmentGeometry(config: GarmentMeshConfig): THREE.BufferGeometry {
  const { category, measurements, height } = config
  const h = height / 100

  const chestScale = measurements.chest / 90
  const waistScale = measurements.waist / 75
  const hipScale = measurements.hip / 95
  const shoulderScale = measurements.shoulderWidth / 42

  const group = new THREE.Group()

  switch (category) {
    case 'top':
      createTShirtMesh(group, h, chestScale, waistScale, shoulderScale)
      break
    case 'bottom':
      createJeansMesh(group, h, waistScale, hipScale)
      break
    case 'dress':
      createDressMesh(group, h, chestScale, hipScale, shoulderScale)
      break
    case 'outerwear':
      createJacketMesh(group, h, chestScale, hipScale, shoulderScale)
      break
    default:
      createTShirtMesh(group, h, chestScale, waistScale, shoulderScale)
  }

  // Same fix as bodyMesh.ts: this group is never added to a rendered scene, so
  // matrixWorld is never auto-computed for its children. Without this, every
  // garment part (torso, sleeves, collar, hem) merges at the origin instead of
  // its real offset, producing an overlapping low-poly blob instead of a garment.
  group.updateMatrixWorld(true)

  const geo = mergeGroupGeometry(group)
  geo.computeVertexNormals()

  // Apply heatmap vertex colors if needed
  if (config.showHeatmap && config.fitDeltas.length > 0) {
    applyHeatmapColors(geo, config.fitDeltas)
  }

  return geo
}

function createTShirtMesh(group: THREE.Group, h: number, chestScale: number, waistScale: number, shoulderScale: number) {
  // Torso part of t-shirt (slightly larger than body)
  const torsoGeo = new THREE.CylinderGeometry(
    0.19 * h * shoulderScale,
    0.20 * h * Math.max(chestScale, waistScale),
    h * 0.30,
    32,
    1,
    true  // open-ended
  )
  const torsoMat = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    roughness: 0.8,
    side: THREE.DoubleSide,
  })
  const torso = new THREE.Mesh(torsoGeo, torsoMat)
  torso.position.y = h * 0.50
  group.add(torso)

  // Collar/neckline (simple ring)
  const collarGeo = new THREE.TorusGeometry(h * 0.06, h * 0.015, 14, 28)
  const collarMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.8 })
  const collar = new THREE.Mesh(collarGeo, collarMat)
  collar.position.y = h * 0.655
  collar.scale.x = shoulderScale
  group.add(collar)

  // Left sleeve
  const sleeveGeo = new THREE.CylinderGeometry(
    0.07 * h * chestScale,
    0.06 * h * chestScale,
    h * 0.10,
    28,
    1,
    true
  )
  const sleeveMat = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    roughness: 0.8,
    side: THREE.DoubleSide,
  })
  const leftSleeve = new THREE.Mesh(sleeveGeo, sleeveMat)
  leftSleeve.position.set(-0.18 * h * shoulderScale, h * 0.58, 0)
  leftSleeve.rotation.z = 0.3
  group.add(leftSleeve)

  const rightSleeve = new THREE.Mesh(sleeveGeo.clone(), sleeveMat)
  rightSleeve.position.set(0.18 * h * shoulderScale, h * 0.58, 0)
  rightSleeve.rotation.z = -0.3
  group.add(rightSleeve)

  // Hem at bottom
  const hemGeo = new THREE.TorusGeometry(0.20 * h * Math.max(chestScale, waistScale), h * 0.01, 14, 32)
  const hemMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.8 })
  const hem = new THREE.Mesh(hemGeo, hemMat)
  hem.position.y = h * 0.35
  hem.scale.x = 1.05
  hem.scale.z = 1.05
  group.add(hem)
}

function createJeansMesh(group: THREE.Group, h: number, waistScale: number, hipScale: number) {
  // Waistband
  const waistGeo = new THREE.TorusGeometry(0.15 * h * waistScale, h * 0.015, 14, 32)
  const waistMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.9 })
  const waistband = new THREE.Mesh(waistGeo, waistMat)
  waistband.position.y = h * 0.36
  group.add(waistband)

  // Hip/torso part (extends from waist down to upper thigh)
  const hipGeo = new THREE.CylinderGeometry(
    0.16 * h * waistScale,
    0.18 * h * hipScale,
    h * 0.12,
    32,
    1,
    true
  )
  const hipMat = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    roughness: 0.85,
    side: THREE.DoubleSide,
  })
  const hipSection = new THREE.Mesh(hipGeo, hipMat)
  hipSection.position.y = h * 0.30
  group.add(hipSection)

  // Left leg
  const legGeo = new THREE.CylinderGeometry(
    0.08 * h * hipScale,
    0.06 * h * hipScale,
    h * 0.38,
    28,
    1,
    true
  )
  const legMat = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    roughness: 0.85,
    side: THREE.DoubleSide,
  })
  const leftLeg = new THREE.Mesh(legGeo, legMat)
  leftLeg.position.set(-0.055 * h, h * 0.15, 0)
  group.add(leftLeg)

  const rightLeg = new THREE.Mesh(legGeo.clone(), legMat)
  rightLeg.position.set(0.055 * h, h * 0.15, 0)
  group.add(rightLeg)

  // Bottom cuffs
  const cuffGeo = new THREE.TorusGeometry(0.06 * h * hipScale, h * 0.008, 12, 24)
  const cuffMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.9 })
  const leftCuff = new THREE.Mesh(cuffGeo, cuffMat)
  leftCuff.position.set(-0.055 * h, h * 0.01, 0)
  group.add(leftCuff)
  const rightCuff = new THREE.Mesh(cuffGeo, cuffMat)
  rightCuff.position.set(0.055 * h, h * 0.01, 0)
  group.add(rightCuff)
}

function createDressMesh(group: THREE.Group, h: number, chestScale: number, hipScale: number, shoulderScale: number) {
  // A-line dress: wider at bottom than top
  const dressGeo = new THREE.CylinderGeometry(
    0.18 * h * shoulderScale,
    0.28 * h * hipScale,
    h * 0.50,
    32,
    1,
    true
  )
  const dressMat = new THREE.MeshStandardMaterial({
    color: 0xec4899,
    roughness: 0.7,
    side: THREE.DoubleSide,
  })
  const dress = new THREE.Mesh(dressGeo, dressMat)
  dress.position.y = h * 0.38
  group.add(dress)

  // Neckline
  const neckGeo = new THREE.TorusGeometry(0.07 * h, h * 0.012, 14, 28)
  const neckMat = new THREE.MeshStandardMaterial({ color: 0xdb2777, roughness: 0.7 })
  const neckline = new THREE.Mesh(neckGeo, neckMat)
  neckline.position.y = h * 0.63
  neckline.scale.x = shoulderScale
  group.add(neckline)

  // Hem
  const hemGeo = new THREE.TorusGeometry(0.28 * h * hipScale, h * 0.01, 14, 32)
  const hemMat = new THREE.MeshStandardMaterial({ color: 0xdb2777, roughness: 0.7 })
  const hem = new THREE.Mesh(hemGeo, hemMat)
  hem.position.y = h * 0.13
  group.add(hem)

  // Sleeves (short)
  const sleeveGeo = new THREE.CylinderGeometry(0.06 * h * chestScale, 0.055 * h * chestScale, h * 0.06, 24, 1, true)
  const sleeveMat = new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.7, side: THREE.DoubleSide })
  const ls = new THREE.Mesh(sleeveGeo, sleeveMat)
  ls.position.set(-0.17 * h * shoulderScale, h * 0.58, 0)
  ls.rotation.z = 0.2
  group.add(ls)
  const rs = new THREE.Mesh(sleeveGeo.clone(), sleeveMat)
  rs.position.set(0.17 * h * shoulderScale, h * 0.58, 0)
  rs.rotation.z = -0.2
  group.add(rs)
}

function createJacketMesh(group: THREE.Group, h: number, chestScale: number, hipScale: number, shoulderScale: number) {
  // Jacket body (slightly larger than t-shirt, more structured)
  const jacketGeo = new THREE.CylinderGeometry(
    0.20 * h * shoulderScale,
    0.22 * h * Math.max(chestScale, hipScale),
    h * 0.28,
    32,
    1,
    true
  )
  const jacketMat = new THREE.MeshStandardMaterial({
    color: 0x4a5568,
    roughness: 0.5,
    metalness: 0.1,
    side: THREE.DoubleSide,
  })
  const jacket = new THREE.Mesh(jacketGeo, jacketMat)
  jacket.position.y = h * 0.50
  group.add(jacket)

  // Collar
  const collarGeo = new THREE.TorusGeometry(0.07 * h, h * 0.02, 14, 28)
  const collarMat = new THREE.MeshStandardMaterial({ color: 0x2d3748, roughness: 0.5 })
  const collar = new THREE.Mesh(collarGeo, collarMat)
  collar.position.y = h * 0.64
  collar.scale.x = shoulderScale * 1.1
  group.add(collar)

  // Sleeves
  const sleeveGeo = new THREE.CylinderGeometry(0.08 * h * chestScale, 0.07 * h * chestScale, h * 0.14, 28, 1, true)
  const sleeveMat = new THREE.MeshStandardMaterial({ color: 0x4a5568, roughness: 0.5, side: THREE.DoubleSide })
  const ls = new THREE.Mesh(sleeveGeo, sleeveMat)
  ls.position.set(-0.19 * h * shoulderScale, h * 0.55, 0)
  ls.rotation.z = 0.25
  group.add(ls)
  const rs = new THREE.Mesh(sleeveGeo.clone(), sleeveMat)
  rs.position.set(0.19 * h * shoulderScale, h * 0.55, 0)
  rs.rotation.z = -0.25
  group.add(rs)
}

function mergeGroupGeometry(group: THREE.Group): THREE.BufferGeometry {
  const geos: THREE.BufferGeometry[] = []
  group.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      const mesh = child as THREE.Mesh
      const geo = mesh.geometry.clone()
      geo.applyMatrix4(mesh.matrixWorld)
      geos.push(geo)
    }
  })

  if (geos.length === 0) return new THREE.BufferGeometry()

  const totalVerts = geos.reduce((sum, g) => sum + g.getAttribute('position').count, 0)
  const mergedPos = new Float32Array(totalVerts * 3)
  const mergedIdx: number[] = []

  let offset = 0
  for (const geo of geos) {
    const pos = geo.getAttribute('position') as THREE.BufferAttribute
    mergedPos.set(pos.array as Float32Array, offset * 3)

    const idx = geo.getIndex()
    if (idx) {
      const arr = idx.array
      for (let i = 0; i < arr.length; i++) {
        mergedIdx.push((arr[i] as number) + offset)
      }
    }
    offset += pos.count
  }

  const result = new THREE.BufferGeometry()
  result.setAttribute('position', new THREE.Float32BufferAttribute(mergedPos, 3))
  result.setIndex(mergedIdx)
  return result
}

function applyHeatmapColors(geo: THREE.BufferGeometry, deltas: FitDelta[]) {
  const pos = geo.getAttribute('position')
  if (!pos) return

  const colors = new Float32Array(pos.count * 3)
  const vertCount = pos.count

  // For each zone, assign colors to different vertical regions of the mesh
  for (let i = 0; i < vertCount; i++) {
    const y = pos.getY(i)
    const x = Math.abs(pos.getX(i))
    const z = Math.abs(pos.getZ(i))

    let r = 0.2, g = 0.8, b = 0.2  // default green (good)

    for (const delta of deltas) {
      const severity = Math.min(Math.abs(delta.deltaCm) / 5, 1)

      if (delta.zone === 'Chest' && y > 0.5 && y < 0.7) {
        if (delta.status === 'tight') { r = 0.9 + severity * 0.1; g = 0.2; b = 0.2 }
        else if (delta.status === 'loose') { r = 0.2; g = 0.3; b = 0.9 + severity * 0.1 }
      } else if (delta.zone === 'Waist' && y > 0.35 && y < 0.5) {
        if (delta.status === 'tight') { r = 0.9 + severity * 0.1; g = 0.2; b = 0.2 }
        else if (delta.status === 'loose') { r = 0.2; g = 0.3; b = 0.9 + severity * 0.1 }
      } else if (delta.zone === 'Hip' && y > 0.25 && y < 0.38) {
        if (delta.status === 'tight') { r = 0.9 + severity * 0.1; g = 0.2; b = 0.2 }
        else if (delta.status === 'loose') { r = 0.2; g = 0.3; b = 0.9 + severity * 0.1 }
      } else if (delta.zone === 'Shoulders' && y > 0.6 && (x > 0.15 || z > 0.15)) {
        if (delta.status === 'tight') { r = 0.9 + severity * 0.1; g = 0.2; b = 0.2 }
        else if (delta.status === 'loose') { r = 0.2; g = 0.3; b = 0.9 + severity * 0.1 }
      } else if (delta.zone === 'Sleeves' && x > 0.16) {
        if (delta.status === 'tight') { r = 0.9 + severity * 0.1; g = 0.2; b = 0.2 }
        else if (delta.status === 'loose') { r = 0.2; g = 0.3; b = 0.9 + severity * 0.1 }
      } else if (delta.zone === 'Inseam' && y < 0.25) {
        if (delta.status === 'tight') { r = 0.9 + severity * 0.1; g = 0.2; b = 0.2 }
        else if (delta.status === 'loose') { r = 0.2; g = 0.3; b = 0.9 + severity * 0.1 }
      }
    }

    colors[i * 3] = r
    colors[i * 3 + 1] = g
    colors[i * 3 + 2] = b
  }

  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
}
