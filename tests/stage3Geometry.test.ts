import { describe, expect, it } from 'vitest';
import { traceMonotoneChain2D } from '../backend/src/geometry/monotoneChainSteps';

describe('Stage 3 fence animation trace', () => {
  it('produces step-by-step monotone chain trace ending in closed hull', () => {
    const pts = [
      { x: 0, y: 0 },
      { x: 4, y: 0 },
      { x: 2, y: 2 },
      { x: 4, y: 4 },
      { x: 0, y: 4 },
    ];
    const steps = traceMonotoneChain2D(pts);
    expect(steps.length).toBeGreaterThan(3);
    const last = steps[steps.length - 1];
    expect(last.phase).toBe('done');
    expect(last.stack.length).toBe(5); // 4 corners + closing point
  });

  it('skips animation trace when over 200 distinct points', () => {
    const many = Array.from({ length: 205 }, (_, i) => ({
      x: Math.cos((2 * Math.PI * i) / 205) * 100,
      y: Math.sin((2 * Math.PI * i) / 205) * 100,
    }));
    expect(traceMonotoneChain2D(many)).toEqual([]);
  });
});
