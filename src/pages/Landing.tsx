import { Link } from 'react-router-dom'

export function Landing() {
  return (
    <div className="min-h-[calc(100vh-64px)]">
      {/* Hero Section */}
      <section className="max-w-5xl mx-auto px-4 pt-16 pb-12 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-sm font-medium mb-6">
          🚀 AI-Powered Virtual Try-On
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 dark:text-gray-100 leading-tight mb-6">
          See How Clothes
          <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400">
            Actually Fit You
          </span>
        </h1>

        <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          FitVerse creates a 3D avatar from your measurements, simulates real garments on your body, 
          and tells you — with actual numbers — where it's tight, loose, or just right.
        </p>

        <div className="flex flex-wrap justify-center gap-4">
          <Link
            to="/avatar"
            className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all text-lg"
          >
            Create Your Avatar
          </Link>
          <Link
            to="/garment"
            className="px-8 py-4 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 hover:border-blue-400 dark:hover:border-blue-500 text-gray-700 dark:text-gray-200 font-semibold rounded-xl transition-all text-lg"
          >
            Browse Garments
          </Link>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-5xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-gray-100 mb-12">
          How It Works
        </h2>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              step: '1',
              title: 'Create Your Avatar',
              desc: 'Enter your measurements or upload a photo. We build a 3D body mesh sized to your proportions.',
              icon: '🪞',
            },
            {
              step: '2',
              title: 'Choose a Garment',
              desc: 'Pick from our demo catalog, paste a product link, or upload a photo. Real size charts, real comparisons.',
              icon: '👕',
            },
            {
              step: '3',
              title: 'Try On & Analyze',
              desc: 'See the garment on your avatar from every angle. Get a detailed fit report with per-zone analysis.',
              icon: '📊',
            },
          ].map((item) => (
            <div key={item.step} className="text-center p-6 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow">
              <div className="text-5xl mb-4">{item.icon}</div>
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white text-sm font-bold flex items-center justify-center mx-auto mb-3">
                {item.step}
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2">{item.title}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-gray-100 mb-12">
          Honest Fit, Not a Generic Mannequin
        </h2>

        <div className="grid md:grid-cols-2 gap-6">
          {[
            { icon: '📐', title: 'Per-Zone Analysis', desc: 'Chest, waist, hip, shoulders — every zone gets its own verdict with the actual cm difference.' },
            { icon: '🔢', title: 'Transparent Numbers', desc: 'No black boxes. Click "Show me the numbers" to see the exact body vs. garment measurement comparison.' },
            { icon: '🎯', title: 'Smart Size Suggestion', desc: 'We scan all available sizes to find your best fit, not just a verdict on one size.' },
            { icon: '🎨', title: 'Fit Heatmap', desc: 'Visual overlay on the 3D garment: red = tight, blue = loose, green = good. See the reasoning, not just read it.' },
            { icon: '📸', title: 'Photo Estimation', desc: 'Upload a photo and we estimate your measurements (always editable, always private).' },
            { icon: '🔄', title: '360° Viewer', desc: 'Rotate, zoom, and pan your avatar. Preset camera angles for a quick look from every direction.' },
          ].map((feature) => (
            <div key={feature.title} className="flex gap-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700">
              <span className="text-2xl flex-shrink-0">{feature.icon}</span>
              <div>
                <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-1">{feature.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Privacy Note */}
      <section className="max-w-3xl mx-auto px-4 pb-16 text-center">
        <div className="p-6 rounded-xl bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800">
          <p className="text-green-700 dark:text-green-300 font-medium">
            🔒 Your Privacy Matters
          </p>
          <p className="text-sm text-green-600 dark:text-green-400 mt-1">
            Photos are processed entirely in your browser for measurement estimation and never uploaded to a server. 
            No facial data or body images are stored. Your measurements stay on this device.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-gray-800 py-6 text-center text-sm text-gray-500 dark:text-gray-500">
        FitVerse — AI-Powered Virtual Try-On · Built for demonstration purposes
      </footer>
    </div>
  )
}
