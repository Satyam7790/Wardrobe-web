# FitVerse — AI-Powered Virtual Try-On

FitVerse lets you see how clothes fit **your body** in 3D before buying. Create a parametric 3D avatar from your measurements (or a photo), pick a garment from the catalog, and get a detailed fit report showing exactly where it's tight, loose, or just right.

## Features

- **3D Avatar Generation** — Enter measurements manually or upload a photo (MediaPipe Pose estimation runs in-browser)
- **Garment Catalog** — 8 demo garments with real size charts (tops, bottoms, dresses, outerwear)
- **Product Link Scraping** — Paste an e-commerce URL (best-effort, falls back to catalog)
- **Fit Engine** — Per-zone numeric delta calculation (chest, waist, hip, shoulders, sleeves, inseam)
- **Fit Report** — Plain-language verdict + "Show me the numbers" raw data + heatmap overlay
- **3D Viewer** — Drag to rotate, scroll to zoom, preset camera angles (front/back/left/right/¾)
- **Fit Heatmap** — Color-coded garment mesh: red = tight, blue = loose, green = good fit
- **Dark/Light Mode** — System-aware with manual toggle

## Quick Start

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build
```

## Architecture

### Tech Stack

| Layer | Choice |
|---|---|
| Frontend | React 19 + Vite + TypeScript |
| 3D Rendering | Three.js via React Three Fiber + @react-three/drei |
| State | Zustand |
| Styling | Tailwind CSS v4 |
| Pose Estimation | MediaPipe Pose Landmarker (in-browser) |
| Routing | React Router v7 |

### Project Structure

```
src/
├── components/
│   ├── 3d/           # R3F scene components (Viewer, AvatarModel, GarmentModel, CameraController)
│   ├── Avatar/       # ManualForm, PhotoCapture
│   ├── Garment/      # Catalog, LinkInput
│   ├── FitReport/    # FitReport, FitZoneCard, HeatmapLegend
│   └── Layout.tsx    # Navigation bar with dark mode toggle
├── pages/
│   ├── Landing.tsx       # Hero, features, privacy note
│   ├── CreateAvatar.tsx  # Flow A: avatar creation
│   ├── AddGarment.tsx    # Flow B: garment selection
│   └── TryOn.tsx         # Flow C: 3D viewer + fit report
├── store/
│   ├── useStore.ts       # Zustand global state
│   └── useMediaPipe.ts   # MediaPipe pose detection hook
├── types/
│   └── index.ts          # Shared TypeScript types
├── utils/
│   ├── bodyMesh.ts       # Parametric 3D body mesh generator
│   ├── garmentMesh.ts    # 3D garment template meshes with heatmap
│   ├── garmentCatalog.ts # 8 demo garments with size charts
│   └── fitEngine.ts      # Fit delta calculation + size recommendation
├── App.tsx               # Router setup
└── main.tsx              # Entry point with BrowserRouter
```

### Data Flow

```
User Measurements → createBodyGeometry() → Parametric 3D Avatar Mesh
Garment Selection + Size → Size Chart Lookup → Garment Mesh
Body + Garment Measurements → computeFitReport() → Fit Deltas → Fit Report UI
Fit Deltas → createGarmentGeometry(showHeatmap=true) → Color-coded Garment Mesh
```

## Known Limitations

1. **Garment simulation is template-based, not physics-based** — Garment meshes are pre-rigged parametric templates that deform based on body size, not a real-time cloth physics simulation. True wrinkle/drape physics is out of scope for this demo.

2. **SMPL body model not used** — The parametric body mesh is a procedural geometry built from cylinders and custom tapered shapes, not the SMPL model. SMPL requires licensed model files and a heavier pipeline. Our approach produces proportionally accurate but stylized avatars.

3. **Photo-based estimation is approximate** — Single-photo pose estimation produces ±4-8cm confidence ranges. Always review/edit estimated measurements. The MediaPipe model runs in-browser and may not detect poses on dark/blurry photos, non-frontal views, or unusual body positions.

4. **Product link scraping is unreliable** — E-commerce sites (Flipkart, Myntra, Amazon) actively block scrapers. The link-input feature uses a CORS proxy and may fail on most sites. The demo catalog is the primary, reliable path.

5. **No persistent storage** — All data is kept in-memory (React state). Refreshing the page resets progress. No database or server-side persistence is implemented.

6. **Mobile 3D performance** — The 3D viewer uses Three.js with ~20-30 draw calls. Works well on desktop Chrome/Firefox/Safari. Mobile performance depends on GPU capability.

7. **Size charts are generic** — The demo garment size charts use industry-standard ranges but are not tied to any specific real-world brand. Fit accuracy depends on brand-to-brand size variation.

## Deployment

```bash
# Build
npm run build

# Preview build locally
npm run preview

# Deploy to Vercel
vercel --prod
```

The app is fully client-side. No backend server is required. The entire application can be deployed as a static site on Vercel, Netlify, or any static host.
