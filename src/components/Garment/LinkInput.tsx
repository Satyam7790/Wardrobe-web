import { useState } from 'react'

interface Props {
  onManualUpload: () => void
  onOpenCatalog: () => void
  onLinkProcessed: (data: { title: string; imageUrl: string; sizes: string[] } | null) => void
}

export function LinkInput({ onManualUpload, onOpenCatalog, onLinkProcessed }: Props) {
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleScrape = async () => {
    if (!url.trim()) return

    setLoading(true)
    setError(null)

    try {
      // For the hackathon MVP, we'll use a CORS proxy to attempt scraping
      // This is best-effort - most e-commerce sites will block it
      const response = await fetch(`https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`, {
        signal: AbortSignal.timeout(8000),
      })

      if (!response.ok) throw new Error('Could not fetch page')

      const html = await response.text()
      const parser = new DOMParser()
      const doc = parser.parseFromString(html, 'text/html')

      // Try to extract product info
      const title =
        doc.querySelector('meta[property="og:title"]')?.getAttribute('content') ||
        doc.querySelector('h1')?.textContent?.trim() ||
        'Unknown Product'

      const imageUrl =
        doc.querySelector('meta[property="og:image"]')?.getAttribute('content') ||
        doc.querySelector('img[alt*="product"]')?.getAttribute('src') ||
        ''

      // Try to extract size info from common patterns
      const sizeElements = doc.querySelectorAll('[data-size], .size-option, [class*="size"]')
      const sizes: string[] = []
      sizeElements.forEach(el => {
        const text = el.textContent?.trim()
        if (text && /^[XSMLxl]+$|^\d+$/.test(text)) {
          sizes.push(text)
        }
      })

      onLinkProcessed({ title, imageUrl, sizes: sizes.length > 0 ? sizes : ['S', 'M', 'L', 'XL'] })
      setUrl('')
    } catch (e) {
      setError('Could not read this product page. Most e-commerce sites block automated access.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Paste Flipkart, Myntra, or Amazon product URL..."
          className="flex-1 px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          onKeyDown={(e) => e.key === 'Enter' && handleScrape()}
        />
        <button
          onClick={handleScrape}
          disabled={loading || !url.trim()}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition-all disabled:cursor-not-allowed whitespace-nowrap"
        >
          {loading ? '⏳' : '🔍 Extract'}
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 text-sm text-amber-800 dark:text-amber-200">
          <p className="font-medium">⚠️ {error}</p>
          <div className="flex gap-2 mt-2">
            <button
              onClick={onOpenCatalog}
              className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
            >
              Browse our demo catalog
            </button>
            <span className="text-gray-400">or</span>
            <button
              onClick={onManualUpload}
              className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
            >
              Upload a photo
            </button>
          </div>
        </div>
      )}

      <div className="text-center text-sm text-gray-400 dark:text-gray-500">
        ⚡ Tip: Our built-in demo catalog works instantly — use it for the best demo experience
      </div>
    </div>
  )
}
