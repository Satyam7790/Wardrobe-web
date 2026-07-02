import { useStore } from '../../store/useStore'
import { FitZoneCard } from './FitZoneCard'
import { HeatmapLegend } from './HeatmapLegend'

export function FitReport() {
  const fitReport = useStore((s) => s.fitReport)
  const selectedGarment = useStore((s) => s.selectedGarment)
  const selectedSize = useStore((s) => s.selectedSize)
  const setSelectedSize = useStore((s) => s.setSelectedSize)
  const showHeatmap = useStore((s) => s.showHeatmap)
  const setShowHeatmap = useStore((s) => s.setShowHeatmap)

  if (!fitReport || !selectedGarment) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
        <p className="text-gray-500 dark:text-gray-400 text-center">
          Select a garment and create your avatar to see the fit report.
        </p>
      </div>
    )
  }

  const tightCount = fitReport.deltas.filter(d => d.status === 'tight').length
  const looseCount = fitReport.deltas.filter(d => d.status === 'loose').length
  const goodCount = fitReport.deltas.filter(d => d.status === 'good').length

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
      <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-1">
        Fit Report
      </h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
        {fitReport.garmentName} · Size {fitReport.selectedSize}
      </p>

      {/* Size selector */}
      <div className="mb-4">
        <label className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5 block">
          Change size:
        </label>
        <div className="flex flex-wrap gap-1.5">
          {selectedGarment.sizes.map((size) => (
            <button
              key={size.label}
              onClick={() => setSelectedSize(size.label)}
              className={`px-3 py-1 text-sm rounded-lg font-medium transition-all ${
                selectedSize === size.label
                  ? 'bg-blue-600 text-white shadow'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              {size.label}
              {fitReport.recommendedSize === size.label && (
                <span className="ml-1 text-xs opacity-70">★</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Overall verdict */}
      <div className={`p-3 rounded-lg mb-4 text-sm font-medium ${
        tightCount > 0
          ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-700'
          : 'bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-200 border border-green-200 dark:border-green-700'
      }`}>
        {fitReport.overallVerdict}
      </div>

      {/* Summary stats */}
      <div className="flex gap-3 mb-4">
        <div className="flex-1 text-center p-2 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
          <div className="text-lg font-bold text-green-600 dark:text-green-400">{goodCount}</div>
          <div className="text-xs text-green-600 dark:text-green-400">Good</div>
        </div>
        <div className="flex-1 text-center p-2 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
          <div className="text-lg font-bold text-red-600 dark:text-red-400">{tightCount}</div>
          <div className="text-xs text-red-600 dark:text-red-400">Tight</div>
        </div>
        <div className="flex-1 text-center p-2 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
          <div className="text-lg font-bold text-blue-600 dark:text-blue-400">{looseCount}</div>
          <div className="text-xs text-blue-600 dark:text-blue-400">Loose</div>
        </div>
      </div>

      {/* Per-zone breakdown */}
      <div className="space-y-2 mb-4">
        {fitReport.deltas.map((delta) => (
          <FitZoneCard key={delta.zone} delta={delta} />
        ))}
      </div>

      {/* Size recommendation */}
      <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-sm text-blue-800 dark:text-blue-200 mb-4">
        <span className="font-semibold">Recommendation: </span>
        {fitReport.sizeRecommendation}
      </div>

      {/* Heatmap toggle */}
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={showHeatmap}
            onChange={(e) => setShowHeatmap(e.target.checked)}
            className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <span className="text-sm text-gray-700 dark:text-gray-300">Show fit heatmap</span>
        </label>
        <HeatmapLegend />
      </div>

      {/* Show the numbers link */}
      <details className="mt-3">
        <summary className="text-xs text-gray-500 dark:text-gray-400 cursor-pointer hover:text-gray-700 dark:hover:text-gray-200">
          Show me the numbers
        </summary>
        <div className="mt-2 p-2 bg-gray-50 dark:bg-gray-900 rounded">
          <pre className="text-xs text-gray-600 dark:text-gray-400 font-mono whitespace-pre-wrap">
            {fitReport.deltas.map(d =>
              `${d.zone.padEnd(12)} Body: ${d.bodyCm}cm  |  Garment: ${d.garmentCm}cm  |  Delta: ${d.deltaCm > 0 ? '+' : ''}${d.deltaCm}cm  |  ${d.status.toUpperCase()}`
            ).join('\n')}
          </pre>
        </div>
      </details>
    </div>
  )
}
