import { pointInPolygon, type LatLng } from './geo';

type Ring = ReadonlyArray<readonly [number, number]>;

/**
 * The playable area: the Campus Drive loop (traced from OpenStreetMap and
 * pushed out ~45 m so the road itself counts), plus the athletics area
 * (stadium, Maples, Sunken Diamond) between Campus Drive and Galvez Street.
 * Rings are [lat, lng].
 */
export const CAMPUS_AREAS: ReadonlyArray<{ name: string; ring: Ring }> = [
  {
    name: 'Campus Drive loop',
    ring: [
      [37.42593, -122.18237],
      [37.42394, -122.18277],
      [37.42173, -122.18273],
      [37.4191, -122.1762],
      [37.41912, -122.17581],
      [37.41868, -122.17374],
      [37.41894, -122.17148],
      [37.42004, -122.16937],
      [37.42109, -122.16819],
      [37.42178, -122.16687],
      [37.42238, -122.16425],
      [37.42215, -122.16152],
      [37.42274, -122.16058],
      [37.42403, -122.1599],
      [37.4262, -122.15906],
      [37.42687, -122.15876],
      [37.4277, -122.15894],
      [37.42902, -122.16049],
      [37.43022, -122.16199],
      [37.4309, -122.16278],
      [37.43246, -122.16437],
      [37.43313, -122.16502],
      [37.43442, -122.16655],
      [37.43496, -122.16778],
      [37.43498, -122.16817],
      [37.43501, -122.17113],
      [37.43499, -122.17176],
      [37.43433, -122.1731],
      [37.43304, -122.17363],
      [37.43137, -122.17421],
      [37.43089, -122.17655],
      [37.43083, -122.18018],
      [37.4297, -122.18099],
      [37.42776, -122.18155],
    ],
  },
  {
    name: 'Athletics',
    ring: [
      [37.42687, -122.15876],
      [37.4285, -122.1576],
      [37.4371, -122.1578],
      [37.4376, -122.1603],
      [37.4367, -122.1614],
      [37.4361, -122.1627],
      [37.4357, -122.1634],
      [37.4341, -122.1636],
      [37.4326, -122.1641],
      [37.4311, -122.1646],
      [37.4309, -122.16278],
      [37.42902, -122.16049],
    ],
  },
];

/** Roughly the middle of campus (near the Main Quad). */
export const CAMPUS_CENTER: LatLng = { lat: 37.4275, lng: -122.1697 };

export function isOnCampus(p: LatLng): boolean {
  return CAMPUS_AREAS.some((a) => pointInPolygon(p, a.ring));
}

const allPoints = CAMPUS_AREAS.flatMap((a) => a.ring);
export const CAMPUS_BOUNDS = {
  south: Math.min(...allPoints.map((p) => p[0])),
  north: Math.max(...allPoints.map((p) => p[0])),
  west: Math.min(...allPoints.map((p) => p[1])),
  east: Math.max(...allPoints.map((p) => p[1])),
};

/** A uniformly random point inside the playable area (rejection sampling). */
export function randomCampusPoint(rand: () => number = Math.random): LatLng {
  const { south, north, west, east } = CAMPUS_BOUNDS;
  for (;;) {
    const p = { lat: south + rand() * (north - south), lng: west + rand() * (east - west) };
    if (isOnCampus(p)) return p;
  }
}
