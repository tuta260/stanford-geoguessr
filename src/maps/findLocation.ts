import { isOnCampus, randomCampusPoint } from '../game/campus';
import { distanceMeters } from '../game/geo';
import type { Location } from '../game/types';
import type { StreetViewLib } from './googleMaps';

/** How far from the random point to look for a panorama. */
const SEARCH_RADIUS_M = 60;
/** Keep rounds in one game from landing on top of each other. */
const MIN_SPACING_M = 200;
const MAX_ATTEMPTS = 60;

/**
 * Picks a random spot on campus and snaps it to the nearest outdoor Google
 * Street View panorama. Skips user-uploaded photospheres (often indoors or
 * mislabeled) and spots too close to earlier rounds.
 */
export async function findRandomLocation(lib: StreetViewLib, previous: Location[]): Promise<Location> {
  const service = new lib.StreetViewService();

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const target = randomCampusPoint();
    let data: google.maps.StreetViewPanoramaData;
    try {
      ({ data } = await service.getPanorama({
        location: target,
        radius: SEARCH_RADIUS_M,
        source: lib.StreetViewSource.OUTDOOR,
        preference: lib.StreetViewPreference.NEAREST,
      }));
    } catch {
      continue; // ZERO_RESULTS: nothing near this point, try another
    }

    const pano = data.location?.pano;
    const latLng = data.location?.latLng;
    if (!pano || !latLng) continue;

    const position = { lat: latLng.lat(), lng: latLng.lng() };
    if (!isOnCampus(position)) continue;
    if (!/google/i.test(data.copyright ?? '')) continue;
    if (previous.some((p) => p.panoId === pano || distanceMeters(p.position, position) < MIN_SPACING_M)) {
      continue;
    }

    return { panoId: pano, position, heading: Math.random() * 360 };
  }

  throw new Error("Couldn't find Street View imagery on campus. Try again in a moment.");
}
