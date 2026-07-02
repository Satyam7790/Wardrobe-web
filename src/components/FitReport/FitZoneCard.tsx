import type { FitDelta } from '../../types'

interface Props {
  delta: FitDelta
}

const STATUS_ICONS = {
  good: '✅',
  tight: '⚠️',
  loose: '⚠️',
}

const STATUS_COLORS = {
  good: 'border-green-400 bg-green-50 dark:bg-green-900/20',
  tight: 'border-red-400 bg-red-50 dark:bg-red-900/20',
  loose: 'border-blue-400 bg-blue-50 dark:bg-blue-900/20',
}

const STATUS_TEXT = {
  good: 'text-green-700 dark:text-green-300',
  tight: 'text-red-700 dark:text-red-300',
  loose: 'text-blue-700 dark:text-blue-300',
}

export function FitZoneCard({ delta }: Props) {
  const isGood = delta.status === 'good'
  const icon = STATUS_ICONS[delta.status]
  const colorClass = STATUS_COLORS[delta.status]
  const textClass = STATUS_TEXT[delta.status]

  const deltaSign = delta.deltaCm > 0 ? '+' : ''
  const explanation = isGood
    ? `Good fit — ${delta.garmentCm}cm garment vs ${delta.bodyCm}cm body (${deltaSign}${delta.deltaCm}cm)`
    : delta.status === 'tight'
      ? `${Math.abs(delta.deltaCm)}cm tighter than comfortable — ${delta.garmentCm}cm garment is smaller than ${delta.bodyCm}cm body`
      : `${delta.deltaCm}cm looser than ideal — ${delta.garmentCm}cm garment is larger than ${delta.bodyCm}cm body`

  return (
    <div className={`rounded-lg border p-3 ${colorClass}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-lg">{icon}</span>
          <span className={`font-semibold ${textClass}`}>{delta.zone}</span>
        </div>
        <span className={`text-sm font-mono font-medium ${textClass}`}>
          {deltaSign}{delta.deltaCm}cm
        </span>
      </div>
      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 ml-7">
        {explanation}
      </p>
      {!isGood && (
        <p className="text-xs text-gray-500 dark:text-gray-500 mt-0.5 ml-7">
          (Tolerable range: {delta.tolerableRange[0] >= 0 ? '+' : ''}{delta.tolerableRange[0]}cm to +{delta.tolerableRange[1]}cm)
        </p>
      )}
    </div>
  )
}
