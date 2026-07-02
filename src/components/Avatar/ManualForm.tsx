import { useState } from 'react'
import type { BodyMeasurements } from '../../types'

interface Props {
  initialMeasurements?: BodyMeasurements | null
  onComplete: (measurements: BodyMeasurements) => void
}

const defaultMeasurements: BodyMeasurements = {
  height: 170,
  weight: 70,
  gender: 'neutral',
  chest: 90,
  waist: 75,
  hip: 95,
  shoulderWidth: 42,
  armLength: 58,
  inseam: 78,
  neckCircumference: 37,
}

const fields: { key: keyof BodyMeasurements; label: string; unit: string; min: number; max: number; step?: number; description: string; genderSpecific?: 'male' | 'female' }[] = [
  { key: 'height', label: 'Height', unit: 'cm', min: 120, max: 250, description: 'Stand straight against a wall, measure from floor to top of head' },
  { key: 'weight', label: 'Weight', unit: 'kg', min: 30, max: 250, step: 0.5, description: 'Your body weight' },
  { key: 'chest', label: 'Chest / Bust', unit: 'cm', min: 60, max: 160, description: 'Measure around the fullest part of your chest, under the armpits' },
  { key: 'waist', label: 'Waist', unit: 'cm', min: 50, max: 150, description: 'Measure around your natural waistline, above the belly button' },
  { key: 'hip', label: 'Hip', unit: 'cm', min: 60, max: 170, description: 'Measure around the fullest part of your hips, about 20cm below waist' },
  { key: 'shoulderWidth', label: 'Shoulder Width', unit: 'cm', min: 30, max: 65, description: 'Measure from the edge of one shoulder to the other, across the back' },
  { key: 'armLength', label: 'Arm Length', unit: 'cm', min: 40, max: 80, description: 'From the tip of your shoulder to your wrist bone, arm slightly bent' },
  { key: 'inseam', label: 'Inseam', unit: 'cm', min: 50, max: 110, description: 'From the crotch seam to the bottom of the ankle, along the inner leg' },
  { key: 'neckCircumference', label: 'Neck', unit: 'cm', min: 25, max: 55, description: 'Measure around the base of your neck where a collar would sit' },
]

export function ManualForm({ initialMeasurements, onComplete }: Props) {
  const [measurements, setMeasurements] = useState<BodyMeasurements>(
    initialMeasurements || defaultMeasurements
  )

  const updateField = (key: keyof BodyMeasurements, value: number | string) => {
    setMeasurements((prev) => ({
      ...prev,
      [key]: key === 'gender' ? value : Number(value),
    }))
  }

  const isValid = measurements.height >= 120 && measurements.chest >= 50 && measurements.waist >= 50

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <div className="flex-1">
          <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Enter Your Measurements</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            For the most accurate fit, use a measuring tape and follow the guide.
          </p>
        </div>
        {/* Gender selector */}
        <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
          {(['neutral', 'male', 'female'] as const).map((g) => (
            <button
              key={g}
              onClick={() => updateField('gender', g)}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all capitalize ${
                measurements.gender === g
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
              }`}
            >
              {g === 'neutral' ? 'Unisex' : g}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {fields.map((field) => {
          const value = measurements[field.key] as number
          return (
            <div key={field.key} className="group relative">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {field.label}
                <span className="text-xs text-gray-400 ml-1">({field.unit})</span>
              </label>
              <input
                type="number"
                min={field.min}
                max={field.max}
                step={field.step || 1}
                value={value}
                onChange={(e) => updateField(field.key, e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
              {/* Tooltip description */}
              <div className="absolute -top-1 right-0 group-hover:opacity-100 opacity-0 transition-opacity">
                <div className="relative">
                  <span className="text-gray-400 cursor-help text-xs">ⓘ</span>
                  <div className="absolute right-0 top-5 w-56 p-2 bg-gray-900 dark:bg-gray-700 text-white text-xs rounded-lg shadow-lg z-10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                    {field.description}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Visual guide diagram (simplified text-based) */}
      <div className="p-4 bg-blue-50 dark:bg-blue-900/10 rounded-lg border border-blue-200 dark:border-blue-800">
        <p className="text-sm text-blue-700 dark:text-blue-300 font-medium mb-2">📏 Measuring Tips</p>
        <ul className="text-xs text-blue-600 dark:text-blue-400 space-y-1 list-disc list-inside">
          <li>Use a flexible measuring tape — a cloth tailor's tape is best</li>
          <li>Stand naturally, don't suck in your stomach or flex</li>
          <li>Keep the tape snug but not tight — you should be able to slide one finger under</li>
          <li>For chest: measure at the widest point, arms relaxed at sides</li>
          <li>For inseam: measure a well-fitting pair of pants from crotch to hem</li>
        </ul>
      </div>

      <button
        onClick={() => onComplete(measurements)}
        disabled={!isValid}
        className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold rounded-xl transition-all disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
      >
        Generate My Avatar
      </button>
    </div>
  )
}
