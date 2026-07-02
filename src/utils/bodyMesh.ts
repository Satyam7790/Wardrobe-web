import * as THREE from 'three'
import type { BodyMeasurements } from '../types'

// Default "average" proportions as ratios relative to height
const PROPORTIONS = {
  headHeight: 0.13,
  neckLength: 0.04,
  torsoLength: 0.30,
  upperLegLength: 0.24,
  lowerLegLength: 0.24,
  upperArmLength: 0.18,
  lowerArmLength: 0.14,
  shoulderWidthRatio: 0.25,   // fraction of height
  chestDepth: 0.10,           // fraction of height
  waistDepth: 0.085,
  hipDepth: 0.105,
}

export function createBodyGeometry(measurements: BodyMeasurements): THREE.BufferGeometry {
  const h = measurements.height / 100 // convert to meters for Three.js
  const bodyGroup = new THREE.Group()

  // NOTE: this material only exists so each part can be built as a THREE.Mesh
  // for merging below — the merge only carries over position/normal/uv, so this
  // material's color/properties never reach the screen. The actual rendered
  // material is set separately in AvatarModel.tsx.
  const segmentMat = new THREE.MeshPhysicalMaterial({
    color: 0xcbb89f,
    roughness: 0.55,
    metalness: 0,
    clearcoat: 0.15,
    clearcoatRoughness: 0.6,
    flatShading: false,
  })

  // Scale factors based on measurements relative to a "base" person (height 170cm, chest 90cm, etc.)
  // Note: height itself is already applied via `h` throughout, so no separate heightScale is needed here.
  const chestScale = measurements.chest / 90
  const waistScale = measurements.waist / 75
  const hipScale = measurements.hip / 95
  const shoulderScale = measurements.shoulderWidth / 42

  // Torso - create a custom geometry that flares at chest and hip, narrows at waist.
  // heightSegments must be >1 or the chest/waist control points below are never
  // actually sampled — with only 2 rings you just get a straight cone. 24 rings
  // gives a smooth, visible taper through shoulders -> chest -> waist -> hip.
  const torsoGeo = createTaperedCylinder(
    (0.18 * h) * shoulderScale,   // top radius (shoulders)
    (0.17 * h) * chestScale,       // chest radius
    (0.14 * h) * waistScale,       // waist radius
    (0.19 * h) * hipScale,         // bottom radius (hips)
    h * PROPORTIONS.torsoLength,   // height
    32, 24
  )
  const torso = new THREE.Mesh(torsoGeo, segmentMat)
  torso.position.y = h * (PROPORTIONS.lowerLegLength + PROPORTIONS.upperLegLength + PROPORTIONS.torsoLength / 2)
  bodyGroup.add(torso)

  // Head (simplified sphere)
  const headGeo = new THREE.SphereGeometry(h * 0.09, 24, 24)
  const head = new THREE.Mesh(headGeo, segmentMat)
  head.position.y = h * (PROPORTIONS.lowerLegLength + PROPORTIONS.upperLegLength + PROPORTIONS.torsoLength + PROPORTIONS.neckLength + PROPORTIONS.headHeight / 2)
  // Scale head based on height
  head.scale.y = 1.2
  bodyGroup.add(head)

  // Neck
  const neckGeo = new THREE.CylinderGeometry(h * 0.05, h * 0.055, h * PROPORTIONS.neckLength, 20)
  const neck = new THREE.Mesh(neckGeo, segmentMat)
  neck.position.y = h * (PROPORTIONS.lowerLegLength + PROPORTIONS.upperLegLength + PROPORTIONS.torsoLength + PROPORTIONS.neckLength / 2)
  bodyGroup.add(neck)

  const shoulderY = h * (PROPORTIONS.lowerLegLength + PROPORTIONS.upperLegLength + PROPORTIONS.torsoLength - PROPORTIONS.upperArmLength * 0.1)
  const elbowY = h * (PROPORTIONS.lowerLegLength + PROPORTIONS.upperLegLength + PROPORTIONS.torsoLength - PROPORTIONS.upperArmLength - PROPORTIONS.lowerArmLength / 2)
  const armX = (0.17 * h) * shoulderScale
  const upperArmRadius = h * 0.042 * Math.sqrt(chestScale)
  const lowerArmRadius = h * 0.033 * Math.sqrt(chestScale)

  // Small sphere "joint caps" at every limb connection point hide the hard flat
  // seam that two separately-capped cylinders would otherwise leave visible —
  // this is what makes separate mesh pieces read as one continuous limb.
  const addJoint = (x: number, y: number, z: number, radius: number) => {
    const jointGeo = new THREE.SphereGeometry(radius, 16, 16)
    const joint = new THREE.Mesh(jointGeo, segmentMat)
    joint.position.set(x, y, z)
    bodyGroup.add(joint)
  }

  // Left upper arm
  const upperArmGeo = new THREE.CylinderGeometry(upperArmRadius, upperArmRadius * 1.05, h * PROPORTIONS.upperArmLength, 20)
  const leftUpperArm = new THREE.Mesh(upperArmGeo, segmentMat)
  leftUpperArm.position.set(-armX, shoulderY, 0)
  bodyGroup.add(leftUpperArm)
  addJoint(-armX, shoulderY, 0, upperArmRadius * 1.05)

  // Right upper arm
  const rightUpperArm = new THREE.Mesh(upperArmGeo.clone(), segmentMat)
  rightUpperArm.position.set(armX, shoulderY, 0)
  bodyGroup.add(rightUpperArm)
  addJoint(armX, shoulderY, 0, upperArmRadius * 1.05)

  // Left lower arm
  const lowerArmGeo = new THREE.CylinderGeometry(lowerArmRadius, lowerArmRadius * 0.85, h * PROPORTIONS.lowerArmLength, 20)
  const leftLowerArm = new THREE.Mesh(lowerArmGeo, segmentMat)
  leftLowerArm.position.set(-armX, elbowY, 0)
  bodyGroup.add(leftLowerArm)
  addJoint(-armX, elbowY + h * PROPORTIONS.lowerArmLength / 2, 0, upperArmRadius)

  const rightLowerArm = new THREE.Mesh(lowerArmGeo.clone(), segmentMat)
  rightLowerArm.position.set(armX, elbowY, 0)
  bodyGroup.add(rightLowerArm)
  addJoint(armX, elbowY + h * PROPORTIONS.lowerArmLength / 2, 0, upperArmRadius)

  // Hand caps at wrists so arms don't end in a flat disc
  addJoint(-armX, elbowY - h * PROPORTIONS.lowerArmLength / 2, 0, lowerArmRadius * 0.85)
  addJoint(armX, elbowY - h * PROPORTIONS.lowerArmLength / 2, 0, lowerArmRadius * 0.85)

  const hipY = h * PROPORTIONS.lowerLegLength + h * PROPORTIONS.upperLegLength / 2
  const kneeY = h * PROPORTIONS.lowerLegLength
  const legX = 0.055 * h
  const thighTopRadius = h * 0.078 * Math.sqrt(hipScale)
  const thighBottomRadius = h * 0.062 * Math.sqrt(hipScale)
  const shinTopRadius = h * 0.057 * Math.sqrt(hipScale)
  const shinBottomRadius = h * 0.042

  // Left thigh
  const thighGeo = new THREE.CylinderGeometry(thighTopRadius, thighBottomRadius, h * PROPORTIONS.upperLegLength, 20)
  const leftThigh = new THREE.Mesh(thighGeo, segmentMat)
  leftThigh.position.set(-legX, hipY, 0)
  bodyGroup.add(leftThigh)
  addJoint(-legX, hipY + h * PROPORTIONS.upperLegLength / 2, 0, thighTopRadius)

  const rightThigh = new THREE.Mesh(thighGeo.clone(), segmentMat)
  rightThigh.position.set(legX, hipY, 0)
  bodyGroup.add(rightThigh)
  addJoint(legX, hipY + h * PROPORTIONS.upperLegLength / 2, 0, thighTopRadius)

  // Left shin
  const shinGeo = new THREE.CylinderGeometry(shinTopRadius, shinBottomRadius, h * PROPORTIONS.lowerLegLength, 20)
  const leftShin = new THREE.Mesh(shinGeo, segmentMat)
  leftShin.position.set(-legX, kneeY - h * PROPORTIONS.lowerLegLength / 2, 0)
  bodyGroup.add(leftShin)
  addJoint(-legX, kneeY, 0, thighBottomRadius)

  const rightShin = new THREE.Mesh(shinGeo.clone(), segmentMat)
  rightShin.position.set(legX, kneeY - h * PROPORTIONS.lowerLegLength / 2, 0)
  bodyGroup.add(rightShin)
  addJoint(legX, kneeY, 0, thighBottomRadius)

  // IMPORTANT: bodyGroup is never added to a rendered scene, so Three.js never
  // automatically computes matrixWorld for its children. Without this call every
  // child's matrixWorld stays at the identity matrix, so all body parts (torso,
  // head, arms, legs) get merged at the origin instead of their intended offsets
  // — that's what produces the "random low-poly blob" instead of a body shape.
  bodyGroup.updateMatrixWorld(true)

  // Merge all children into a single geometry
  const merged = mergeBufferGeometries(bodyGroup)
  merged.computeVertexNormals()
  return merged
}

function createTaperedCylinder(
  topRadius: number,
  chestRadius: number,
  waistRadius: number,
  bottomRadius: number,
  height: number,
  segments: number,
  heightSegments: number
): THREE.BufferGeometry {
  const positions: number[] = []
  const normals: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  // We create a custom profile with 4 control points: top, chest, waist, bottom
  const profileHeights = [0, 0.3, 0.6, 1]
  const profileRadii = [topRadius, chestRadius, waistRadius, bottomRadius]

  const hSegs = heightSegments
  const rSegs = segments

  for (let i = 0; i <= hSegs; i++) {
    const t = i / hSegs
    // Interpolate radius from profile, using smoothstep easing between control
    // points so the body curves through chest/waist/hip instead of kinking at
    // each one (a straight lerp reads as "faceted" even with many rings).
    let radius = 0
    for (let p = 0; p < profileHeights.length - 1; p++) {
      if (t >= profileHeights[p] && t <= profileHeights[p + 1]) {
        const localT = (t - profileHeights[p]) / (profileHeights[p + 1] - profileHeights[p])
        const eased = localT * localT * (3 - 2 * localT) // smoothstep
        radius = profileRadii[p] + (profileRadii[p + 1] - profileRadii[p]) * eased
        break
      }
    }
    if (t >= profileHeights[profileHeights.length - 1]) radius = profileRadii[profileHeights.length - 1]

    const y = (t - 0.5) * height

    for (let j = 0; j <= rSegs; j++) {
      const theta = (j / rSegs) * Math.PI * 2
      const x = radius * Math.cos(theta)
      const z = radius * Math.sin(theta)

      positions.push(x, y, z)
      normals.push(Math.cos(theta), 0, Math.sin(theta))
      uvs.push(j / rSegs, t)
    }
  }

  for (let i = 0; i < hSegs; i++) {
    for (let j = 0; j < rSegs; j++) {
      const a = i * (rSegs + 1) + j
      const b = a + rSegs + 1
      indices.push(a, b, a + 1)
      indices.push(b, b + 1, a + 1)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  return geo
}

function mergeBufferGeometries(group: THREE.Group): THREE.BufferGeometry {
  const geos: THREE.BufferGeometry[] = []
  group.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      const geo = (child as THREE.Mesh).geometry
      const matrix = (child as THREE.Mesh).matrixWorld
      const cloned = geo.clone()
      cloned.applyMatrix4(matrix)
      geos.push(cloned)
    }
  })

  if (geos.length === 0) return new THREE.BufferGeometry()

  // Merge using THREE.BufferGeometryUtils
  const totalVerts = geos.reduce((sum, g) => sum + g.getAttribute('position').count, 0)
  const hasNormal = geos[0].getAttribute('normal') !== undefined
  const hasUv = geos[0].getAttribute('uv') !== undefined

  const mergedPos = new Float32Array(totalVerts * 3)
  const mergedNorm = hasNormal ? new Float32Array(totalVerts * 3) : null
  const mergedUv = hasUv ? new Float32Array(totalVerts * 2) : null
  const mergedIdx: number[] = []

  let offset = 0

  for (const geo of geos) {
    const pos = geo.getAttribute('position') as THREE.BufferAttribute
    mergedPos.set(pos.array as Float32Array, offset * 3)

    if (mergedNorm) {
      const norm = geo.getAttribute('normal') as THREE.BufferAttribute
      if (norm) mergedNorm.set(norm.array as Float32Array, offset * 3)
    }
    if (mergedUv) {
      const uv = geo.getAttribute('uv') as THREE.BufferAttribute
      if (uv) mergedUv.set(uv.array as Float32Array, offset * 2)
    }    const idx = geo.getIndex()
      if (idx) {
        const arr = idx.array
        if (arr) {
          for (let i = 0; i < arr.length; i++) {
            mergedIdx.push((arr[i] as number) + offset)
          }
        }
      }

    offset += pos.count
  }

  const result = new THREE.BufferGeometry()
  result.setAttribute('position', new THREE.Float32BufferAttribute(mergedPos, 3))
  if (mergedNorm) result.setAttribute('normal', new THREE.Float32BufferAttribute(mergedNorm, 3))
  if (mergedUv) result.setAttribute('uv', new THREE.Float32BufferAttribute(mergedUv, 2))
  result.setIndex(mergedIdx)
  return result
}
