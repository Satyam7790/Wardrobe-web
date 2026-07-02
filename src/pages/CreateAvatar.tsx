import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore'
import { ManualForm } from '../components/Avatar/ManualForm'
import { PhotoCapture } from '../components/Avatar/PhotoCapture'
import type { BodyMeasurements } from '../types'

type Mode = 'choose' | 'manual' | 'photo'

export function CreateAvatar() {
  const navigate = useNavigate()
  const setMeasurements = useStore((s) => s.setMeasurements)
  const avatar = useStore((s) => s.avatar)
  const [mode, setMode] = useState<Mode>('choose')

  const handleManualComplete = useCallback((measurements: BodyMeasurements) => {
    setMeasurements(measurements)
    navigate('/garment')
  }, [setMeasurements, navigate])

  const handlePhotoComplete = useCallback((measurements: BodyMeasurements) => {
    setMeasurements(measurements)
    navigate('/garment')
  }, [setMeasurements, navigate])

  const hasAvatar = avatar.measurements !== null

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">Create Your Avatar</h2>
      <p className="text-gray-600 dark:text-gray-400 mb-8">
        Build a 3D avatar with your exact body proportions. Choose your method below.
      </p>

      {mode === 'choose' && (
        <div className="grid md:grid-cols-2 gap-6">
          {/* Manual path */}
          <button
            onClick={() => setMode('manual')}
            className="text-left p-8 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-blue-500 dark:hover:border-blue-400 hover:shadow-lg transition-all group"
          >
            <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">📏</div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">Enter Measurements</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Type in your body measurements using a measuring tape. Quick, accurate, no photo needed.
            </p>
            <div className="mt-4 text-sm font-medium text-blue-600 dark:text-blue-400">
              Get started →
            </div>
          </button>

          {/* Photo path */}
          <button
            onClick={() => setMode('photo')}
            className="text-left p-8 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-purple-500 dark:hover:border-purple-400 hover:shadow-lg transition-all group"
          >
            <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">📸</div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">Upload a Photo</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Upload a front-facing photo and we'll estimate your body measurements using AI pose detection.
            </p>
            <div className="mt-4 text-sm font-medium text-purple-600 dark:text-purple-400">
              Try photo estimation →
            </div>
          </button>
        </div>
      )}

      {mode === 'manual' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
          {hasAvatar && (
            <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg text-sm text-blue-700 dark:text-blue-300">
              You already have an avatar. Updating will replace it.
            </div>
          )}
          <ManualForm
            initialMeasurements={avatar.measurements}
            onComplete={handleManualComplete}
          />
          <button
            onClick={() => setMode('choose')}
            className="mt-4 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
          >
            ← Back to method selection
          </button>
        </div>
      )}

      {mode === 'photo' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
          {hasAvatar && (
            <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg text-sm text-blue-700 dark:text-blue-300">
              You already have an avatar. Updating will replace it.
            </div>
          )}
          <PhotoCapture onComplete={handlePhotoComplete} />
          <button
            onClick={() => setMode('choose')}
            className="mt-4 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
          >
            ← Back to method selection
          </button>
        </div>
      )}

      {/* Progress indicator */}
      <div className="mt-8 flex items-center justify-center gap-2 text-sm text-gray-400 dark:text-gray-500">
        <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center font-medium">1</span>
        <span className="text-gray-300 dark:text-gray-600">—</span>
        <span className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-500 text-xs flex items-center justify-center font-medium">2</span>
        <span className="text-gray-300 dark:text-gray-600">—</span>
        <span className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-500 text-xs flex items-center justify-center font-medium">3</span>
      </div>
    </div>
  )
}
