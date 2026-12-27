import { useEffect, useRef, useState } from 'react';
import type { LatLng } from '../types/fence';

interface WalkFieldPanelProps {
  onDropGpsPoint: (point: LatLng) => void;
}

interface GpsReading {
  lat: number;
  lng: number;
  accuracy: number;
}

export function WalkFieldPanel({ onDropGpsPoint }: WalkFieldPanelProps) {
  const [watching, setWatching] = useState(false);
  const [reading, setReading] = useState<GpsReading | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const watchIdRef = useRef<number | null>(null);

  const stopWatching = () => {
    if (watchIdRef.current !== null && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setWatching(false);
  };

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  const startWatching = () => {
    if (!('geolocation' in navigator)) {
      setGpsError('GPS is not supported by this browser.');
      return;
    }

    setGpsError(null);
    setWatching(true);

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setGpsError(null);
        setReading({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
          accuracy: Math.round(pos.coords.accuracy),
        });
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setGpsError(
            'GPS permission denied. Allow location access in browser settings or mark corners on the map.',
          );
        } else if (err.code === err.TIMEOUT) {
          setGpsError('GPS timed out waiting for a fix. Step into open sky and try again.');
        } else {
          setGpsError('GPS position unavailable. Move away from buildings or trees.');
        }
        stopWatching();
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 },
    );
  };

  const handleDrop = () => {
    if (!reading) return;
    const trimmed = note.trim();
    onDropGpsPoint({
      lat: reading.lat,
      lng: reading.lng,
      ...(trimmed ? { note: trimmed } : {}),
    });
    setNote('');
  };

  const poorAccuracy = reading !== null && reading.accuracy > 20;

  return (
    <section className="panel-section" aria-label="Walk my field GPS">
      <h2 className="section-heading">Walk my field (GPS)</h2>

      <div className="button-row" style={{ marginBottom: 10 }}>
        {!watching ? (
          <button type="button" className="btn btn-primary" onClick={startWatching}>
            Walk my field
          </button>
        ) : (
          <button type="button" className="btn btn-secondary" onClick={stopWatching}>
            Stop walking
          </button>
        )}
      </div>

      {gpsError && (
        <div className="status-box error" role="alert">
          {gpsError}
        </div>
      )}

      {watching && !reading && !gpsError && (
        <div className="status-box">Waiting for GPS signal...</div>
      )}

      {reading && (
        <div className={`status-box ${poorAccuracy ? 'warn' : ''}`}>
          <div>
            <strong>GPS fix:</strong> {reading.lat.toFixed(5)}, {reading.lng.toFixed(5)}
          </div>
          <div>
            <strong>Accuracy:</strong> ±{reading.accuracy} m{' '}
            {poorAccuracy
              ? '— Poor accuracy. Wait a few seconds in open sky before dropping a pin.'
              : '— Good signal'}
          </div>
          <div className="search-form" style={{ marginTop: 8 }}>
            <input
              type="text"
              className="search-input"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Landmark note (e.g. Neem tree)"
              aria-label="Corner landmark note"
            />
            <button type="button" className="btn btn-primary" onClick={handleDrop}>
              Drop pin
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
