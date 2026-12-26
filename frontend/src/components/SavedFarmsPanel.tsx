import { useState } from 'react';
import type { LatLng } from '../types/fence';
import type { Translations } from '../utils/i18n';
import type { SavedFarm } from '../utils/savedFarms';

interface SavedFarmsPanelProps {
  t: Translations;
  points: LatLng[];
  savedFarms: SavedFarm[];
  onSaveFarm: (name: string) => void;
  onLoadFarm: (farm: SavedFarm) => void;
  onDeleteFarm: (id: string) => void;
}

export function SavedFarmsPanel({
  t,
  points,
  savedFarms,
  onSaveFarm,
  onLoadFarm,
  onDeleteFarm,
}: SavedFarmsPanelProps) {
  const [farmName, setFarmName] = useState('');

  const handleSave = () => {
    const trimmed = farmName.trim() || `Farm ${savedFarms.length + 1}`;
    onSaveFarm(trimmed);
    setFarmName('');
  };

  return (
    <section className="panel-section" aria-label="Saved farms">
      <h2 className="section-heading">{t.savedFarmsHeading}</h2>

      <div className="search-form" style={{ marginBottom: savedFarms.length > 0 ? 10 : 0 }}>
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
          {t.saveBtn}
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
    </section>
  );
}
