import L from 'leaflet';
import { useEffect, useRef } from 'react';
import type { RoundResult } from '../game/types';
import { actualIcon, campusBounds, createCampusMap, guessIcon, toLeaflet } from '../maps/leaflet';

interface Props {
  results: RoundResult[];
  /** Number the guess pins (for the end-of-game map). */
  numbered?: boolean;
}

/** Shows where each spot really was, the player's guess, and a line between them. */
export function ResultMap({ results, numbered = false }: Props) {
  const elRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!elRef.current) return;
    const map = createCampusMap(elRef.current, { fenced: false });
    const bounds = L.latLngBounds([]);

    results.forEach((r, i) => {
      const actual = toLeaflet(r.location.position);
      L.marker(actual, { icon: actualIcon, title: 'Actual location' }).addTo(map);
      bounds.extend(actual);
      if (r.guess) {
        const guess = toLeaflet(r.guess);
        L.marker(guess, { icon: guessIcon(numbered ? String(i + 1) : undefined), title: 'Your guess' }).addTo(map);
        L.polyline([guess, actual], { className: 'result-line', weight: 3 }).addTo(map);
        bounds.extend(guess);
      }
    });

    // Let the container finish laying out before fitting.
    const frame = requestAnimationFrame(() => {
      map.invalidateSize();
      if (bounds.isValid()) {
        // Keep pins clear of the results card floating over the bottom of the map.
        const card = elRef.current?.parentElement?.querySelector<HTMLElement>('.results-card');
        const covered = card ? card.offsetHeight + 30 : 0;
        map.fitBounds(bounds, {
          maxZoom: 18,
          paddingTopLeft: [50, 50],
          paddingBottomRight: [50, Math.min(covered, map.getSize().y * 0.65) + 30],
        });
      } else {
        map.fitBounds(campusBounds);
      }
    });

    return () => {
      cancelAnimationFrame(frame);
      map.remove();
    };
  }, [results, numbered]);

  return <div ref={elRef} className="result-map" />;
}
