import { useState } from 'react';
import type { FenceResult, GatePlacement, LatLng } from '../types/fence';
import {
  calculateCostEstimate,
  createDefaultCostConfig,
  FENCE_PRESETS,
  SLOPE_ALLOWANCES,
  type CostConfig,
  type CostEstimate,
  type FencePresetId,
  type SlopePresetId,
} from '../utils/costCalculator';
import { buildWhatsAppText, openPrintPdfReport } from '../utils/reportShare';
import type { Translations } from '../utils/i18n';
import { formatLength, type AreaUnit, type LengthUnit } from '../utils/units';

interface CostEstimatorPanelProps {
  t: Translations;
  result: FenceResult | null;
  points: LatLng[];
  config: CostConfig;
  estimate: CostEstimate | null;
  gate: GatePlacement | null;
  lengthUnit: LengthUnit;
  areaUnit: AreaUnit;
  onSelectPreset: (presetId: FencePresetId) => void;
  onUpdateConfig: (patch: Partial<CostConfig>) => void;
}

function formatRupees(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function CostEstimatorPanel({
  t,
  result,
  points,
  config,
  estimate,
  gate,
  lengthUnit,
  areaUnit,
  onSelectPreset,
  onUpdateConfig,
}: CostEstimatorPanelProps) {
  const [budgetText, setBudgetText] = useState('');
  const hasGate = gate !== null;
  const budgetAmount = Number(budgetText);
  const hasBudget = budgetText.trim().length > 0 && Number.isFinite(budgetAmount) && budgetAmount > 0;
  return (
    <section className="panel-section" aria-label="Material and cost estimator">
      <h2 className="section-heading">{t.materialsHeading}</h2>

      <div className="form-grid">
        <label className="field-label">
          {t.fenceType}
          <select
            className="field-input"
            value={config.presetId}
            onChange={(e) => onSelectPreset(e.target.value as FencePresetId)}
          >
            {Object.values(FENCE_PRESETS).map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>

        <label className="field-label">
          {t.terrainSlope}
          <select
            className="field-input"
            value={config.slopeId}
            onChange={(e) => onUpdateConfig({ slopeId: e.target.value as SlopePresetId })}
          >
            {(Object.keys(SLOPE_ALLOWANCES) as SlopePresetId[]).map((id) => (
              <option key={id} value={id}>
                {SLOPE_ALLOWANCES[id].label}
              </option>
            ))}
          </select>
        </label>

        <label className="field-label">
          {t.wireRows}
          <input
            type="number"
            min={1}
            max={20}
            className="field-input"
            value={config.rows}
            onChange={(e) => onUpdateConfig({ rows: Math.max(1, Number(e.target.value) || 1) })}
          />
        </label>

        <label className="field-label">
          {t.postSpacing}
          <input
            type="number"
            min={0.5}
            max={20}
            step={0.5}
            className="field-input"
            value={config.postSpacingMeters}
            onChange={(e) =>
              onUpdateConfig({ postSpacingMeters: Math.max(0.5, Number(e.target.value) || 0.5) })
            }
          />
        </label>

        <label className="field-label">
          {t.wastage}
          <input
            type="number"
            min={0}
            max={30}
            step={1}
            className="field-input"
            value={config.wastagePercent}
            onChange={(e) =>
              onUpdateConfig({ wastagePercent: Math.max(0, Number(e.target.value) || 0) })
            }
          />
        </label>

        <label className="field-label">
          Budget limit (₹)
          <input
            type="number"
            min={0}
            step={1000}
            className="field-input"
            placeholder="Optional"
            value={budgetText}
            onChange={(e) => setBudgetText(e.target.value)}
          />
        </label>
      </div>

      <div className="rates-header">
        <span className="rates-title">{t.localRates}</span>
        <span className={`rate-badge ${config.ratesEdited ? 'edited' : 'sample'}`}>
          {config.ratesEdited ? t.customRatesBadge : t.sampleRatesBadge}
        </span>
      </div>

      <div className="form-grid">
        <label className="field-label">
          Wire (₹ / m)
          <input
            type="number"
            min={0}
            className="field-input"
            value={config.wirePricePerMeter}
            onChange={(e) =>
              onUpdateConfig({
                wirePricePerMeter: Math.max(0, Number(e.target.value) || 0),
                ratesEdited: true,
              })
            }
          />
        </label>

        <label className="field-label">
          Post (₹ / post)
          <input
            type="number"
            min={0}
            className="field-input"
            value={config.postPriceEach}
            onChange={(e) =>
              onUpdateConfig({
                postPriceEach: Math.max(0, Number(e.target.value) || 0),
                ratesEdited: true,
              })
            }
          />
        </label>

        {hasGate && (
          <label className="field-label">
            Gate (₹)
            <input
              type="number"
              min={0}
              className="field-input"
              value={config.gatePrice}
              onChange={(e) =>
                onUpdateConfig({
                  gatePrice: Math.max(0, Number(e.target.value) || 0),
                  ratesEdited: true,
                })
              }
            />
          </label>
        )}
      </div>

      {estimate && (
        <div className="cost-summary">
          <div className="metric-card total-cost-card">
            <div className="metric-label">{t.estimatedTotal}</div>
            <div className="metric-value">{formatRupees(estimate.totalCost)}</div>
            <div className="metric-sub">
              {formatLength(estimate.wireLengthMeters, lengthUnit)} wire · {estimate.totalPosts}{' '}
              posts
            </div>
          </div>

          <table className="breakdown-table" aria-label="Material cost breakdown">
            <tbody>
              <tr>
                <td>Wire ({Math.ceil(estimate.wireLengthMeters)} m)</td>
                <td>{formatRupees(estimate.wireCost)}</td>
              </tr>
              <tr>
                <td>
                  Posts ({estimate.cornerPosts} corner + {estimate.intermediatePosts} side
                  {estimate.gatePosts > 0 ? ` + ${estimate.gatePosts} gate` : ''})
                </td>
                <td>{formatRupees(estimate.postsCost)}</td>
              </tr>
              {estimate.gatePosts > 0 && (
                <tr>
                  <td>Gate</td>
                  <td>{formatRupees(estimate.gateCost)}</td>
                </tr>
              )}
            </tbody>
          </table>

          <details style={{ marginTop: 10 }}>
            <summary style={{ cursor: 'pointer', fontWeight: 600, fontSize: 14 }}>
              Per-edge distance &amp; posts ({estimate.edges.length} sides)
            </summary>
            <table className="breakdown-table" style={{ marginTop: 8 }}>
              <thead>
                <tr>
                  <th>Side</th>
                  <th>Length</th>
                  <th>Side posts</th>
                </tr>
              </thead>
              <tbody>
                {estimate.edges.map((edge) => (
                  <tr key={edge.edgeIndex}>
                    <td>
                      {edge.label}
                      {edge.hasGate ? ' (Gate)' : ''}
                    </td>
                    <td>{formatLength(edge.lengthMeters, lengthUnit)}</td>
                    <td>{edge.intermediatePosts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
          {hasBudget && result && result.status === 'ok' && (
            <div className="budget-box">
              <div className="rates-title" style={{ marginBottom: 6 }}>
                Fence types within {formatRupees(budgetAmount)}
              </div>
              <ul className="budget-list">
                {Object.values(FENCE_PRESETS).map((preset) => {
                  const presetCfg = {
                    ...createDefaultCostConfig(preset.id),
                    wastagePercent: config.wastagePercent,
                    slopeId: config.slopeId,
                  };
                  const presetCost = calculateCostEstimate(
                    result.corners2D,
                    gate,
                    presetCfg,
                  ).totalCost;
                  const fits = presetCost <= budgetAmount;
                  return (
                    <li key={preset.id} className="budget-item">
                      <button
                        type="button"
                        className="budget-pick-btn"
                        onClick={() => onSelectPreset(preset.id)}
                      >
                        <span>{preset.name}</span>
                        <span>{formatRupees(presetCost)}</span>
                      </button>
                      <span className={`rate-badge ${fits ? 'edited' : 'sample'}`}>
                        {fits ? 'Fits' : `+${formatRupees(presetCost - budgetAmount)}`}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {estimate && result && result.status === 'ok' && (
            <div className="button-row" style={{ marginTop: 12 }}>
              <a
                className="btn btn-primary"
                style={{ textDecoration: 'none', flex: '1 1 140px' }}
                href={`https://wa.me/?text=${encodeURIComponent(
                  buildWhatsAppText({
                    result,
                    estimate,
                    config,
                    gate,
                    points,
                    lengthUnit,
                    areaUnit,
                  }),
                )}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t.sendWhatsApp}
              </a>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ flex: '1 1 140px' }}
                onClick={() =>
                  openPrintPdfReport({
                    result,
                    estimate,
                    config,
                    gate,
                    points,
                    lengthUnit,
                    areaUnit,
                  })
                }
              >
                {t.getPdf}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
