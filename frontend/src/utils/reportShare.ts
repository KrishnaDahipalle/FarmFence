import type { FenceResult, GatePlacement } from '../types/fence';
import {
  FENCE_PRESETS,
  SLOPE_ALLOWANCES,
  type CostConfig,
  type CostEstimate,
} from './costCalculator';
import { formatArea, formatLength, type AreaUnit, type LengthUnit } from './units';

interface ReportInput {
  result: FenceResult;
  estimate: CostEstimate;
  config: CostConfig;
  gate: GatePlacement | null;
  lengthUnit: LengthUnit;
  areaUnit: AreaUnit;
}

export function buildWhatsAppText({
  result,
  estimate,
  config,
  gate,
  lengthUnit,
  areaUnit,
}: ReportInput): string {
  const preset = FENCE_PRESETS[config.presetId];
  const slope = SLOPE_ALLOWANCES[config.slopeId];
  const lines = [
    `*FarmFence Material List*`,
    `Fence type: ${preset.name} (${config.rows} rows)`,
    `Perimeter: ${formatLength(result.perimeterMeters, lengthUnit)}`,
    `Enclosed area: ${formatArea(result.areaSqMeters, areaUnit)}`,
    `Terrain: ${slope.label}, Wastage: ${config.wastagePercent}%`,
    gate ? `Gate: Side ${gate.edgeIndex + 1} (${gate.widthMeters} m)` : `Gate: None`,
    ``,
    `*Materials*`,
    `- Wire: ${Math.ceil(estimate.wireLengthMeters)} m (Rs. ${Math.round(estimate.wireCost).toLocaleString('en-IN')})`,
    `- Posts: ${estimate.totalPosts} total (${estimate.cornerPosts} corner + ${estimate.intermediatePosts} side${estimate.gatePosts > 0 ? ` + ${estimate.gatePosts} gate` : ''}) (Rs. ${Math.round(estimate.postsCost).toLocaleString('en-IN')})`,
    `- Labour: Rs. ${Math.round(estimate.labourCost).toLocaleString('en-IN')}`,
    ...(estimate.gatePosts > 0
      ? [`- Gate: Rs. ${Math.round(estimate.gateCost).toLocaleString('en-IN')}`]
      : []),
    `*Estimated Total: Rs. ${Math.round(estimate.totalCost).toLocaleString('en-IN')}*${config.ratesEdited ? '' : ' (sample rates)'}`,
    ``,
    `*Per-side spacing (${config.postSpacingMeters} m):*`,
    ...estimate.edges.map(
      (e) => `- ${e.label}: ${formatLength(e.lengthMeters, lengthUnit)}, ${e.intermediatePosts} side posts${e.hasGate ? ' [Gate]' : ''}`,
    ),
    ``,
    `Note: Shortest closed fence around marked points; not a legal boundary survey.`,
  ];

  return lines.join('\n');
}

function buildBoundarySvg(result: FenceResult): string {
  const pts = result.corners2D;
  if (pts.length < 3) return '';
  const minX = Math.min(...pts.map((p) => p.x));
  const maxX = Math.max(...pts.map((p) => p.x));
  const minY = Math.min(...pts.map((p) => p.y));
  const maxY = Math.max(...pts.map((p) => p.y));
  const span = Math.max(1, maxX - minX, maxY - minY);
  const size = 220;
  const pad = 20;
  const scale = (size - pad * 2) / span;

  const polyPts = pts
    .map((p) => {
      const sx = pad + (p.x - minX) * scale;
      const sy = size - pad - (p.y - minY) * scale;
      return `${sx.toFixed(1)},${sy.toFixed(1)}`;
    })
    .join(' ');

  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="border:1px solid #cfc8b8;background:#f7f5ef;">
    <polygon points="${polyPts}" fill="#ffd40033" stroke="#1e5631" stroke-width="2.5" />
  </svg>`;
}

export function openPrintPdfReport(input: ReportInput): void {
  const { result, estimate, config, gate, lengthUnit, areaUnit } = input;
  const preset = FENCE_PRESETS[config.presetId];
  const svg = buildBoundarySvg(result);

  const edgeRows = estimate.edges
    .map(
      (e) =>
        `<tr><td>${e.label}${e.hasGate ? ' (Gate)' : ''}</td><td>${formatLength(e.lengthMeters, lengthUnit)}</td><td>${e.intermediatePosts}</td></tr>`,
    )
    .join('');

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>FarmFence Material Report</title>
  <style>
    body { font-family: Arial, sans-serif; color: #1e1b16; margin: 24px; }
    h1 { margin: 0 0 4px; color: #1e5631; }
    .meta { color: #575044; margin-bottom: 16px; font-size: 14px; }
    .top { display: flex; gap: 20px; align-items: flex-start; margin-bottom: 18px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 14px; }
    th, td { border: 1px solid #cfc8b8; padding: 8px 10px; text-align: left; }
    th { background: #ede9de; }
    td:last-child, th:last-child { text-align: right; }
    .note { padding: 10px 12px; background: #f7f5ef; border-left: 4px solid #1e1b16; font-size: 13px; }
  </style>
</head>
<body>
  <h1>FarmFence — Material &amp; Cost Report</h1>
  <div class="meta">${preset.name} · ${config.rows} rows · ${config.ratesEdited ? 'Custom shop rates' : 'Sample rates'}</div>
  <div class="top">
    ${svg}
    <div>
      <p><strong>Perimeter:</strong> ${formatLength(result.perimeterMeters, lengthUnit)}</p>
      <p><strong>Area:</strong> ${formatArea(result.areaSqMeters, areaUnit)} (${Math.round(result.areaSqMeters).toLocaleString()} m²)</p>
      <p><strong>Gate:</strong> ${gate ? `Side ${gate.edgeIndex + 1} (${gate.widthMeters} m)` : 'None'}</p>
      <p><strong>Estimated Total:</strong> Rs. ${Math.round(estimate.totalCost).toLocaleString('en-IN')}</p>
    </div>
  </div>
  <h3>Material List</h3>
  <table>
    <tr><th>Item</th><th>Quantity</th><th>Estimated Cost</th></tr>
    <tr><td>Wire (${config.rows} rows, ${config.wastagePercent}% wastage, ${SLOPE_ALLOWANCES[config.slopeId].label})</td><td>${Math.ceil(estimate.wireLengthMeters)} m</td><td>Rs. ${Math.round(estimate.wireCost).toLocaleString('en-IN')}</td></tr>
    <tr><td>Posts (${estimate.cornerPosts} corner + ${estimate.intermediatePosts} side${estimate.gatePosts > 0 ? ` + ${estimate.gatePosts} gate` : ''})</td><td>${estimate.totalPosts}</td><td>Rs. ${Math.round(estimate.postsCost).toLocaleString('en-IN')}</td></tr>
    <tr><td>Labour</td><td>${Math.round(result.perimeterMeters - estimate.effectiveGateWidthMeters)} m</td><td>Rs. ${Math.round(estimate.labourCost).toLocaleString('en-IN')}</td></tr>
    ${estimate.gatePosts > 0 ? `<tr><td>Gate</td><td>1</td><td>Rs. ${Math.round(estimate.gateCost).toLocaleString('en-IN')}</td></tr>` : ''}
    <tr><th>Total</th><th></th><th>Rs. ${Math.round(estimate.totalCost).toLocaleString('en-IN')}</th></tr>
  </table>
  <h3>Per-Edge Breakdown (Spacing: ${config.postSpacingMeters} m)</h3>
  <table>
    <tr><th>Side</th><th>Length</th><th>Side Posts</th></tr>
    ${edgeRows}
  </table>
  <div class="note">
    <strong>Honesty note:</strong> FarmFence draws the shortest closed fence around the marked points. It is not a land survey or a legal boundary. If the field bends inwards, the fence cuts across the bend and may take in a neighbour's land.
  </div>
  <script>window.onload = () => window.print();</script>
</body>
</html>`;

  const win = window.open('', '_blank', 'width=820,height=720');
  if (win) {
    win.document.write(html);
    win.document.close();
  }
}
