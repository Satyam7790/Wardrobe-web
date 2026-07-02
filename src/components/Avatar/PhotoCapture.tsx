import { useState, useRef, useCallback } from 'react'
import { useMediaPipe } from '../../store/useMediaPipe'
import type { BodyMeasurements, EstimatedMeasurements } from '../../types'

interface Props {
  onComplete: (measurements: BodyMeasurements) => void
}

export function PhotoCapture({ onComplete }: Props) {
  const [photo, setPhoto] = useState<string | null>(null)
  const [estimated, setEstimated] = useState<EstimatedMeasurements | null>(null)
  const [userHeight, setUserHeight] = useState(170)
  const [editableMeas, setEditableMeas] = useState<BodyMeasurements | null>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { detectPose, loading, error } = useMediaPipe()

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        setPhoto(event.target?.result as string)
        setEstimated(null)
      }
      reader.readAsDataURL(file)
    }
  }, [])

  const estimateMeasurements = useCallback(async () => {
    if (!imgRef.current || !photo) return

    const result = await detectPose(imgRef.current, userHeight)
    if (result) {
      setEstimated(result)
      // Create editable body measurements from estimated values (using the value, ignoring confidence for editing)
      setEditableMeas({
        height: result.height.value,
        weight: Math.round(userHeight * 0.4),
        gender: 'neutral',
        chest: result.chest.value,
        waist: result.waist.value,
        hip: result.hip.value,
        shoulderWidth: result.shoulderWidth.value,
        armLength: result.armLength.value,
        inseam: result.inseam.value,
        neckCircumference: result.neckCircumference.value,
      })
    }
  }, [photo, userHeight, detectPose])

  const handleEditConfirm = () => {
    if (editableMeas) {
      onComplete(editableMeas)
    }
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Photo-Based Estimation</h3>

      {!photo && (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-10 text-center cursor-pointer hover:border-blue-500 dark:hover:border-blue-400 transition-colors"
        >
          <div className="text-4xl mb-3">📸</div>
          <p className="text-gray-600 dark:text-gray-400 font-medium">Upload a front-facing photo</p>
          <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
            Stand with arms slightly away from body, plain background recommended
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
          />
        </div>
      )}

      {photo && !estimated && (
        <div className="space-y-4">
          <div className="flex items-start gap-4">
            <div className="w-48 h-64 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800 flex-shrink-0">
              <img
                ref={imgRef}
                src={photo}
                alt="Uploaded pose"
                className="w-full h-full object-cover"
                crossOrigin="anonymous"
              />
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                We'll estimate your body measurements from this photo. For best results, provide your height as a scale reference.
              </p>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Your Height (cm)
              </label>
              <input
                type="number"
                value={userHeight}
                onChange={(e) => setUserHeight(Number(e.target.value))}
                min={120}
                max={250}
                className="w-24 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
              />
              <div className="flex gap-2 mt-3">
                <button
                  onClick={estimateMeasurements}
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg font-medium transition-all"
                >
                  {loading ? 'Processing...' : 'Estimate Measurements'}
                </button>
                <button
                  onClick={() => { setPhoto(null); setEstimated(null) }}
                  className="px-4 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium transition-all"
                >
                  Retake
                </button>
              </div>
              {error && (
                <p className="text-sm text-red-600 dark:text-red-400 mt-2">{error}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {estimated && editableMeas && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="text-green-500 text-xl">✅</span>
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                Measurements estimated — review below
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Photo-based estimates are approximate. Each value shows a ± confidence range.
                Adjust any measurements before generating your avatar.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {([
              { key: 'height' as const, label: 'Height', unit: 'cm', est: estimated.height },
              { key: 'chest' as const, label: 'Chest', unit: 'cm', est: estimated.chest },
              { key: 'waist' as const, label: 'Waist', unit: 'cm', est: estimated.waist },
              { key: 'hip' as const, label: 'Hip', unit: 'cm', est: estimated.hip },
              { key: 'shoulderWidth' as const, label: 'Shoulders', unit: 'cm', est: estimated.shoulderWidth },
              { key: 'armLength' as const, label: 'Arm Length', unit: 'cm', est: estimated.armLength },
              { key: 'inseam' as const, label: 'Inseam', unit: 'cm', est: estimated.inseam },
              { key: 'neckCircumference' as const, label: 'Neck', unit: 'cm', est: estimated.neckCircumference },
              { key: 'weight' as const, label: 'Weight', unit: 'kg', est: { value: Math.round(userHeight * 0.4), confidence: 5 } },
            ]).map(({ key, label, unit, est }) => (
              <div key={key}>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400">
                  {label}
                  <span className="text-gray-400 ml-1">({unit})</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={editableMeas[key]}
                    onChange={(e) => setEditableMeas({ ...editableMeas, [key]: Number(e.target.value) })}
                    className={`w-full px-2 py-1.5 text-sm rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 ${
                      est.confidence > 5 ? 'border-amber-300 dark:border-amber-600' : ''
                    }`}
                  />
                  <span className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5 block">
                    ±{est.confidence}cm
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleEditConfirm}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-all shadow"
            >
              Generate Avatar
            </button>
            <button
              onClick={() => { setPhoto(null); setEstimated(null) }}
              className="px-4 py-2.5 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-all"
            >
              Start Over
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
