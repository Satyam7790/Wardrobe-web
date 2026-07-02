import type { BodyMeasurements, Garment, GarmentSize, FitDelta, FitReport, FitStatus } from '../types'

// How many cm of positive delta (garment > body) are "comfortable" per zone
const TOLERANCE_RANGES: Record<string, [number, number]> = {
  chest: [2, 8],         // 2-8cm positive is good for chest
  waist: [2, 6],         // 2-6cm positive is good for waist
  hip: [2, 7],           // 2-7cm positive is good for hip
  shoulderWidth: [0, 4], // 0-4cm positive is good for shoulders
  length: [-2, 4],       // length can be a bit short or a bit long
  sleeveLength: [-1, 3], // sleeves can be slightly short or slightly long
  inseam: [-2, 3],       // inseam tolerance
}

function computeFitStatus(deltaCm: number, tolerableRange: [number, number]): FitStatus {
  const [min, max] = tolerableRange
  if (deltaCm < min) return 'tight'
  if (deltaCm > max) return 'loose'
  return 'good'
}

function garmentHasSize(garment: Garment): boolean {
  return garment.sizes.length > 0
}

function getSizeMeasurements(garment: Garment, sizeLabel: string): GarmentSize | undefined {
  return garment.sizes.find(s => s.label === sizeLabel)
}

export function computeFitReport(
  measurements: BodyMeasurements,
  garment: Garment,
  sizeLabel: string
): FitReport | null {
  const size = getSizeMeasurements(garment, sizeLabel)
  if (!size) return null

  const deltas: FitDelta[] = []
  const zones: { zone: string; bodyCm: number; garmentCm: number; tolerableRange: [number, number] }[] = []

  // Build zone comparisons based on what the size chart provides
  if (size.chest > 0 && measurements.chest > 0) {
    zones.push({ zone: 'Chest', bodyCm: measurements.chest, garmentCm: size.chest, tolerableRange: TOLERANCE_RANGES.chest })
  }
  if (size.waist > 0 && measurements.waist > 0) {
    zones.push({ zone: 'Waist', bodyCm: measurements.waist, garmentCm: size.waist, tolerableRange: TOLERANCE_RANGES.waist })
  }
  if (size.hip > 0 && measurements.hip > 0) {
    zones.push({ zone: 'Hip', bodyCm: measurements.hip, garmentCm: size.hip, tolerableRange: TOLERANCE_RANGES.hip })
  }
  if (size.shoulderWidth > 0 && measurements.shoulderWidth > 0) {
    zones.push({ zone: 'Shoulders', bodyCm: measurements.shoulderWidth, garmentCm: size.shoulderWidth, tolerableRange: TOLERANCE_RANGES.shoulderWidth })
  }
  if (size.sleeveLength && measurements.armLength > 0) {
    zones.push({ zone: 'Sleeves', bodyCm: measurements.armLength, garmentCm: size.sleeveLength, tolerableRange: TOLERANCE_RANGES.sleeveLength })
  }
  if (size.inseam && measurements.inseam > 0) {
    zones.push({ zone: 'Inseam', bodyCm: measurements.inseam, garmentCm: size.inseam, tolerableRange: TOLERANCE_RANGES.inseam })
  }

  for (const z of zones) {
    const deltaCm = z.garmentCm - z.bodyCm
    deltas.push({
      zone: z.zone,
      bodyCm: z.bodyCm,
      garmentCm: z.garmentCm,
      deltaCm: Math.round(deltaCm * 10) / 10,
      status: computeFitStatus(deltaCm, z.tolerableRange),
      tolerableRange: z.tolerableRange,
    })
  }

  // Generate plain-language overall verdict
  const tightZones = deltas.filter(d => d.status === 'tight')
  const looseZones = deltas.filter(d => d.status === 'loose')

  let overallVerdict = ''
  if (tightZones.length === 0 && looseZones.length === 0) {
    overallVerdict = `✅ Excellent fit! Size ${sizeLabel} looks great across all measured zones.`
  } else if (tightZones.length > 0 && looseZones.length === 0) {
    const zoneNames = tightZones.map(z => z.zone.toLowerCase()).join(', ')
    overallVerdict = `⚠️ Tight in ${tightZones.length} area(s): ${zoneNames}. Consider sizing up for more comfort.`
  } else if (tightZones.length === 0 && looseZones.length > 0) {
    const zoneNames = looseZones.map(z => z.zone.toLowerCase()).join(', ')
    overallVerdict = `⚠️ Loose in ${looseZones.length} area(s): ${zoneNames}. Consider sizing down for a better fit.`
  } else {
    const tZones = tightZones.map(z => z.zone.toLowerCase()).join(', ')
    const lZones = looseZones.map(z => z.zone.toLowerCase()).join(', ')
    overallVerdict = `⚠️ Mixed fit: tight in ${tZones}, loose in ${lZones}. Try a different size or style.`
  }

  // Find the best size recommendation
  const bestSize = findBestSize(measurements, garment)
  let sizeRecommendation = ''
  if (bestSize && bestSize !== sizeLabel) {
    sizeRecommendation = `Based on your measurements, we recommend size ${bestSize} for the best overall fit.`
  } else if (bestSize) {
    sizeRecommendation = `Size ${sizeLabel} appears to be your best match based on your measurements.`
  } else {
    sizeRecommendation = 'Review the per-zone details below to find your ideal fit.'
  }

  return {
    garmentName: garment.name,
    selectedSize: sizeLabel,
    deltas,
    overallVerdict,
    sizeRecommendation,
    recommendedSize: bestSize || sizeLabel,
  }
}

export function findBestSize(measurements: BodyMeasurements, garment: Garment): string | null {
  if (!garmentHasSize(garment)) return null

  let bestSize: string | null = null
  let bestScore = Infinity

  for (const size of garment.sizes) {
    let score = 0
    let zonesCompared = 0

    const compare = (bodyVal: number, garmentVal: number, tolerableRange: [number, number]) => {
      if (bodyVal > 0 && garmentVal > 0) {
        const delta = garmentVal - bodyVal
        const [min, max] = tolerableRange
        // Score is how far outside the tolerable range
        if (delta < min) score += (min - delta) * 2  // Tight is penalized more
        else if (delta > max) score += (delta - max)
        zonesCompared++
      }
    }

    compare(measurements.chest, size.chest, TOLERANCE_RANGES.chest)
    compare(measurements.waist, size.waist, TOLERANCE_RANGES.waist)
    compare(measurements.hip, size.hip, TOLERANCE_RANGES.hip)
    compare(measurements.shoulderWidth, size.shoulderWidth, TOLERANCE_RANGES.shoulderWidth)
    if (size.sleeveLength) compare(measurements.armLength, size.sleeveLength, TOLERANCE_RANGES.sleeveLength)
    if (size.inseam) compare(measurements.inseam, size.inseam, TOLERANCE_RANGES.inseam)

    if (zonesCompared > 0 && score < bestScore) {
      bestScore = score
      bestSize = size.label
    }
  }

  return bestSize
}

export function getFitColor(delta: number, tolerableRange: [number, number]): string {
  const [min, max] = tolerableRange
  if (delta < min) {
    // Tight: red intensity based on how tight
    const severity = Math.min(Math.abs(delta - min) / 5, 1)
    return `rgba(239, 68, 68, ${severity * 0.5 + 0.3})`  // red
  } else if (delta > max) {
    // Loose: blue intensity based on how loose
    const severity = Math.min(Math.abs(delta - max) / 5, 1)
    return `rgba(59, 130, 246, ${severity * 0.5 + 0.3})`  // blue
  } else {
    // Good: subtle green
    return 'rgba(34, 197, 94, 0.15)'  // green
  }
}
