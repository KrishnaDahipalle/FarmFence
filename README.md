# FarmFence

Farm boundary planner with a separated **frontend** and **backend** structure.

## Project Structure
- `frontend/` — Vite + React + TypeScript + Leaflet UI (`frontend/src/components`, `frontend/src/api`, `frontend/src/utils`, `frontend/src/styles`, `frontend/public/sw.js`)
- `backend/` — Node + TypeScript HTTP API (`backend/src/server.ts`, `backend/src/routes`, `backend/src/geometry`)
- `tests/` — Vitest unit tests for geometry, cost calculations, animation trace, inward bend detection, and point role classification
- `scripts/` — Node benchmark script for Monotone chain

## Features Implemented
- **Boundary planning**: Tap satellite map, type/paste `lat, lng` or Google Maps links, upload CSV, or search places/coordinates (`GET /api/geocode`)
- **Optimized geometry**: Hand-written **Monotone chain** ($O(n \log n)$) convex hull, local-metre projection, and shoelace area
- **Point editing**: Drag markers, delete points, undo/redo, and location-aware sample farm
- **Farmer tools**: Metres/feet and acres-guntas/hectares/m² units, clickable gate placement, 4 fence presets, terrain/slope allowance, editable material rates, per-edge post counts, saved farms (`localStorage`), WhatsApp list, printable PDF report (with corner numbers, gate badge, and landmark notes), and English/Telugu/Hindi languages
- **Field & explainability tools**: Step-by-step Monotone chain animation (play/pause/step/reset), inward bend warning with walked-path overlay, point role inspector (corner / edge / inside), Walk my field GPS with accuracy display, landmark notes, budget comparison mode, and offline service worker + local calculator fallback

## How to run
```bash
npm install
npm run dev:backend
npm run dev:frontend
```

## Tests and benchmark
```bash
npm test
npm run build
npm run benchmark
```
