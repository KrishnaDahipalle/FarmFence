import { useState, type ChangeEvent } from 'react';
import type { LatLng } from '../types/fence';
import type { Translations } from '../utils/i18n';
import { parseCoordinateText, parseCsvCoordinates } from '../utils/pointParser';

type InputMode = 'map' | 'text' | 'csv';

interface PointInputPanelProps {
  t: Translations;
  pointCount: number;
  mapTapEnabled: boolean;
  loadingSample: boolean;
  canUndo: boolean;
  canRedo: boolean;
  onSetMapTapEnabled: (enabled: boolean) => void;
  onAddPoints: (newPoints: LatLng[]) => void;
  onLoadSample: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onClearPoints: () => void;
}

export function PointInputPanel({
  t,
  pointCount,
  mapTapEnabled,
  loadingSample,
  canUndo,
  canRedo,
  onSetMapTapEnabled,
  onAddPoints,
  onLoadSample,
  onUndo,
  onRedo,
  onClearPoints,
}: PointInputPanelProps) {
  const [mode, setMode] = useState<InputMode>('map');
  const [coordText, setCoordText] = useState('');
  const [parseErrors, setParseErrors] = useState<string[]>([]);

  const handleModeChange = (nextMode: InputMode) => {
    setMode(nextMode);
    setParseErrors([]);
    onSetMapTapEnabled(nextMode === 'map');
  };

  const handleAddText = () => {
    const { points, errors } = parseCoordinateText(coordText);
    setParseErrors(errors);
    if (points.length > 0) {
      onAddPoints(points);
      if (errors.length === 0) {
        setCoordText('');
      }
    } else if (errors.length === 0) {
      setParseErrors(['Enter at least one "lat, lng" coordinate pair.']);
    }
  };

  const handleCsvUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const { points, errors } = parseCsvCoordinates(text);
    setParseErrors(errors);
    if (points.length > 0) {
      onAddPoints(points);
    }
    e.target.value = '';
  };

  return (
    <section className="panel-section" aria-label="Add boundary points">
      <h2 className="section-heading">
        {t.addPointsHeading} ({pointCount})
      </h2>

      <div className="input-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'map'}
          className={`tab-btn ${mode === 'map' ? 'active' : ''}`}
          onClick={() => handleModeChange('map')}
        >
          {t.tabMap}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'text'}
          className={`tab-btn ${mode === 'text' ? 'active' : ''}`}
          onClick={() => handleModeChange('text')}
        >
          {t.tabText}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'csv'}
          className={`tab-btn ${mode === 'csv' ? 'active' : ''}`}
          onClick={() => handleModeChange('csv')}
        >
          {t.tabCsv}
        </button>
      </div>

      {mode === 'map' && (
        <div>
          <p className="helper-text">
            Tap anywhere on the satellite map to mark a corner. Drag a pin to move it, or tap a
            pin to delete it.
          </p>
          <div className="button-row">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onSetMapTapEnabled(!mapTapEnabled)}
            >
              {mapTapEnabled ? t.pauseTap : t.markCorner}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={pointCount > 0 || loadingSample}
              onClick={onLoadSample}
            >
              {loadingSample ? t.findingBtn : t.loadSample}
            </button>
          </div>
        </div>
      )}

      {mode === 'text' && (
        <div>
          <p className="helper-text">
            Enter one coordinate per line as <code>lat, lng</code> or paste a Google Maps link.
          </p>
          <textarea
            className="coord-textarea"
            value={coordText}
            onChange={(e) => setCoordText(e.target.value)}
            placeholder={'17.3850, 78.4867\n17.3850, 78.4877\n17.3860, 78.4877\n17.3860, 78.4867'}
            aria-label="Coordinates input"
          />
          <div className="button-row">
            <button type="button" className="btn btn-primary" onClick={handleAddText}>
              Add coordinates
            </button>
          </div>
        </div>
      )}

      {mode === 'csv' && (
        <div>
          <p className="helper-text">
            Upload a CSV with <code>lat,lng</code> columns (header optional).
          </p>
          <div className="button-row">
            <label className="file-label">
              Choose CSV file
              <input
                type="file"
                accept=".csv,text/csv"
                className="file-input-hidden"
                onChange={handleCsvUpload}
              />
            </label>
          </div>
        </div>
      )}

      <div className="button-row" style={{ marginTop: 10 }}>
        <button type="button" className="btn btn-secondary" disabled={!canUndo} onClick={onUndo}>
          {t.undo}
        </button>
        <button type="button" className="btn btn-secondary" disabled={!canRedo} onClick={onRedo}>
          {t.redo}
        </button>
        <button
          type="button"
          className="btn btn-danger"
          disabled={pointCount === 0}
          onClick={onClearPoints}
        >
          {t.clearPoints}
        </button>
      </div>

      {parseErrors.length > 0 && (
        <div className="status-box error" role="alert" style={{ marginTop: 10, marginBottom: 0 }}>
          {parseErrors.map((err, i) => (
            <div key={i}>{err}</div>
          ))}
        </div>
      )}
    </section>
  );
}
