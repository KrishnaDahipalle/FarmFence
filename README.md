# FarmFence

FarmFence is a farm boundary and fencing material planner built with a separated **frontend** (React, TypeScript, Leaflet) and **backend** (Node.js TypeScript HTTP API). Farmers and fencing contractors can mark field corners on satellite imagery or walk the boundary with GPS to get perimeter length, enclosed area in local Indian units, a material list, and an estimated cost.

> **Boundary note:** FarmFence computes the shortest closed fence around the marked points using a convex hull. It is not a land survey or a legal boundary. If a field bends inwards, the fence cuts across the bend and may enclose neighbouring land.

## Screenshots

### Desktop View — Satellite Map & Fence Boundary
![Desktop View](docs/screenshots/desktop-map.png)

### Materials, Cost Breakdown & Budget Mode
![Materials and Budget Mode](docs/screenshots/budget-estimator.png)

### Mobile View (375 px)
![Mobile View](docs/screenshots/mobile-view.png)

## Architecture

```mermaid
flowchart LR
  User["Farmer / Contractor (Mobile or Desktop)"] --> UI["Frontend: React + TypeScript + Leaflet"]
  UI -->|"GPS / Map Tap / CSV / Search"| API["API Client (fenceApi.ts)"]
  API -->|"Online: POST /api/fence & GET /api/geocode"| Backend["Backend: Node HTTP Server (:3001)"]
  Backend --> Geo["Geometry Engine (Monotone Chain, Projection, Inward Bend, Point Role)"]
  Backend -->|"Place Lookup"| Nominatim["OpenStreetMap Nominatim"]
  API -->|"Offline Fallback"| Geo
  UI -->|"Static Cache"| SW["Service Worker (sw.js)"]
  UI -->|"Saved Farms & Language"| LS["Browser localStorage"]
```

## Project Structure

```text
FarmFence/
├── backend/
│   ├── src/
│   │   ├── geometry/        # Pure Monotone chain, projection, inward bend, and point role logic
│   │   ├── routes/          # HTTP route handlers (/api/health, /api/geocode, /api/fence)
│   │   └── server.ts        # Node HTTP server (port 3001)
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── public/sw.js         # Offline service worker cache
│   ├── src/
│   │   ├── api/             # Backend API client with offline local-geometry fallback
│   │   ├── components/      # Map, search bar, point input, GPS walk, animation, cost, saved farms
│   │   ├── hooks/           # Undo/redo point history
│   │   ├── styles/          # High-contrast outdoor light theme (48 px touch targets)
│   │   ├── types/           # Shared frontend TypeScript interfaces
│   │   └── utils/           # Cost calculator, Indian units, i18n (EN/TE/HI), WhatsApp & PDF reports
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── scripts/                 # Monotone chain Node benchmark runner and worker
├── tests/                   # Vitest unit tests
└── package.json
```

## Features

- **Boundary input & search**: Tap the satellite map (Esri World Imagery), type or paste `lat, lng` coordinates or Google Maps links, upload a CSV, or search villages/towns via `/api/geocode`.
- **Optimized convex hull**: Hand-written **Monotone chain** ($O(n \log n)$) with duplicate removal, collinear edge exclusion, local-metre tangent-plane projection, and shoelace area calculation.
- **Interactive editing**: Drag corner markers, tap a pin to delete it or inspect why it is a corner / edge / interior point, undo/redo changes, or load a location-aware sample farm.
- **Walk my field (GPS)**: Drop pins while walking with live accuracy readings, clear warnings for poor GPS signal or denied permissions, and optional landmark notes per pin.
- **Animation & inward bend warning**: Step-by-step Monotone chain playback (Play, Pause, Step, Reset) for up to 200 points, plus an inward-bend overlay when points are walked in order without self-intersection.
- **Materials, gate & budget planning**:
  - Local units: metres / feet and acres-guntas / hectares / m².
  - Clickable fence edges on the map to place, resize, or remove a gate.
  - Four fence presets (5-strand barbed wire, 7-strand wild-boar, chain-link mesh, solar/electric) with editable Indian market sample rates, terrain/slope allowance (Flat 0%, Gentle +3%, Steep +7%), wastage %, and per-edge post counts.
  - Optional budget limit comparison showing which fence types fit.
- **Reports, languages & offline use**:
  - Shareable WhatsApp material list and printable PDF report (with numbered corners, gate badge, and landmark notes).
  - Saved farms persisted in `localStorage`.
  - English, Telugu (`తెలుగు`), and Hindi (`हिन्दी`) interface tuned for 360 px mobile screens.
  - Service worker caching and local geometry fallback so the calculator and saved farms work offline (with a notice when map imagery is unavailable).

## API Endpoints

- `GET /api/health` — Backend health check.
- `GET /api/geocode?q=<place>` — Place search via OpenStreetMap Nominatim.
- `POST /api/fence` — Accepts `{ points: LatLng[], walkingOrder?: boolean }` and returns corners, perimeter, area, animation steps, inward bend analysis, and point roles.

## Getting Started

### Prerequisites
- Node.js 20+ and npm

### Install & Run Locally
```bash
npm install
```

Start the backend and frontend in separate terminals:
```bash
npm run dev:backend
npm run dev:frontend
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3001`

### Tests, Build & Benchmark
```bash
npm test
npm run build
npm run benchmark
```

---

**Krishna Dahipalle**
