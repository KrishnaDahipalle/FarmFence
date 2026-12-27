import type { FenceResult, GatePlacement } from '../types/fence';
import type { Translations } from '../utils/i18n';
import { formatArea, formatLength, type AreaUnit, type LengthUnit } from '../utils/units';

interface ResultPanelProps {
  t: Translations;
  result: FenceResult | null;
  computing: boolean;
  error: string | null;
  lengthUnit: LengthUnit;
  areaUnit: AreaUnit;
  gate: GatePlacement | null;
  onChangeLengthUnit: (unit: LengthUnit) => void;
  onChangeAreaUnit: (unit: AreaUnit) => void;
  onChangeGateWidth: (widthMeters: number) => void;
  onRemoveGate: () => void;
}

export function ResultPanel({
  t,
  result,
  computing,
  error,
  lengthUnit,
  areaUnit,
  gate,
  onChangeLengthUnit,
  onChangeAreaUnit,
  onChangeGateWidth,
  onRemoveGate,
}: ResultPanelProps) {
  if (error) {
    return (
      <section className="panel-section" aria-label="Fence result">
        <h2 className="section-heading">{t.resultHeading}</h2>
        <div className="status-box error" role="alert">
          {error}
        </div>
      </section>
    );
  }

  if (computing) {
    return (
      <section className="panel-section" aria-label="Fence result">
        <h2 className="section-heading">{t.resultHeading}</h2>
        <div className="status-box">Calculating fence boundary...</div>
      </section>
    );
  }

  if (!result) {
    return (
      <section className="panel-section" aria-label="Fence result">
        <h2 className="section-heading">{t.resultHeading}</h2>
        <div className="status-box">
          Mark at least 3 distinct corners on the map, paste coordinates, upload a CSV, or load the
          sample farm.
        </div>
      </section>
    );
  }

  if (result.status !== 'ok') {
    return (
      <section className="panel-section" aria-label="Fence result">
        <h2 className="section-heading">{t.resultHeading}</h2>
        <div className="status-box warn" role="status">
          {result.message}
        </div>
      </section>
    );
  }

  const cornerCount = result.cornersLatLng.length;
  const gateEdgeLabel =
    gate && gate.edgeIndex < cornerCount
      ? `Side ${gate.edgeIndex + 1}→${((gate.edgeIndex + 1) % cornerCount) + 1}`
      : null;

  return (
    <section className="panel-section" aria-label="Fence result">
      <h2 className="section-heading">{t.resultHeading}</h2>

      <div className="unit-bar">
        <div className="unit-group" role="group" aria-label="Length unit">
          <button
            type="button"
            className={`unit-pill ${lengthUnit === 'm' ? 'active' : ''}`}
            onClick={() => onChangeLengthUnit('m')}
          >
            Metres
          </button>
          <button
            type="button"
            className={`unit-pill ${lengthUnit === 'ft' ? 'active' : ''}`}
            onClick={() => onChangeLengthUnit('ft')}
          >
            Feet
          </button>
        </div>
        <div className="unit-group" role="group" aria-label="Area unit">
          <button
            type="button"
            className={`unit-pill ${areaUnit === 'ac_g' ? 'active' : ''}`}
            onClick={() => onChangeAreaUnit('ac_g')}
          >
            Ac / Gunta
          </button>
          <button
            type="button"
            className={`unit-pill ${areaUnit === 'ha' ? 'active' : ''}`}
            onClick={() => onChangeAreaUnit('ha')}
          >
            Hectares
          </button>
          <button
            type="button"
            className={`unit-pill ${areaUnit === 'sqm' ? 'active' : ''}`}
            onClick={() => onChangeAreaUnit('sqm')}
          >
            m²
          </button>
        </div>
      </div>

      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-label">{t.fenceLength}</div>
          <div className="metric-value">{formatLength(result.perimeterMeters, lengthUnit)}</div>
          <div className="metric-sub">
            {cornerCount} {t.cornersLabel}
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-label">{t.enclosedArea}</div>
          <div className="metric-value">{formatArea(result.areaSqMeters, areaUnit)}</div>
          <div className="metric-sub">{Math.round(result.areaSqMeters).toLocaleString()} m²</div>
        </div>
      </div>

      {result.inwardBend?.applicable && result.inwardBend.hasInwardBend && (
        <div className="status-box warn" role="status">
          <strong>Inward bend detected:</strong> The shortest fence encloses{' '}
          <strong>{formatArea(result.inwardBend.extraAreaSqMeters, areaUnit)}</strong> (
          {Math.round(result.inwardBend.extraAreaSqMeters).toLocaleString()} m²) more than your
          walked path (dashed orange line).
        </div>
      )}

      <div className="algo-box">
        {gateEdgeLabel && gate ? (
          <div className="gate-row">
            <div>
              <strong>Gate:</strong> {gateEdgeLabel}
            </div>
            <label className="gate-width-label">
              Width (m):
              <input
                type="number"
                min={0.5}
                max={20}
                step={0.5}
                className="gate-width-input"
                value={gate.widthMeters}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (Number.isFinite(val) && val > 0) onChangeGateWidth(val);
                }}
              />
            </label>
            <button type="button" className="btn-link-danger" onClick={onRemoveGate}>
              {t.removeGate}
            </button>
          </div>
        ) : (
          <div>
            <strong>Gate:</strong> {t.gateTapHint}
          </div>
        )}
      </div>

      <details>
        <summary style={{ cursor: 'pointer', fontWeight: 600, fontSize: 14, marginBottom: 8 }}>
          Corners in anticlockwise order ({cornerCount})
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
        <strong>{t.honestyTitle}</strong> {t.honestyBody}
      </div>
    </section>
  );
}
