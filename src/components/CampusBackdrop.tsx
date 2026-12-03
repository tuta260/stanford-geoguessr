import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { CAMPUS_CENTER } from '../game/campus';
import { bearingDegrees } from '../game/geo';
import { GOOGLE_MAPS_API_KEY, loadStreetView, onGoogleAuthFailure } from '../maps/googleMaps';

/** Inside the Main Quad, looking at the face of Memorial Church. */
const QUAD = { lat: 37.42745, lng: -122.17025 };
const MEMORIAL_CHURCH = { lat: 37.42679, lng: -122.17033 };

/**
 * On wide screens the words sit on the left, so turn the camera left until the
 * church lands in the open right side of the frame. Phones keep it centered.
 */
const headingOffset = () => (window.matchMedia('(max-width: 720px)').matches ? 0 : -38);

/**
 * The home screen's backdrop: a still Street View of the Main Quad (the
 * game's own world), or a dimmed campus map if Street View isn't available.
 */
export function CampusBackdrop() {
  const panoRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<'street' | 'map'>(GOOGLE_MAPS_API_KEY ? 'street' : 'map');

  // A rejected key still draws Google's grey error panel; show the map instead.
  useEffect(() => onGoogleAuthFailure(() => setMode('map')), []);

  useEffect(() => {
    if (mode !== 'street' || !panoRef.current) return;
    let cancelled = false;
    let pano: google.maps.StreetViewPanorama | null = null;
    const el = panoRef.current;

    (async () => {
      try {
        const lib = await loadStreetView();
        const { data } = await new lib.StreetViewService().getPanorama({
          location: QUAD,
          radius: 40,
          source: lib.StreetViewSource.OUTDOOR,
          preference: lib.StreetViewPreference.NEAREST,
        });
        const at = data.location?.latLng;
        if (cancelled || !data.location?.pano || !at) return;
        pano = new lib.StreetViewPanorama(el, {
          pano: data.location.pano,
          pov: { heading: bearingDegrees({ lat: at.lat(), lng: at.lng() }, MEMORIAL_CHURCH) + headingOffset(), pitch: 8 },
          zoom: 0,
          disableDefaultUI: true,
          clickToGo: false,
          linksControl: false,
          scrollwheel: false,
          showRoadLabels: false,
          motionTracking: false,
        });
      } catch {
        if (!cancelled) setMode('map');
      }
    })();

    return () => {
      cancelled = true;
      pano?.setVisible(false);
    };
  }, [mode]);

  return (
    <div className="backdrop" aria-hidden>
      {mode === 'street' ? <div ref={panoRef} className="backdrop-photo" /> : <CampusMapBackdrop />}
      <div className="backdrop-shade" />
    </div>
  );
}

function CampusMapBackdrop() {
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
    <>
      <div ref={elRef} className="backdrop-map" />
      <span className="backdrop-credit">
        Map © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>
      </span>
    </>
  );
}
