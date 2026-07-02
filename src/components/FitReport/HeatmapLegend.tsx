export function HeatmapLegend() {
  return (
    <div className="flex items-center gap-3 text-xs text-gray-600 dark:text-gray-400 bg-white/80 dark:bg-gray-800/80 px-3 py-2 rounded-lg">
      <span className="font-medium mr-1">Fit Heatmap:</span>
      <span className="flex items-center gap-1">
        <span className="w-3 h-3 rounded-sm bg-red-500/50 inline-block" />
        Tight
      </span>
      <span className="flex items-center gap-1">
        <span className="w-3 h-3 rounded-sm bg-green-500/30 inline-block" />
        Good
      </span>
      <span className="flex items-center gap-1">
        <span className="w-3 h-3 rounded-sm bg-blue-500/50 inline-block" />
        Loose
      </span>
    </div>
  )
}
