import { create } from 'zustand'
import type { BodyMeasurements, EstimatedMeasurements, Garment, AvatarSource, AppState, FitReport } from '../types'
import { computeFitReport } from '../utils/fitEngine'

interface FitVerseStore extends AppState {
  // Avatar actions
  setAvatarSource: (source: AvatarSource) => void
  setMeasurements: (m: BodyMeasurements) => void
  setEstimatedMeasurements: (m: EstimatedMeasurements) => void
  setRawPhoto: (url: string | null) => void
  clearAvatar: () => void

  // Garment actions
  selectGarment: (g: Garment | null) => void
  setSelectedSize: (size: string) => void

  // Viewer actions
  setShowHeatmap: (show: boolean) => void
  setViewerAngle: (angle: AppState['viewerAngle']) => void

  // Theme
  toggleDarkMode: () => void

  // Computed
  fitReport: FitReport | null
}

export const useStore = create<FitVerseStore>((set, get) => ({
  // Initial state
  avatar: {
    source: null,
    measurements: null,
    estimatedMeasurements: null,
    rawPhoto: null,
  },
  selectedGarment: null,
  selectedSize: '',
  showHeatmap: true,
  darkMode: typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches,
  viewerAngle: 'free',

  fitReport: null,

  // Avatar actions
  setAvatarSource: (source) => set((s) => ({ avatar: { ...s.avatar, source } })),

  setMeasurements: (measurements) => {
    set((s) => ({
      avatar: { ...s.avatar, measurements, source: s.avatar.source || 'manual' },
    }))
    // Recompute fit report if garment is selected
    const state = get()
    if (state.selectedGarment && state.selectedSize) {
      const report = computeFitReport(measurements, state.selectedGarment, state.selectedSize)
      set({ fitReport: report })
    }
  },

  setEstimatedMeasurements: (estimatedMeasurements) => set((s) => ({
    avatar: { ...s.avatar, estimatedMeasurements },
  })),

  setRawPhoto: (rawPhoto) => set((s) => ({
    avatar: { ...s.avatar, rawPhoto, source: rawPhoto ? 'photo' : s.avatar.source },
  })),

  clearAvatar: () => set({
    avatar: { source: null, measurements: null, estimatedMeasurements: null, rawPhoto: null },
    fitReport: null,
  }),

  // Garment actions
  selectGarment: (selectedGarment) => {
    set({ selectedGarment, selectedSize: selectedGarment?.sizes[0]?.label || '' })
    // Recompute fit report
    const state = get()
    if (selectedGarment && state.avatar.measurements) {
      const size = selectedGarment.sizes[0]?.label || ''
      set({ selectedSize: size })
      const report = computeFitReport(state.avatar.measurements, selectedGarment, size)
      set({ fitReport: report })
    }
  },

  setSelectedSize: (selectedSize) => {
    set({ selectedSize })
    const state = get()
    if (state.avatar.measurements && state.selectedGarment) {
      const report = computeFitReport(state.avatar.measurements, state.selectedGarment, selectedSize)
      set({ fitReport: report })
    }
  },

  // Viewer actions
  setShowHeatmap: (showHeatmap) => set({ showHeatmap }),
  setViewerAngle: (viewerAngle) => set({ viewerAngle }),

  // Theme
  toggleDarkMode: () => set((s) => {
    const newMode = !s.darkMode
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', newMode)
    }
    return { darkMode: newMode }
  }),
}))
