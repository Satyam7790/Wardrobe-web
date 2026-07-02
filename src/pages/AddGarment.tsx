import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore'
import { Catalog } from '../components/Garment/Catalog'
import { LinkInput } from '../components/Garment/LinkInput'
import { getGarmentById } from '../utils/garmentCatalog'

type Mode = 'choose' | 'catalog' | 'link'

export function AddGarment() {
  const navigate = useNavigate()
  const selectGarment = useStore((s) => s.selectGarment)
  const selectedGarment = useStore((s) => s.selectedGarment)
  const avatar = useStore((s) => s.avatar)
  const [mode, setMode] = useState<Mode>('choose')
  const [showLinkFallback, setShowLinkFallback] = useState(false)

  const handleCatalogSelect = useCallback((garmentId: string) => {
    const garment = getGarmentById(garmentId)
    if (garment) {
      selectGarment(garment)
      navigate('/tryon')
    }
  }, [selectGarment, navigate])

  const handleLinkProcessed = useCallback((data: { title: string; imageUrl: string; sizes: string[] } | null) => {
    if (data) {
      setShowLinkFallback(false)
      // For demo purposes, find the closest catalog match
      const catalogMatch = getGarmentById('classic-tshirt')
      if (catalogMatch) {
        selectGarment(catalogMatch)
        navigate('/tryon')
      }
    } else {
      setShowLinkFallback(true)
    }
  }, [selectGarment, navigate])

  const needsAvatar = !avatar.measurements

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">Add a Garment</h2>
      <p className="text-gray-600 dark:text-gray-400 mb-8">
        Choose a garment to try on. Our demo catalog works instantly — or try pasting a product link.
      </p>

      {needsAvatar && (
        <div className="mb-6 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-xl text-sm text-amber-800 dark:text-amber-200">
          ⚠️ Create your avatar first, then add a garment to try on.
          <button
            onClick={() => navigate('/avatar')}
            className="ml-2 text-blue-600 dark:text-blue-400 hover:underline font-medium"
          >
            Create avatar →
          </button>
        </div>
      )}

      {mode === 'choose' && (
        <div className="grid md:grid-cols-2 gap-6">
          <button
            onClick={() => setMode('catalog')}
            className="text-left p-8 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-blue-500 dark:hover:border-blue-400 hover:shadow-lg transition-all group"
          >
            <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">📦</div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">Demo Catalog</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Choose from 8 pre-built garments with real size charts. Works instantly.
            </p>
            <div className="mt-4 text-sm font-medium text-blue-600 dark:text-blue-400">
              Browse catalog →
            </div>
          </button>

          <button
            onClick={() => setMode('link')}
            className="text-left p-8 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-purple-500 dark:hover:border-purple-400 hover:shadow-lg transition-all group"
          >
            <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">🔗</div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">Paste Product Link</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Paste a Flipkart, Myntra, or Amazon URL. We'll try to extract product info.
            </p>
            <div className="mt-4 text-sm font-medium text-purple-600 dark:text-purple-400">
              Try link extraction →
            </div>
          </button>
        </div>
      )}

      {mode === 'catalog' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Demo Catalog</h3>
            <span className="text-sm text-gray-500 dark:text-gray-400">8 garments available</span>
          </div>
          <Catalog
            onSelect={handleCatalogSelect}
            selectedId={selectedGarment?.id}
          />
          {selectedGarment && (
            <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg">
              <p className="text-sm text-blue-700 dark:text-blue-300">
                Selected: <strong>{selectedGarment.name}</strong>
              </p>
              <button
                onClick={() => navigate('/tryon')}
                disabled={needsAvatar}
                className="mt-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white text-sm font-medium rounded-lg transition-all disabled:cursor-not-allowed"
              >
                Try It On →
              </button>
            </div>
          )}
          <button
            onClick={() => setMode('choose')}
            className="mt-4 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
          >
            ← Back to method selection
          </button>
        </div>
      )}

      {mode === 'link' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2">Paste Product Link</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Enter a product URL from Flipkart, Myntra, Amazon, or any shopping site.
          </p>
          {showLinkFallback && (
            <div className="mb-4 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-lg text-sm text-amber-800 dark:text-amber-200">
              ⚠️ We couldn't automatically read that page — many shopping sites block this. Try the demo catalog instead, or upload a product photo directly.
              <button
                onClick={() => setMode('catalog')}
                className="ml-2 text-blue-600 dark:text-blue-400 hover:underline font-medium"
              >
                Browse catalog →
              </button>
            </div>
          )}
          <LinkInput
            onManualUpload={() => setMode('catalog')}
            onOpenCatalog={() => setMode('catalog')}
            onLinkProcessed={handleLinkProcessed}
          />
          <button
            onClick={() => setMode('catalog')}
            className="mt-4 text-sm text-blue-600 dark:text-blue-400 hover:underline"
          >
            ← Browse demo catalog instead
          </button>
        </div>
      )}

      {/* Progress indicator */}
      {!needsAvatar && (
        <div className="mt-8 flex items-center justify-center gap-2 text-sm text-gray-400 dark:text-gray-500">
          <span className="w-6 h-6 rounded-full bg-green-600 text-white text-xs flex items-center justify-center font-medium">✓</span>
          <span className="text-gray-300 dark:text-gray-600">—</span>
          <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center font-medium">2</span>
          <span className="text-gray-300 dark:text-gray-600">—</span>
          <span className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-500 text-xs flex items-center justify-center font-medium">3</span>
        </div>
      )}
    </div>
  )
}
