import { useEffect, useState } from 'react';
import { calculateFence } from './api/fenceApi';
import { FarmMap, type FocusTarget } from './components/FarmMap';
import { PointInputPanel } from './components/PointInputPanel';
import { ResultPanel } from './components/ResultPanel';
import { SearchLocationBar } from './components/SearchLocationBar';
import type { FenceResult, LatLng } from './types/fence';

export function App() {
  const [points, setPoints] = useState<LatLng[]>([]);
  const [mapTapEnabled, setMapTapEnabled] = useState(true);
  const [focusTarget, setFocusTarget] = useState<FocusTarget | null>(null);
  const [result, setResult] = useState<FenceResult | null>(null);
  const [computing, setComputing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (points.length === 0) {
      setResult(null);
      setError(null);
      setComputing(false);
      return;
    }

    const controller = new AbortController();
    setComputing(true);
    setError(null);

    calculateFence(points, controller.signal)
      .then((data) => {
        setResult(data);
        setComputing(false);
      })
      .catch((err: unknown) => {
        if ((err as Error).name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Failed to calculate fence.');
        setComputing(false);
      });

    return () => {
      controller.abort();
    };
  }, [points]);

  const handleMapTap = (pt: LatLng) => {
    setPoints((prev) => [...prev, pt]);
  };

  const handleAddPoints = (newPoints: LatLng[]) => {
    setPoints((prev) => [...prev, ...newPoints]);
  };

  const handleClearPoints = () => {
    setPoints([]);
  };

  const handleSelectLocation = (loc: { lat: number; lng: number; label: string }) => {
    setFocusTarget({
      lat: loc.lat,
      lng: loc.lng,
      label: loc.label,
      key: Date.now(),
    });
  };

  const corners = result?.status === 'ok' ? result.cornersLatLng : [];

  return (
    <div className="app-shell">
      <FarmMap
        points={points}
        corners={corners}
        focusTarget={focusTarget}
        mapTapEnabled={mapTapEnabled}
        onMapTap={handleMapTap}
      />
      <aside className="side-sheet" aria-label="FarmFence planner controls">
        <header className="sheet-header">
          <h1 className="sheet-title">FarmFence</h1>
          <p className="sheet-subtitle">Farm boundary planner</p>
        </header>
        <SearchLocationBar onSelectLocation={handleSelectLocation} />
        <PointInputPanel
          pointCount={points.length}
          mapTapEnabled={mapTapEnabled}
          onSetMapTapEnabled={setMapTapEnabled}
          onAddPoints={handleAddPoints}
          onClearPoints={handleClearPoints}
        />
        <ResultPanel result={result} computing={computing} error={error} />
      </aside>
    </div>
  );
}

export default App;
