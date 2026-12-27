import { describe, expect, it } from 'vitest';
import { analyzeInwardBend, isSimpleClosedPath } from '../backend/src/geometry/inwardBend';
import { traceMonotoneChain2D } from '../backend/src/geometry/monotoneChainSteps';
import { classifyAllPoints2D } from '../backend/src/geometry/pointRole';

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

describe('Stage 3 inward bend warning', () => {
  it('detects inward bend on a simple L-shaped walked path', () => {
    const walked = [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 10, y: 5 },
      { x: 5, y: 5 },
      { x: 5, y: 10 },
      { x: 0, y: 10 },
    ];
    // Convex hull area = 10*10 - 0.5*5*5 = 87.5; walked L-shape area = 75 => extra = 12.5
    const analysis = analyzeInwardBend(walked, 87.5, true);
    expect(analysis.applicable).toBe(true);
    expect(analysis.hasInwardBend).toBe(true);
    expect(analysis.extraAreaSqMeters).toBeCloseTo(12.5, 6);
  });

  it('hides warning when points are not in walking order', () => {
    const walked = [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 10, y: 5 },
      { x: 5, y: 5 },
      { x: 5, y: 10 },
      { x: 0, y: 10 },
    ];
    const analysis = analyzeInwardBend(walked, 87.5, false);
    expect(analysis.applicable).toBe(false);
    expect(analysis.hasInwardBend).toBe(false);
  });

  it('hides warning when walked path crosses itself', () => {
    const bowtie = [
      { x: 0, y: 0 },
      { x: 10, y: 10 },
      { x: 10, y: 0 },
      { x: 0, y: 10 },
    ];
    expect(isSimpleClosedPath(bowtie)).toBe(false);
    const analysis = analyzeInwardBend(bowtie, 100, true);
    expect(analysis.applicable).toBe(false);
  });
});

describe('Stage 3 why-not-a-corner classifier', () => {
  it('classifies corner, on_edge, and inside points accurately', () => {
    const corners = [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 10, y: 10 },
      { x: 0, y: 10 },
    ];
    const pts = [
      { x: 0, y: 0 },
      { x: 5, y: 0 },
      { x: 5, y: 5 },
    ];
    const roles = classifyAllPoints2D(pts, corners);
    expect(roles[0].kind).toBe('corner');
    expect(roles[1].kind).toBe('on_edge');
    expect(roles[2].kind).toBe('inside');
  });
});
