import L from 'leaflet';
import { useEffect, useRef, useState } from 'react';
import type { LatLng } from '../game/geo';
import { createCampusMap, guessIcon, toLeaflet } from '../maps/leaflet';

interface Props {
  guess: LatLng | null;
  onGuessChange(p: LatLng): void;
  onSubmit(): void;
}

const MAX_SIZE = 3;

/**
 * The corner map: small and translucent until you hover it, then it grows to
 * the size you picked (+/−). Pin it to keep it open. Click to drop a pin.
 */
export function GuessMap({ guess, onGuessChange, onSubmit }: Props) {
  const elRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const onGuessRef = useRef(onGuessChange);
  onGuessRef.current = onGuessChange;

  const [hovered, setHovered] = useState(false);
  const [pinnedOpen, setPinnedOpen] = useState(false);
  const [openSize, setOpenSize] = useState(2);
  const size = hovered || pinnedOpen ? openSize : 0;

  useEffect(() => {
    if (!elRef.current) return;
    const map = createCampusMap(elRef.current);
    map.on('click', (e: L.LeafletMouseEvent) => onGuessRef.current({ lat: e.latlng.lat, lng: e.latlng.lng }));
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (!guess) {
      markerRef.current?.remove();
      markerRef.current = null;
    } else if (markerRef.current) {
      markerRef.current.setLatLng(toLeaflet(guess));
    } else {
      markerRef.current = L.marker(toLeaflet(guess), { icon: guessIcon(), keyboard: false }).addTo(map);
    }
  }, [guess]);

  // Keep the same center while the panel grows or shrinks.
  const handleResize = () => mapRef.current?.invalidateSize({ pan: true });

  return (
    <div
      className={`guess-panel size-${size}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onTransitionEnd={(e) => e.target === e.currentTarget && handleResize()}
    >
      <div className="guess-toolbar">
        <button
          className="icon-button"
          onClick={() => setOpenSize((s) => Math.min(MAX_SIZE, s + 1))}
          disabled={openSize >= MAX_SIZE}
          title="Bigger map"
          aria-label="Bigger map"
        >
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" />
          </svg>
        </button>
        <button
          className="icon-button"
          onClick={() => setOpenSize((s) => Math.max(1, s - 1))}
          disabled={openSize <= 1}
          title="Smaller map"
          aria-label="Smaller map"
        >
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M20 10h-6V4M4 14h6v6M14 10l7-7M10 14l-7 7" />
          </svg>
        </button>
        <button
          className={`icon-button${pinnedOpen ? ' active' : ''}`}
          onClick={() => setPinnedOpen((v) => !v)}
          title={pinnedOpen ? 'Let the map shrink' : 'Keep the map open'}
          aria-label={pinnedOpen ? 'Let the map shrink' : 'Keep the map open'}
          aria-pressed={pinnedOpen}
        >
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M9 4h6l-1 5 3 3H7l3-3-1-5ZM12 12v8" />
          </svg>
        </button>
      </div>
      <div ref={elRef} className="guess-map" />
      <button className="guess-button" disabled={!guess} onClick={onSubmit}>
        {guess ? (
          <>
            Guess <kbd>Space</kbd>
          </>
        ) : (
          'Place your pin on the map'
        )}
      </button>
    </div>
  );
}
