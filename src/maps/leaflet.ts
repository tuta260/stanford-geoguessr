import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { CAMPUS_BOUNDS } from '../game/campus';
import type { LatLng } from '../game/geo';

export const campusBounds = L.latLngBounds(
  [CAMPUS_BOUNDS.south, CAMPUS_BOUNDS.west],
  [CAMPUS_BOUNDS.north, CAMPUS_BOUNDS.east],
);

/**
 * An OpenStreetMap base map. The guess map is fenced to campus so you can't
 * get lost; result maps aren't, so they can pan pins out from under the card.
 */
export function createCampusMap(el: HTMLElement, { fenced = true }: { fenced?: boolean } = {}): L.Map {
  const map = L.map(el, {
    zoomControl: true,
    attributionControl: true,
    minZoom: fenced ? 14 : 12,
    maxZoom: 19,
    ...(fenced && { maxBounds: campusBounds.pad(0.6), maxBoundsViscosity: 0.8 }),
  });
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);
  map.fitBounds(campusBounds);
  return map;
}

export function guessIcon(label?: string): L.DivIcon {
  return L.divIcon({
    className: 'pin pin-guess',
    html: `<span>${label ?? ''}</span>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
  });
}

export const actualIcon = L.divIcon({
  className: 'pin pin-actual',
  html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 21V4h10l-2.5 4L17 12H7"/></svg>',
  iconSize: [30, 30],
  iconAnchor: [15, 15],
});

export const toLeaflet = (p: LatLng): L.LatLngTuple => [p.lat, p.lng];
