import { useState, type FormEvent } from 'react';
import { searchLocation, type SearchLocationResult } from '../api/fenceApi';
import type { Translations } from '../utils/i18n';

interface SearchLocationBarProps {
  t: Translations;
  onSelectLocation: (loc: { lat: number; lng: number; label: string }) => void;
}

export function SearchLocationBar({ t, onSelectLocation }: SearchLocationBarProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchLocationResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    setSearching(true);
    setError(null);
    try {
      const found = await searchLocation(trimmed);
      if (found.length === 0) {
        setResults([]);
        setError('No matching place or coordinates found.');
      } else if (found.length === 1 && found[0].isCoordinate) {
        setResults([]);
        onSelectLocation({
          lat: found[0].lat,
          lng: found[0].lng,
          label: found[0].name,
        });
      } else {
        setResults(found);
      }
    } catch (err: unknown) {
      setResults([]);
      setError(err instanceof Error ? err.message : 'Search failed.');
    } finally {
      setSearching(false);
    }
  };

  const handlePick = (item: SearchLocationResult) => {
    onSelectLocation({
      lat: item.lat,
      lng: item.lng,
      label: item.name,
    });
    setResults([]);
    setError(null);
  };

  return (
    <section className="panel-section" aria-label="Search place or coordinates">
      <h2 className="section-heading">{t.searchHeading}</h2>
      <form className="search-form" onSubmit={handleSubmit}>
        <input
          type="text"
          className="search-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.searchPlaceholder}
          aria-label="Search place or coordinates"
        />
        <button type="submit" className="btn btn-primary" disabled={searching}>
          {searching ? t.findingBtn : t.findBtn}
        </button>
      </form>

      {error && (
        <div className="status-box error" role="alert" style={{ marginTop: 8, marginBottom: 0 }}>
          {error}
        </div>
      )}

      {results.length > 0 && (
        <ul className="search-results" aria-label="Search results">
          {results.map((item, idx) => (
            <li key={`${item.lat}-${item.lng}-${idx}`}>
              <button
                type="button"
                className="search-result-btn"
                onClick={() => handlePick(item)}
              >
                {item.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
