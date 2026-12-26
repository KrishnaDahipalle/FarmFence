import type { FenceResult } from '../types/fence';

interface ResultPanelProps {
  result: FenceResult | null;
  computing: boolean;
  error: string | null;
}

const SQ_METERS_PER_ACRE = 4046.86;

export function ResultPanel({ result, computing, error }: ResultPanelProps) {
  if (error) {
    return (
      <section className="panel-section" aria-label="Fence result">
        <h2 className="section-heading">Fence result</h2>
        <div className="status-box error" role="alert">
          {error}
        </div>
      </section>
    );
  }

  if (computing) {
    return (
      <section className="panel-section" aria-label="Fence result">
        <h2 className="section-heading">Fence result</h2>
        <div className="status-box">Calculating fence boundary...</div>
      </section>
    );
  }

  if (!result) {
    return (
      <section className="panel-section" aria-label="Fence result">
        <h2 className="section-heading">Fence result</h2>
        <div className="status-box">
          Mark at least 3 distinct corners on the map, paste coordinates, or upload a CSV.
        </div>
      </section>
    );
  }

  if (result.status !== 'ok') {
    return (
      <section className="panel-section" aria-label="Fence result">
        <h2 className="section-heading">Fence result</h2>
        <div className="status-box warn" role="status">
          {result.message}
        </div>
      </section>
    );
  }

  const acres = result.areaSqMeters / SQ_METERS_PER_ACRE;
  const guntas = (acres - Math.floor(acres)) * 40;

  return (
    <section className="panel-section" aria-label="Fence result">
      <h2 className="section-heading">Fence result</h2>

      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-label">Fence length</div>
          <div className="metric-value">{result.perimeterMeters.toFixed(1)} m</div>
          <div className="metric-sub">{result.cornersLatLng.length} corners</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Enclosed area</div>
          <div className="metric-value">
            {Math.floor(acres)} ac {guntas.toFixed(1)} g
          </div>
          <div className="metric-sub">{Math.round(result.areaSqMeters).toLocaleString()} m²</div>
        </div>
      </div>

      <div className="algo-box">
        <div>
          <strong>Boundary method:</strong> Monotone chain (O(n log n))
        </div>
        <div>Orientation tests: {result.monotoneCalls.toLocaleString()}</div>
      </div>

      <details>
        <summary style={{ cursor: 'pointer', fontWeight: 600, fontSize: 14, marginBottom: 8 }}>
          Corners in anticlockwise order ({result.cornersLatLng.length})
        </summary>
        <ol className="corners-list">
          {result.cornersLatLng.map((c, idx) => (
            <li key={idx}>
              {c.lat.toFixed(6)}, {c.lng.toFixed(6)}
            </li>
          ))}
        </ol>
      </details>

      <div className="honesty-note">
        <strong>Honesty note:</strong> FarmFence draws the shortest closed fence around the marked
        points. It is not a land survey or a legal boundary. If the field bends inwards, the fence
        cuts across the bend and may take in a neighbour’s land.
      </div>
    </section>
  );
}
