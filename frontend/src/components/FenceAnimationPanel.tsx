import { useEffect, useState } from 'react';
import type { AnimationStep } from '../types/fence';

interface FenceAnimationPanelProps {
  steps: AnimationStep[];
  distinctCount: number;
  activeStepIndex: number | null;
  onStepIndexChange: (index: number | null) => void;
}

export function FenceAnimationPanel({
  steps,
  distinctCount,
  activeStepIndex,
  onStepIndexChange,
}: FenceAnimationPanelProps) {
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setPlaying(false);
    onStepIndexChange(null);
  }, [steps, onStepIndexChange]);

  useEffect(() => {
    if (!playing || steps.length === 0) return;

    const timer = window.setInterval(() => {
      onStepIndexChange(
        activeStepIndex === null
          ? 0
          : activeStepIndex + 1 < steps.length
            ? activeStepIndex + 1
            : activeStepIndex,
      );
    }, 450);

    return () => window.clearInterval(timer);
  }, [playing, activeStepIndex, steps.length, onStepIndexChange]);

  useEffect(() => {
    if (playing && activeStepIndex !== null && activeStepIndex >= steps.length - 1) {
      setPlaying(false);
    }
  }, [playing, activeStepIndex, steps.length]);

  if (distinctCount > 200) {
    return (
      <section className="panel-section" aria-label="Fence animation">
        <h2 className="section-heading">Fence animation</h2>
        <div className="status-box">
          Animation is available for up to 200 points (current: {distinctCount}).
        </div>
      </section>
    );
  }

  if (steps.length === 0) {
    return null;
  }

  const currentStep = activeStepIndex !== null ? steps[activeStepIndex] : null;

  const handlePlayPause = () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (activeStepIndex === null || activeStepIndex >= steps.length - 1) {
      onStepIndexChange(0);
    }
    setPlaying(true);
  };

  const handleStep = () => {
    setPlaying(false);
    if (activeStepIndex === null) {
      onStepIndexChange(0);
    } else if (activeStepIndex + 1 < steps.length) {
      onStepIndexChange(activeStepIndex + 1);
    }
  };

  const handleReset = () => {
    setPlaying(false);
    onStepIndexChange(null);
  };

  return (
    <section className="panel-section" aria-label="Fence animation">
      <h2 className="section-heading">Fence animation</h2>
      <div className="button-row">
        <button type="button" className="btn btn-primary" onClick={handlePlayPause}>
          {playing ? 'Pause' : 'Play'}
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          disabled={activeStepIndex !== null && activeStepIndex >= steps.length - 1}
          onClick={handleStep}
        >
          Step
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          disabled={activeStepIndex === null}
          onClick={handleReset}
        >
          Reset
        </button>
      </div>

      {currentStep && (
        <div className="algo-box" style={{ marginTop: 10, marginBottom: 0 }}>
          <div>
            <strong>
              Step {(activeStepIndex ?? 0) + 1} / {steps.length}:
            </strong>{' '}
            {currentStep.note}
          </div>
        </div>
      )}
    </section>
  );
}
