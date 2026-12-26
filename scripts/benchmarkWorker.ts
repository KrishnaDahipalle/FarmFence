import { performance } from 'node:perf_hooks';
import { monotoneChain } from '../backend/src/geometry/monotoneChain';
import type { Point2D } from '../backend/src/geometry/types';

type Layout = 'square' | 'circle';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generatePoints(layout: Layout, size: number, seed: number): Point2D[] {
  const rand = createRng(seed);
  const points: Point2D[] = new Array(size);

  if (layout === 'square') {
    for (let i = 0; i < size; i += 1) {
      points[i] = {
        x: Math.round(rand() * 1_000_000) / 1000,
        y: Math.round(rand() * 1_000_000) / 1000,
      };
    }
  } else {
    const radius = 500;
    for (let i = 0; i < size; i += 1) {
      const angle = (2 * Math.PI * i) / size + rand() * 1e-9;
      points[i] = {
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
      };
    }
  }

  return points;
}

function median(values: number[]): number {
  const sorted = values.slice().sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

function main() {
  const [, , layoutArg, sizeArg, runsArg, seedArg] = process.argv;
  const layout = layoutArg as Layout;
  const size = Number(sizeArg);
  const runs = Number(runsArg ?? 5);
  const seed = Number(seedArg ?? 20261226);

  const points = generatePoints(layout, size, seed);
  const timesMs: number[] = [];
  let orientationCalls = 0;
  let hullSize = 0;
  let peakRssBytes = process.memoryUsage().rss;

  for (let r = 0; r < runs; r += 1) {
    const start = performance.now();
    const res = monotoneChain(points);
    const elapsed = performance.now() - start;

    timesMs.push(elapsed);
    orientationCalls = res.orientationCalls;
    hullSize = res.corners.length;

    const rss = process.memoryUsage().rss;
    if (rss > peakRssBytes) {
      peakRssBytes = rss;
    }
  }

  process.stdout.write(
    JSON.stringify({
      layout,
      size,
      algorithm: 'monotone',
      medianTimeMs: Number(median(timesMs).toFixed(3)),
      orientationCalls,
      hullSize,
      peakMemoryMb: Number((peakRssBytes / (1024 * 1024)).toFixed(2)),
    }),
  );
}

main();
