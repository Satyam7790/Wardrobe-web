import { NavLink } from 'react-router-dom'
import { useStore } from '../store/useStore'

export function Layout({ children }: { children: React.ReactNode }) {
  const darkMode = useStore((s) => s.darkMode)
  const toggleDarkMode = useStore((s) => s.toggleDarkMode)
  const avatar = useStore((s) => s.avatar)
  const selectedGarment = useStore((s) => s.selectedGarment)

  const hasAvatar = avatar.measurements !== null
  const hasGarment = selectedGarment !== null

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 transition-colors">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo */}
          <NavLink to="/" className="flex items-center gap-2 group">
            <span className="text-2xl">🪞</span>
            <span className="text-xl font-extrabold text-gray-900 dark:text-gray-100">
              Fit<span className="text-blue-600 dark:text-blue-400">Verse</span>
            </span>
          </NavLink>

          {/* Nav Links */}
          <div className="hidden md:flex items-center gap-1">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `px-3 py-2 text-sm font-medium rounded-lg transition-all ${
                  isActive
                    ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800/50'
                }`
              }
            >
              Home
            </NavLink>
            <NavLink
              to="/avatar"
              className={({ isActive }) =>
                `px-3 py-2 text-sm font-medium rounded-lg transition-all ${
                  isActive
                    ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800/50'
                } ${hasAvatar ? 'text-green-600 dark:text-green-400' : ''}`
              }
            >
              {hasAvatar ? '✓ Avatar' : 'Create Avatar'}
            </NavLink>
            <NavLink
              to="/garment"
              className={({ isActive }) =>
                `px-3 py-2 text-sm font-medium rounded-lg transition-all ${
                  isActive
                    ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800/50'
                } ${hasGarment ? 'text-green-600 dark:text-green-400' : ''} ${!hasAvatar ? 'opacity-50 pointer-events-none' : ''}`
              }
            >
              {hasGarment ? '✓ Garment' : 'Add Garment'}
            </NavLink>
            <NavLink
              to="/tryon"
              className={({ isActive }) =>
                `px-3 py-2 text-sm font-medium rounded-lg transition-all ${
                  isActive
                    ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800/50'
                } ${!hasAvatar || !hasGarment ? 'opacity-50 pointer-events-none' : ''}`
              }
            >
              Try-On
            </NavLink>
          </div>

          {/* Dark mode toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
            aria-label="Toggle dark mode"
          >
            {darkMode ? '☀️' : '🌙'}
          </button>
        </div>

        {/* Mobile nav links */}
        <div className="md:hidden flex px-4 pb-2 gap-1 overflow-x-auto">
          <NavLink to="/" end className="px-3 py-1.5 text-xs font-medium rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400">
            Home
          </NavLink>
          <NavLink to="/avatar" className={`px-3 py-1.5 text-xs font-medium rounded-lg ${hasAvatar ? 'bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}`}>
            {hasAvatar ? '✓ Avatar' : 'Avatar'}
          </NavLink>
          <NavLink to="/garment" className={`px-3 py-1.5 text-xs font-medium rounded-lg ${!hasAvatar ? 'opacity-50' : ''} ${hasGarment ? 'bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}`}>
            {hasGarment ? '✓ Garment' : 'Garment'}
          </NavLink>
          <NavLink to="/tryon" className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap ${!hasAvatar || !hasGarment ? 'opacity-50' : 'bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'}`}>
            Try-On
          </NavLink>
        </div>
      </nav>

      {/* Main content */}
      <main>
        {children}
      </main>
    </div>
  )
}
