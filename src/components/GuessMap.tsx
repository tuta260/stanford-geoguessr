import L from 'leaflet';
import { useEffect, useRef, useState } from 'react';
import type { LatLng } from '../game/geo';
import { createCampusMap, guessIcon, toLeaflet } from '../maps/leaflet';

interface Props {
  guess: LatLng | null;
  onGuessChange(p: LatLng): void;
  onSubmit(): void;
}

/** The small map in the corner: grows on hover, click to drop a pin, then Guess. */
export function GuessMap({ guess, onGuessChange, onSubmit }: Props) {
  const elRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const onGuessRef = useRef(onGuessChange);
  onGuessRef.current = onGuessChange;

  const [hovered, setHovered] = useState(false);
  const [pinnedOpen, setPinnedOpen] = useState(false);
  const expanded = hovered || pinnedOpen;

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

  // Leaflet needs to be told when its container changes size.
  // Keep the same center while the panel grows or shrinks.
  const handleResize = () => mapRef.current?.invalidateSize({ pan: true });

  return (
    <div
      className={`guess-panel${expanded ? ' expanded' : ''}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onTransitionEnd={handleResize}
    >
      <button
        className="guess-panel-toggle"
        onClick={() => setPinnedOpen((v) => !v)}
        title={pinnedOpen ? 'Shrink map' : 'Keep map open'}
        aria-label={pinnedOpen ? 'Shrink map' : 'Keep map open'}
      >
        {pinnedOpen ? '↘' : '↖'}
      </button>
      <div ref={elRef} className="guess-map" />
      <button className="btn btn-primary guess-button" disabled={!guess} onClick={onSubmit}>
        {guess ? 'Guess' : 'Place your pin on the map'}
      </button>
    </div>
  );
}
