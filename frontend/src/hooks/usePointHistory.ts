import { useCallback, useState } from 'react';
import type { LatLng } from '../types/fence';

interface PointHistoryState {
  past: LatLng[][];
  present: LatLng[];
  future: LatLng[][];
}

export function usePointHistory(initial: LatLng[] = []) {
  const [state, setState] = useState<PointHistoryState>({
    past: [],
    present: initial,
    future: [],
  });

  const commit = useCallback((updater: (prev: LatLng[]) => LatLng[]) => {
    setState((curr) => {
      const next = updater(curr.present);
      if (next === curr.present) return curr;
      return {
        past: [...curr.past, curr.present],
        present: next,
        future: [],
      };
    });
  }, []);

  const addPoints = useCallback(
    (pts: LatLng[]) => {
      if (pts.length === 0) return;
      commit((prev) => [...prev, ...pts]);
    },
    [commit],
  );

  const replacePoints = useCallback(
    (pts: LatLng[]) => {
      commit(() => pts);
    },
    [commit],
  );

  const movePoint = useCallback(
    (index: number, nextPos: LatLng) => {
      commit((prev) =>
        prev.map((p, i) => (i === index ? { ...p, lat: nextPos.lat, lng: nextPos.lng } : p)),
      );
    },
    [commit],
  );

  const deletePoint = useCallback(
    (index: number) => {
      commit((prev) => prev.filter((_, i) => i !== index));
    },
    [commit],
  );

  const updatePointNote = useCallback(
    (index: number, note: string) => {
      const trimmed = note.trim();
      commit((prev) =>
        prev.map((p, i) =>
          i === index ? { ...p, note: trimmed || undefined } : p,
        ),
      );
    },
    [commit],
  );

  const clearPoints = useCallback(() => {
    commit((prev) => (prev.length === 0 ? prev : []));
  }, [commit]);

  const undo = useCallback(() => {
    setState((curr) => {
      if (curr.past.length === 0) return curr;
      const previous = curr.past[curr.past.length - 1];
      return {
        past: curr.past.slice(0, -1),
        present: previous,
        future: [curr.present, ...curr.future],
      };
    });
  }, []);

  const redo = useCallback(() => {
    setState((curr) => {
      if (curr.future.length === 0) return curr;
      const [next, ...rest] = curr.future;
      return {
        past: [...curr.past, curr.present],
        present: next,
        future: rest,
      };
    });
  }, []);

  return {
    points: state.present,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
    addPoints,
    replacePoints,
    movePoint,
    deletePoint,
    updatePointNote,
    clearPoints,
    undo,
    redo,
  };
}
