import { useState } from 'react'
import { garmentCatalog, getGarmentsByCategory } from '../../utils/garmentCatalog'
import type { GarmentCategory } from '../../types'

interface Props {
  onSelect: (garmentId: string) => void
  selectedId?: string
}

const CATEGORIES: { id: GarmentCategory | 'all'; label: string; icon: string }[] = [
  { id: 'all', label: 'All', icon: '📋' },
  { id: 'top', label: 'Tops', icon: '👕' },
  { id: 'bottom', label: 'Bottoms', icon: '👖' },
  { id: 'dress', label: 'Dresses', icon: '👗' },
  { id: 'outerwear', label: 'Outerwear', icon: '🧥' },
]

const CATEGORY_ICONS: Record<string, string> = {
  top: '👕',
  bottom: '👖',
  dress: '👗',
  outerwear: '🧥',
}

export function Catalog({ onSelect, selectedId }: Props) {
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')

  const filteredGarments = activeCategory === 'all'
    ? garmentCatalog
    : getGarmentsByCategory(activeCategory)

  const searched = searchQuery
    ? filteredGarments.filter(g => g.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : filteredGarments

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-3 py-1.5 text-sm rounded-full transition-all flex items-center gap-1.5 ${
              activeCategory === cat.id
                ? 'bg-blue-600 text-white shadow'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            <span>{cat.icon}</span>
            {cat.label}
          </button>
        ))}
      </div>

      <input
        type="text"
        placeholder="Search garments..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {searched.map((garment) => (
          <button
            key={garment.id}
            onClick={() => onSelect(garment.id)}
            className={`text-left p-3 rounded-xl border-2 transition-all hover:shadow-md ${
              selectedId === garment.id
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-md'
                : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-600'
            }`}
          >
            <div className="text-3xl mb-2">
              {CATEGORY_ICONS[garment.category]}
            </div>
            <p className="font-medium text-sm text-gray-900 dark:text-gray-100 truncate">
              {garment.name}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">
              {garment.category}
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
              {garment.sizes.length} sizes
            </p>
          </button>
        ))}
      </div>

      {searched.length === 0 && (
        <p className="text-center text-gray-500 dark:text-gray-400 py-8">
          No garments found. Try a different category or search term.
        </p>
      )}
    </div>
  )
}
