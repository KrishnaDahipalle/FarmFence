import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

type Layout = 'square' | 'circle';

interface WorkerOutput {
  layout: Layout;
  size: number;
  algorithm: 'monotone';
  medianTimeMs: number;
  orientationCalls: number;
  hullSize: number;
  peakMemoryMb: number;
}

const SIZES = [1_000, 10_000, 50_000, 100_000, 500_000];
const LAYOUTS: Layout[] = ['square', 'circle'];
const RUNS = 5;
const SEED = 20261226;

function runWorker(layout: Layout, size: number): WorkerOutput {
  const tsxCli = join(process.cwd(), 'node_modules', 'tsx', 'dist', 'cli.mjs');
  const res = spawnSync(
    process.execPath,
    [tsxCli, 'scripts/benchmarkWorker.ts', layout, String(size), String(RUNS), String(SEED)],
    {
      cwd: process.cwd(),
      encoding: 'utf8',
      shell: false,
      maxBuffer: 10 * 1024 * 1024,
    },
  );

  if (res.status !== 0) {
    throw new Error(`Worker failed for ${layout} ${size}: ${res.stderr || res.stdout}`);
  }

  return JSON.parse(res.stdout.trim()) as WorkerOutput;
}

function buildSvgChart(layout: Layout, rows: WorkerOutput[]): string {
  const width = 760;
  const height = 420;
  const padLeft = 80;
  const padRight = 30;
  const padTop = 50;
  const padBottom = 65;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const layoutRows = rows.filter((r) => r.layout === layout).sort((a, b) => a.size - b.size);
  const maxTime = Math.max(1, ...layoutRows.map((r) => r.medianTimeMs));

  const xPos = (size: number) => {
    const idx = SIZES.indexOf(size);
    return padLeft + (idx / (SIZES.length - 1)) * plotW;
  };
  const yPos = (ms: number) => padTop + plotH - (ms / maxTime) * plotH;

  const polyline = layoutRows
    .map((p) => `${xPos(p.size).toFixed(1)},${yPos(p.medianTimeMs).toFixed(1)}`)
    .join(' ');

  const gridLines = Array.from({ length: 6 }, (_, i) => {
    const val = (maxTime * i) / 5;
    const y = yPos(val);
    return `
      <line x1="${padLeft}" y1="${y.toFixed(1)}" x2="${width - padRight}" y2="${y.toFixed(1)}" stroke="#e0dbd0" stroke-width="1" />
      <text x="${padLeft - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="#3a332a">${val.toFixed(1)}</text>
    `;
  }).join('');

  const xLabels = SIZES.map((s) => {
    const x = xPos(s);
    return `
      <line x1="${x.toFixed(1)}" y1="${padTop}" x2="${x.toFixed(1)}" y2="${padTop + plotH}" stroke="#f0ece3" stroke-width="1" />
      <text x="${x.toFixed(1)}" y="${padTop + plotH + 22}" text-anchor="middle" font-size="11" fill="#3a332a">${s.toLocaleString('en-IN')}</text>
    `;
  }).join('');

  const dots = layoutRows
    .map(
      (p) =>
        `<circle cx="${xPos(p.size).toFixed(1)}" cy="${yPos(p.medianTimeMs).toFixed(1)}" r="4.5" fill="#1e5631" />`,
    )
    .join('');

  const title =
    layout === 'square'
      ? 'Monotone Chain Time vs Points — Random in Square (Median of 5 runs)'
      : 'Monotone Chain Time vs Points — Points on Circle (Median of 5 runs)';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="100%" height="100%" fill="#f7f5ef" />
  <text x="${width / 2}" y="28" text-anchor="middle" font-family="sans-serif" font-size="15" font-weight="700" fill="#1e1b16">${title}</text>
  ${gridLines}
  ${xLabels}
  <line x1="${padLeft}" y1="${padTop}" x2="${padLeft}" y2="${padTop + plotH}" stroke="#1e1b16" stroke-width="1.5" />
  <line x1="${padLeft}" y1="${padTop + plotH}" x2="${width - padRight}" y2="${padTop + plotH}" stroke="#1e1b16" stroke-width="1.5" />
  <polyline fill="none" stroke="#1e5631" stroke-width="2.5" points="${polyline}" />
  ${dots}
  <text x="${width / 2}" y="${height - 14}" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#1e1b16">Number of points</text>
  <text x="20" y="${padTop + plotH / 2}" text-anchor="middle" transform="rotate(-90 20 ${padTop + plotH / 2})" font-family="sans-serif" font-size="12" fill="#1e1b16">Median time (ms)</text>
</svg>`;
}

function main() {
  const outDir = join(process.cwd(), 'benchmark-output');
  mkdirSync(outDir, { recursive: true });

  const rows: WorkerOutput[] = [];
  for (const layout of LAYOUTS) {
    for (const size of SIZES) {
      const out = runWorker(layout, size);
      rows.push(out);
      console.log(`[${layout}] n=${size}: monotone=${out.medianTimeMs}ms, hull=${out.hullSize}`);
    }
  }

  const csvHeader = 'layout,size,algorithm,median_time_ms,orientation_calls,hull_size,peak_memory_mb';
  const csvLines = rows.map((r) =>
    [r.layout, r.size, r.algorithm, r.medianTimeMs, r.orientationCalls, r.hullSize, r.peakMemoryMb].join(','),
  );

  writeFileSync(join(outDir, 'benchmark-results.csv'), [csvHeader, ...csvLines].join('\n'), 'utf8');
  writeFileSync(join(outDir, 'benchmark-square.svg'), buildSvgChart('square', rows), 'utf8');
  writeFileSync(join(outDir, 'benchmark-circle.svg'), buildSvgChart('circle', rows), 'utf8');

  console.log('\nSaved Monotone chain CSV and SVG charts to benchmark-output/');
}

main();
