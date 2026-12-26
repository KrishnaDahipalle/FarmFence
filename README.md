# FarmFence

Farm boundary planner with a separated **frontend** and **backend** structure.

## Project Structure
- `frontend/` — Vite + React + TypeScript + Leaflet UI (`frontend/src/components`, `frontend/src/api`, `frontend/src/utils`, `frontend/src/styles`)
- `backend/` — Node + TypeScript HTTP API (`backend/src/server.ts`, `backend/src/routes`, `backend/src/geometry`)
- `tests/` — Vitest geometry test suite
- `scripts/` — Node benchmark script for Monotone chain

## What works (Stage 1)
- Interactive satellite map (Leaflet + Esri World Imagery with attribution)
- Three ways to add boundary points: tap the map, type or paste `lat, lng` (including Google Maps links), or upload a CSV
- Backend `/api/fence` endpoint running the optimized **Monotone chain** ($O(n \log n)$) convex hull, local metre projection, and shoelace area calculation
- Result panel showing fence length, enclosed area (acres, guntas, and m²), anticlockwise corners, orientation test count, and the boundary honesty note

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
