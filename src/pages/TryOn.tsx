import { useStore } from '../store/useStore'
import { Viewer3D } from '../components/3d/Viewer'
import { FitReport } from '../components/FitReport/FitReport'
import { Link } from 'react-router-dom'

export function TryOn() {
  const avatar = useStore((s) => s.avatar)
  const selectedGarment = useStore((s) => s.selectedGarment)

  if (!avatar.measurements) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="text-5xl mb-4">🪞</div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">No Avatar Yet</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Create your avatar before trying on garments.
        </p>
        <Link
          to="/avatar"
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-all shadow"
        >
          Create Avatar
        </Link>
      </div>
    )
  }

  if (!selectedGarment) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="text-5xl mb-4">👕</div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">No Garment Selected</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Add a garment to try on your avatar.
        </p>
        <Link
          to="/garment"
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-all shadow"
        >
          Add Garment
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Try-On</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {selectedGarment.name} on your avatar · Rotate & zoom to inspect
          </p>
        </div>
        <Link
          to="/garment"
          className="px-4 py-2 text-sm bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-all"
        >
          Switch Garment
        </Link>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* 3D Viewer */}
        <div className="lg:col-span-2">
          <Viewer3D />
        </div>

        {/* Fit Report */}
        <div className="lg:col-span-1 overflow-y-auto max-h-[600px] lg:max-h-none">
          <FitReport />
        </div>
      </div>

      {/* Instructions */}
      <div className="mt-4 flex items-center gap-4 text-xs text-gray-400 dark:text-gray-500">
        <span>🖱 Drag to rotate</span>
        <span>🔍 Scroll to zoom</span>
        <span>📱 Click preset angles below the viewer</span>
      </div>

      {/* Progress indicator */}
      <div className="mt-8 flex items-center justify-center gap-2 text-sm text-gray-400 dark:text-gray-500">
        <span className="w-6 h-6 rounded-full bg-green-600 text-white text-xs flex items-center justify-center font-medium">✓</span>
        <span className="text-gray-300 dark:text-gray-600">—</span>
        <span className="w-6 h-6 rounded-full bg-green-600 text-white text-xs flex items-center justify-center font-medium">✓</span>
        <span className="text-gray-300 dark:text-gray-600">—</span>
        <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center font-medium">3</span>
      </div>
    </div>
  )
}
