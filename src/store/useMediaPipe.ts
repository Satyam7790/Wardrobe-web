import { useState, useCallback } from 'react'
import type { EstimatedMeasurements } from '../types'

// MediaPipe Pose Landmarker integration for browser-based pose estimation
// This detects 33 body landmarks from a photo and estimates body proportions

interface Landmark {
  x: number
  y: number
  z: number
  visibility?: number
}

// Key landmark indices from MediaPipe Pose
const LANDMARK = {
  NOSE: 0,
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_HIP: 23,
  RIGHT_HIP: 24,
  LEFT_KNEE: 25,
  RIGHT_KNEE: 26,
  LEFT_ANKLE: 27,
  RIGHT_ANKLE: 28,
  LEFT_EAR: 7,
  RIGHT_EAR: 8,
  LEFT_WRIST: 15,
  RIGHT_WRIST: 16,
  LEFT_ELBOW: 13,
  RIGHT_ELBOW: 14,
} as const

export function useMediaPipe() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const detectPose = useCallback(async (imageElement: HTMLImageElement, userHeightCm: number) => {
    setLoading(true)
    setError(null)

    try {
      // Dynamic import of MediaPipe tasks-vision
      const { PoseLandmarker, FilesetResolver } = await import('@mediapipe/tasks-vision')

      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm'
      )

      const poseLandmarker = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task',
          delegate: 'GPU',
        },
        runningMode: 'IMAGE',
        numPoses: 1,
        minPoseDetectionConfidence: 0.5,
        minPosePresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      })

      const result = poseLandmarker.detect(imageElement)
      poseLandmarker.close()

      if (!result.landmarks || result.landmarks.length === 0) {
        setError('No pose detected. Try a photo with a clear front view of your body.')
        setLoading(false)
        return null
      }

      const landmarks: Landmark[] = (result.landmarks[0] as { x: number; y: number; z: number; visibility?: number }[]).map(l => ({
        x: l.x,
        y: l.y,
        z: l.z,
        visibility: l.visibility,
      }))

      return estimateBodyMeasurements(landmarks, userHeightCm)
    } catch (e) {
      console.error('MediaPipe error:', e)
      setError('Could not process the photo. Please try again or use manual measurements.')
      setLoading(false)
      return null
    }
  }, [])

  return { detectPose, loading, error }
}

function estimateBodyMeasurements(landmarks: Landmark[], userHeightCm: number): EstimatedMeasurements | null {
  const ls = landmarks[LANDMARK.LEFT_SHOULDER]
  const rs = landmarks[LANDMARK.RIGHT_SHOULDER]
  const lh = landmarks[LANDMARK.LEFT_HIP]
  const rh = landmarks[LANDMARK.RIGHT_HIP]
  const la = landmarks[LANDMARK.LEFT_ANKLE]
  const ra = landmarks[LANDMARK.RIGHT_ANKLE]
  const lw = landmarks[LANDMARK.LEFT_WRIST]
  const rw = landmarks[LANDMARK.RIGHT_WRIST]
  const le = landmarks[LANDMARK.LEFT_ELBOW]
  const re = landmarks[LANDMARK.RIGHT_ELBOW]

  if (!ls || !rs || !lh || !rh) {
    return null
  }

  const pixelDist = (a: Landmark, b: Landmark) =>
    Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2)

  const shoulderMidY = (ls.y + rs.y) / 2
  const ankleY = (la.y + ra.y) / 2

  const shoulderToAnklePixels = Math.abs(shoulderMidY - ankleY)
  const totalHeightPixels = shoulderToAnklePixels / 0.7
  const pixelsPerCm = totalHeightPixels / userHeightCm

  const shoulderPixels = pixelDist(ls, rs)
  const shoulderWidth = shoulderPixels / pixelsPerCm

  const hipPixels = pixelDist(lh, rh)
  const hipWidth = hipPixels / pixelsPerCm

  const hipMid = { x: (lh.x + rh.x) / 2, y: (lh.y + rh.y) / 2, z: (lh.z + rh.z) / 2 }
  const ankleMid = { x: (la.x + ra.x) / 2, y: (la.y + ra.y) / 2, z: (la.z + ra.z) / 2 }
  const inseamPixels = pixelDist(hipMid, ankleMid) * 0.9
  const inseam = inseamPixels / pixelsPerCm

  const armPixels = (pixelDist(ls, le) + pixelDist(le, lw) + pixelDist(rs, re) + pixelDist(re, rw)) / 2
  const armLength = armPixels / pixelsPerCm

  // Chest/waist/hip/neck are approximate from photo — wide confidence margins
  const chest = shoulderWidth * 0.9 + 10
  const waist = hipWidth * 0.85 + 5
  const hip = hipWidth * 1.2 + 8
  const neckCircumference = shoulderWidth * 0.3 + 5

  // Photo estimation is inherently approximate — show ± confidence ranges
  return {
    height: { value: userHeightCm, confidence: 1 }, // user-entered, exact
    chest: { value: Math.round(chest), confidence: Math.round(chest * 0.08) },
    waist: { value: Math.round(waist), confidence: Math.round(waist * 0.08) },
    hip: { value: Math.round(hip), confidence: Math.round(hip * 0.08) },
    shoulderWidth: { value: Math.round(shoulderWidth), confidence: Math.round(shoulderWidth * 0.06) },
    armLength: { value: Math.round(armLength), confidence: Math.round(armLength * 0.07) },
    inseam: { value: Math.round(inseam), confidence: Math.round(inseam * 0.07) },
    neckCircumference: { value: Math.round(neckCircumference), confidence: Math.round(neckCircumference * 0.08) },
  }
}
