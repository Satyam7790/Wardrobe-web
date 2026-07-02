import { useStore } from '../../store/useStore'

const ANGLES = [
  { id: 'front' as const, label: 'Front', icon: '👤' },
  { id: 'back' as const, label: 'Back', icon: '🔙' },
  { id: 'left' as const, label: 'Left', icon: '⬅️' },
  { id: 'right' as const, label: 'Right', icon: '➡️' },
  { id: 'threeQuarter' as const, label: '¾ View', icon: '🔶' },
]

export function PresetCameraButtons() {
  const viewerAngle = useStore((s) => s.viewerAngle)
  const setViewerAngle = useStore((s) => s.setViewerAngle)

  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
      {ANGLES.map((angle) => (
        <button
          key={angle.id}
          onClick={() => setViewerAngle(angle.id)}
          className={`px-3 py-1.5 text-xs font-medium rounded-full transition-all flex items-center gap-1 ${
            viewerAngle === angle.id
              ? 'bg-blue-600 text-white shadow-lg scale-105'
              : 'bg-white/80 dark:bg-gray-800/80 text-gray-700 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-700 shadow backdrop-blur-sm'
          }`}
          title={`View from ${angle.label}`}
        >
          <span className="text-xs">{angle.icon}</span>
          {angle.label}
        </button>
      ))}
    </div>
  )
}
