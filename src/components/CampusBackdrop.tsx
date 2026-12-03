import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { CAMPUS_CENTER } from '../game/campus';

/** A dimmed, slowly drifting campus map used behind the home screen. */
export function CampusBackdrop() {
  const elRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!elRef.current) return;
    const map = L.map(elRef.current, {
      center: [CAMPUS_CENTER.lat, CAMPUS_CENTER.lng],
      zoom: 16,
      zoomControl: false,
      attributionControl: false,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      boxZoom: false,
      keyboard: false,
      touchZoom: false,
    });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);
    return () => {
      map.remove();
    };
  }, []);

  return (
    <div className="backdrop" aria-hidden>
      <div ref={elRef} className="backdrop-map" />
      <div className="backdrop-shade" />
      <span className="backdrop-credit">
        Map © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>
      </span>
    </div>
  );
}
