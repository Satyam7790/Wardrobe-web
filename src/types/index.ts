export interface BodyMeasurements {
  height: number       // cm
  weight: number       // kg
  gender: 'male' | 'female' | 'neutral'
  chest: number        // cm
  waist: number        // cm
  hip: number          // cm
  shoulderWidth: number // cm
  armLength: number    // cm
  inseam: number       // cm
  neckCircumference: number // cm
}

export interface MeasurementEstimate {
  value: number
  confidence: number   // ±cm
}

export interface EstimatedMeasurements {
  height: MeasurementEstimate
  chest: MeasurementEstimate
  waist: MeasurementEstimate
  hip: MeasurementEstimate
  shoulderWidth: MeasurementEstimate
  armLength: MeasurementEstimate
  inseam: MeasurementEstimate
  neckCircumference: MeasurementEstimate
}

export type GarmentCategory = 'top' | 'bottom' | 'dress' | 'outerwear'

export interface GarmentSize {
  label: string          // "S", "M", "L", etc.
  chest: number          // cm
  waist: number          // cm
  hip: number            // cm
  shoulderWidth: number  // cm
  length: number         // cm
  sleeveLength?: number  // cm (tops)
  inseam?: number        // cm (bottoms)
}

export interface Garment {
  id: string
  name: string
  category: GarmentCategory
  imageUrl: string       // thumbnail
  sizes: GarmentSize[]
  description?: string
  brand?: string
  source?: 'catalog' | 'link' | 'upload'
  sourceUrl?: string
}

export type FitStatus = 'good' | 'tight' | 'loose'

export interface FitDelta {
  zone: string
  bodyCm: number
  garmentCm: number
  deltaCm: number        // positive = garment larger (loose), negative = garment smaller (tight)
  status: FitStatus
  tolerableRange: [number, number]  // [min, max] delta for "good" fit
}

export interface FitReport {
  garmentName: string
  selectedSize: string
  deltas: FitDelta[]
  overallVerdict: string
  sizeRecommendation: string
  recommendedSize: string
}

export type AvatarSource = 'photo' | 'manual'

export interface AvatarState {
  source: AvatarSource | null
  measurements: BodyMeasurements | null
  estimatedMeasurements: EstimatedMeasurements | null
  rawPhoto: string | null  // data URL, not stored permanently
}

export interface AppState {
  avatar: AvatarState
  selectedGarment: Garment | null
  selectedSize: string
  showHeatmap: boolean
  darkMode: boolean
  viewerAngle: 'front' | 'back' | 'left' | 'right' | 'threeQuarter' | 'free'
}
