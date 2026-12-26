import { useState, type ChangeEvent } from 'react';
import type { LatLng } from '../types/fence';
import {
  buildGeoJson,
  buildKml,
  parseGeoJsonPoints,
  parseKmlPoints,
} from '../utils/geoImportExport';
import type { SavedFarm } from '../utils/savedFarms';

interface SavedFarmsPanelProps {
  points: LatLng[];
  corners: LatLng[];
  savedFarms: SavedFarm[];
  onSaveFarm: (name: string) => void;
  onLoadFarm: (farm: SavedFarm) => void;
  onDeleteFarm: (id: string) => void;
  onImportPoints: (pts: LatLng[]) => void;
}

function downloadTextFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function SavedFarmsPanel({
  points,
  corners,
  savedFarms,
  onSaveFarm,
  onLoadFarm,
  onDeleteFarm,
  onImportPoints,
}: SavedFarmsPanelProps) {
  const [farmName, setFarmName] = useState('');
  const [geoError, setGeoError] = useState<string | null>(null);

  const handleSave = () => {
    const trimmed = farmName.trim() || `Farm ${savedFarms.length + 1}`;
    onSaveFarm(trimmed);
    setFarmName('');
  };

  const handleGeoImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setGeoError(null);
    try {
      const text = await file.text();
      const lower = file.name.toLowerCase();
      const imported = lower.endsWith('.kml') ? parseKmlPoints(text) : parseGeoJsonPoints(text);
      if (imported.length === 0) {
        setGeoError('No coordinates found in the selected file.');
      } else {
        onImportPoints(imported);
      }
    } catch {
      setGeoError('Could not read KML / GeoJSON file.');
    }
    e.target.value = '';
  };

  return (
    <section className="panel-section" aria-label="Saved farms and KML GeoJSON">
      <h2 className="section-heading">Saved farms &amp; files</h2>

      <div className="search-form" style={{ marginBottom: 10 }}>
        <input
          type="text"
          className="search-input"
          value={farmName}
          onChange={(e) => setFarmName(e.target.value)}
          placeholder="Farm name (e.g. North Plot)"
          aria-label="Farm name"
        />
        <button
          type="button"
          className="btn btn-primary"
          disabled={points.length === 0}
          onClick={handleSave}
        >
          Save
        </button>
      </div>

      {savedFarms.length > 0 && (
        <ul className="saved-list">
          {savedFarms.map((farm) => (
            <li key={farm.id} className="saved-item">
              <button
                type="button"
                className="saved-load-btn"
                onClick={() => onLoadFarm(farm)}
              >
                <span className="saved-name">{farm.name}</span>
                <span className="saved-meta">{farm.points.length} pts</span>
              </button>
              <button
                type="button"
                className="btn-link-danger"
                onClick={() => onDeleteFarm(farm.id)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="button-row" style={{ marginTop: 10 }}>
        <label className="btn btn-secondary" style={{ cursor: 'pointer' }}>
          Import KML / GeoJSON
          <input
            type="file"
            accept=".kml,.geojson,.json"
            className="file-input-hidden"
            onChange={handleGeoImport}
          />
        </label>
        <button
          type="button"
          className="btn btn-secondary"
          disabled={points.length === 0}
          onClick={() =>
            downloadTextFile(
              'farmfence-boundary.geojson',
              buildGeoJson(points, corners),
              'application/geo+json',
            )
          }
        >
          Export GeoJSON
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          disabled={points.length === 0}
          onClick={() =>
            downloadTextFile(
              'farmfence-boundary.kml',
              buildKml(points, corners),
              'application/vnd.google-earth.kml+xml',
            )
          }
        >
          Export KML
        </button>
      </div>

      {geoError && (
        <div className="status-box error" role="alert" style={{ marginTop: 8, marginBottom: 0 }}>
          {geoError}
        </div>
      )}
    </section>
  );
}
