import { useRef, useEffect } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { OrbitControls, ContactShadows } from '@react-three/drei'
import * as THREE from 'three'
import { AvatarModel } from './AvatarModel'
import { GarmentModel } from './GarmentModel'
import { PresetCameraButtons } from './PresetCameraButtons'
import { useStore } from '../../store/useStore'

// Previous distances (~1.8 units) combined with a narrow 30° FOV cropped the
// avatar at the torso/neck — a ~1.7m-tall figure needs roughly 3x that distance
// to fit in frame with headroom. Target is also raised from knee-height (0.5)
// to mid-torso (0.85) so the figure is centered vertically instead of looking
// up at it.
const CAMERA_PRESETS: Record<string, THREE.Vector3> = {
  front: new THREE.Vector3(0, 1.0, 3.0),
  back: new THREE.Vector3(0, 1.0, -3.0),
  left: new THREE.Vector3(-3.0, 1.0, 0),
  right: new THREE.Vector3(3.0, 1.0, 0),
  threeQuarter: new THREE.Vector3(2.2, 1.1, 2.2),
}
const VIEW_TARGET = new THREE.Vector3(0, 0.85, 0)

function CameraController() {
  const { camera } = useThree()
  const viewerAngle = useStore((s) => s.viewerAngle)
  const controlsRef = useRef<any>(null)
  const animFrameRef = useRef<number>(0)
  const isAnimatingRef = useRef(false)

  // Smoothly animate to preset position when angle changes
  useEffect(() => {
    if (viewerAngle === 'free' || !CAMERA_PRESETS[viewerAngle]) return

    const targetPos = CAMERA_PRESETS[viewerAngle]
    const startPos = camera.position.clone()
    const startTime = performance.now()
    const duration = 500 // ms

    isAnimatingRef.current = true

    function animate(time: number) {
      const elapsed = time - startTime
      const t = Math.min(elapsed / duration, 1)
      const ease = 1 - Math.pow(1 - t, 3)

      camera.position.lerpVectors(startPos, targetPos, ease)
      camera.lookAt(VIEW_TARGET)

      if (controlsRef.current) {
        controlsRef.current.target.copy(VIEW_TARGET)
        controlsRef.current.update()
      }

      if (t < 1) {
        animFrameRef.current = requestAnimationFrame(animate)
      } else {
        isAnimatingRef.current = false
      }
    }

    animFrameRef.current = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(animFrameRef.current)
      isAnimatingRef.current = false
    }
  }, [viewerAngle, camera])

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={true}
      enableZoom={true}
      enableRotate={true}
      minDistance={1.2}
      maxDistance={6}
      target={[0, 0.85, 0]}
      onChange={() => {
        if (isAnimatingRef.current) return // suppress during animation
        const store = useStore.getState()
        if (store.viewerAngle !== 'free') {
          store.setViewerAngle('free')
        }
      }}
    />
  )
}

export function Viewer3D() {
  return (
    <div className="relative w-full h-full min-h-[500px] bg-gray-100 dark:bg-gray-900 rounded-xl overflow-hidden">
      <Canvas
        camera={{ position: [0, 1.0, 3.0], fov: 38, near: 0.01, far: 20 }}
        gl={{ antialias: true }}
        shadows
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 5, 5]} intensity={0.8} castShadow />
        <directionalLight position={[-3, 3, -3]} intensity={0.3} />
        <hemisphereLight args={[0x8a9ba5, 0x444444, 0.4]} />

        <SceneContent />

        <CameraController />
      </Canvas>

      <PresetCameraButtons />
    </div>
  )
}

function SceneContent() {
  const avatar = useStore((s) => s.avatar)
  const selectedGarment = useStore((s) => s.selectedGarment)
  const selectedSize = useStore((s) => s.selectedSize)
  const showHeatmap = useStore((s) => s.showHeatmap)
  const fitReport = useStore((s) => s.fitReport)

  if (!avatar.measurements) return null

  return (
    <>
      <AvatarModel measurements={avatar.measurements} />

      {selectedGarment && fitReport && (
        <GarmentModel
          measurements={avatar.measurements}
          garment={selectedGarment}
          selectedSize={selectedSize}
          fitDeltas={fitReport.deltas}
          showHeatmap={showHeatmap}
        />
      )}

      {/* Soft blurred shadow under the feet — without this the avatar looks
          like it's floating rather than standing on a surface. */}
      <ContactShadows position={[0, 0, 0]} opacity={0.5} scale={2.5} blur={2.5} far={1.2} />
    </>
  )
}
