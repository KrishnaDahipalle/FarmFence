import { useEffect, useState } from 'react';
import { calculateFence } from './api/fenceApi';
import { CostEstimatorPanel } from './components/CostEstimatorPanel';
import { FarmMap, type FocusTarget } from './components/FarmMap';
import { FenceAnimationPanel } from './components/FenceAnimationPanel';
import { PointInputPanel } from './components/PointInputPanel';
import { ResultPanel } from './components/ResultPanel';
import { SavedFarmsPanel } from './components/SavedFarmsPanel';
import { SearchLocationBar } from './components/SearchLocationBar';
import { WalkFieldPanel } from './components/WalkFieldPanel';
import { usePointHistory } from './hooks/usePointHistory';
import type { FenceResult, GatePlacement, LatLng } from './types/fence';
import {
  calculateCostEstimate,
  createDefaultCostConfig,
  type CostConfig,
  type FencePresetId,
} from './utils/costCalculator';
import { TRANSLATIONS, type Language } from './utils/i18n';
import { createSampleFarmAround, DEFAULT_SAMPLE_CENTER } from './utils/sampleFarm';
import { loadSavedFarms, saveFarmList, type SavedFarm } from './utils/savedFarms';
import type { AreaUnit, LengthUnit } from './utils/units';

export function App() {
  const {
    points,
    canUndo,
    canRedo,
    addPoints,
    replacePoints,
    movePoint,
    deletePoint,
    updatePointNote,
    clearPoints,
    undo,
    redo,
  } = usePointHistory();
  const [mapTapEnabled, setMapTapEnabled] = useState(true);
  const [walkingOrder, setWalkingOrder] = useState(true);
  const [loadingSample, setLoadingSample] = useState(false);
  const [focusTarget, setFocusTarget] = useState<FocusTarget | null>(null);
  const [mapCenter, setMapCenter] = useState<LatLng>(DEFAULT_SAMPLE_CENTER);
  const [animStepIndex, setAnimStepIndex] = useState<number | null>(null);
  const [lengthUnit, setLengthUnit] = useState<LengthUnit>('m');
  const [areaUnit, setAreaUnit] = useState<AreaUnit>('ac_g');
  const [gate, setGate] = useState<GatePlacement | null>(null);
  const [costConfig, setCostConfig] = useState<CostConfig>(() => createDefaultCostConfig('barbed_5'));
  const [savedFarms, setSavedFarms] = useState<SavedFarm[]>(() => loadSavedFarms());
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('farmfence_lang_v1');
    return saved === 'te' || saved === 'hi' || saved === 'en' ? saved : 'en';
  });
  const [result, setResult] = useState<FenceResult | null>(null);
  const [computing, setComputing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const t = TRANSLATIONS[lang];

  const handleChangeLang = (nextLang: Language) => {
    setLang(nextLang);
    localStorage.setItem('farmfence_lang_v1', nextLang);
  };

  useEffect(() => {
    if (points.length === 0) {
      setResult(null);
      setError(null);
      setComputing(false);
      return;
    }

    const controller = new AbortController();
    setComputing(true);
    setError(null);

    calculateFence(points, walkingOrder, controller.signal)
      .then((data) => {
        setResult(data);
        setGate((prev) =>
          prev && data.status === 'ok' && prev.edgeIndex < data.cornersLatLng.length ? prev : null,
        );
        setComputing(false);
      })
      .catch((err: unknown) => {
        if ((err as Error).name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Failed to calculate fence.');
        setComputing(false);
      });

    return () => {
      controller.abort();
    };
  }, [points, walkingOrder]);

  const handleMapTap = (pt: LatLng) => {
    setWalkingOrder(true);
    addPoints([pt]);
  };

  const handleAddBulkPoints = (pts: LatLng[]) => {
    setWalkingOrder(false);
    addPoints(pts);
  };

  const handleLoadSample = () => {
    if (points.length > 0 || loadingSample) return;
    setWalkingOrder(false);

    const fallbackCenter = focusTarget
      ? { lat: focusTarget.lat, lng: focusTarget.lng }
      : mapCenter;

    if (!('geolocation' in navigator)) {
      replacePoints(createSampleFarmAround(fallbackCenter));
      return;
    }

    setLoadingSample(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        replacePoints(
          createSampleFarmAround({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          }),
        );
        setLoadingSample(false);
      },
      () => {
        replacePoints(createSampleFarmAround(fallbackCenter));
        setLoadingSample(false);
      },
      { enableHighAccuracy: false, timeout: 4000, maximumAge: 60000 },
    );
  };

  const handleSelectLocation = (loc: { lat: number; lng: number; label: string }) => {
    setFocusTarget({
      lat: loc.lat,
      lng: loc.lng,
      label: loc.label,
      key: Date.now(),
    });
  };

  const handleSelectGateEdge = (edgeIndex: number) => {
    setGate((prev) => ({
      edgeIndex,
      widthMeters: prev?.widthMeters ?? 3.5,
    }));
  };

  const handleSelectPreset = (presetId: FencePresetId) => {
    setCostConfig(createDefaultCostConfig(presetId));
  };

  const handleUpdateCostConfig = (patch: Partial<CostConfig>) => {
    setCostConfig((prev) => ({ ...prev, ...patch }));
  };

  const handleSaveFarm = (name: string) => {
    const entry: SavedFarm = {
      id: `${Date.now()}`,
      name,
      savedAt: new Date().toISOString(),
      points,
      gate,
      costConfig,
      lengthUnit,
      areaUnit,
    };
    const next = [entry, ...savedFarms];
    setSavedFarms(next);
    saveFarmList(next);
  };

  const handleLoadFarm = (farm: SavedFarm) => {
    replacePoints(farm.points);
    setGate(farm.gate);
    setCostConfig(farm.costConfig);
    setLengthUnit(farm.lengthUnit);
    setAreaUnit(farm.areaUnit);
  };

  const handleDeleteFarm = (id: string) => {
    const next = savedFarms.filter((f) => f.id !== id);
    setSavedFarms(next);
    saveFarmList(next);
  };

  const corners = result?.status === 'ok' ? result.cornersLatLng : [];
  const pointRoles = result?.status === 'ok' ? result.pointRoles ?? [] : [];
  const animationSteps = result?.status === 'ok' ? result.animationSteps ?? [] : [];
  const activeAnimationStep =
    animStepIndex !== null && animStepIndex < animationSteps.length
      ? animationSteps[animStepIndex]
      : null;
  const costEstimate =
    result?.status === 'ok' ? calculateCostEstimate(result.corners2D, gate, costConfig) : null;

  return (
    <div className="app-shell">
      <FarmMap
        points={points}
        pointRoles={pointRoles}
        corners={corners}
        gate={gate}
        animationStep={activeAnimationStep}
        showWalkedPath={Boolean(result?.inwardBend?.applicable && result.inwardBend.hasInwardBend)}
        focusTarget={focusTarget}
        mapTapEnabled={mapTapEnabled}
        onMapTap={handleMapTap}
        onMovePoint={movePoint}
        onDeletePoint={deletePoint}
        onUpdatePointNote={updatePointNote}
        onSelectGateEdge={handleSelectGateEdge}
        onMapCenterChange={setMapCenter}
      />
      <aside className="side-sheet" aria-label="FarmFence planner controls">
        <header className="sheet-header">
          <div className="header-top">
            <div>
              <h1 className="sheet-title">FarmFence</h1>
              <p className="sheet-subtitle">{t.appSubtitle}</p>
            </div>
            <div className="lang-group" role="group" aria-label="Language">
              <button
                type="button"
                className={`lang-pill ${lang === 'en' ? 'active' : ''}`}
                onClick={() => handleChangeLang('en')}
              >
                EN
              </button>
              <button
                type="button"
                className={`lang-pill ${lang === 'te' ? 'active' : ''}`}
                onClick={() => handleChangeLang('te')}
              >
                తెలుగు
              </button>
              <button
                type="button"
                className={`lang-pill ${lang === 'hi' ? 'active' : ''}`}
                onClick={() => handleChangeLang('hi')}
              >
                हिन्दी
              </button>
            </div>
          </div>
        </header>
        <SearchLocationBar t={t} onSelectLocation={handleSelectLocation} />
        <WalkFieldPanel onDropGpsPoint={handleMapTap} />
        <PointInputPanel
          t={t}
          pointCount={points.length}
          mapTapEnabled={mapTapEnabled}
          loadingSample={loadingSample}
          canUndo={canUndo}
          canRedo={canRedo}
          onSetMapTapEnabled={setMapTapEnabled}
          onAddPoints={handleAddBulkPoints}
          onLoadSample={handleLoadSample}
          onUndo={undo}
          onRedo={redo}
          onClearPoints={clearPoints}
        />
        <ResultPanel
          t={t}
          result={result}
          computing={computing}
          error={error}
          lengthUnit={lengthUnit}
          areaUnit={areaUnit}
          gate={gate}
          onChangeLengthUnit={setLengthUnit}
          onChangeAreaUnit={setAreaUnit}
          onChangeGateWidth={(widthMeters) =>
            setGate((prev) => (prev ? { ...prev, widthMeters } : prev))
          }
          onRemoveGate={() => setGate(null)}
        />
        {result?.status === 'ok' && (
          <FenceAnimationPanel
            steps={animationSteps}
            distinctCount={result.distinctCount}
            activeStepIndex={animStepIndex}
            onStepIndexChange={setAnimStepIndex}
          />
        )}
        <CostEstimatorPanel
          t={t}
          result={result}
          points={points}
          config={costConfig}
          estimate={costEstimate}
          gate={gate}
          lengthUnit={lengthUnit}
          areaUnit={areaUnit}
          onSelectPreset={handleSelectPreset}
          onUpdateConfig={handleUpdateCostConfig}
        />
        <SavedFarmsPanel
          t={t}
          points={points}
          savedFarms={savedFarms}
          onSaveFarm={handleSaveFarm}
          onLoadFarm={handleLoadFarm}
          onDeleteFarm={handleDeleteFarm}
        />
      </aside>
    </div>
  );
}

export default App;
