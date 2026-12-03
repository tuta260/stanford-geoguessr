/**
 * Loads the Google Maps JavaScript API once and hands back the Street View
 * library. The key comes from VITE_GOOGLE_MAPS_API_KEY in .env.local.
 */

export const GOOGLE_MAPS_API_KEY: string = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '').trim();

export type StreetViewLib = google.maps.StreetViewLibrary;

type AuthFailureListener = () => void;
const authFailureListeners = new Set<AuthFailureListener>();
let authFailed = false;

/** Google calls window.gm_authFailure when the key is rejected (bad key, API not enabled, no billing). */
export function onGoogleAuthFailure(listener: AuthFailureListener): () => void {
  if (authFailed) listener();
  authFailureListeners.add(listener);
  return () => authFailureListeners.delete(listener);
}

let libPromise: Promise<StreetViewLib> | null = null;

export function loadStreetView(): Promise<StreetViewLib> {
  if (libPromise) return libPromise;
  if (!GOOGLE_MAPS_API_KEY) return Promise.reject(new Error('No Google Maps API key configured.'));

  const w = window as unknown as Record<string, unknown>;
  w.gm_authFailure = () => {
    authFailed = true;
    authFailureListeners.forEach((l) => l());
  };

  libPromise = new Promise<void>((resolve, reject) => {
    const callbackName = '__lostOnTheFarmMapsReady';
    w[callbackName] = () => resolve();
    const script = document.createElement('script');
    const params = new URLSearchParams({
      key: GOOGLE_MAPS_API_KEY,
      v: 'weekly',
      loading: 'async',
      callback: callbackName,
    });
    script.src = `https://maps.googleapis.com/maps/api/js?${params}`;
    script.async = true;
    script.onerror = () => reject(new Error('Could not load Google Maps. Check your connection.'));
    document.head.appendChild(script);
  })
    .then(() => google.maps.importLibrary('streetView') as Promise<StreetViewLib>)
    .catch((err) => {
      libPromise = null;
      throw err;
    });

  return libPromise;
}
