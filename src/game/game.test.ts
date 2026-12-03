import { describe, expect, it } from 'vitest';
import { bearingDegrees, distanceMeters, formatDistance, pointInPolygon } from './geo';
import { CAMPUS_CENTER, isOnCampus, randomCampusPoint } from './campus';
import { MAX_ROUND_SCORE, scoreForDistance } from './scoring';

describe('distanceMeters', () => {
  it('is zero for the same point', () => {
    expect(distanceMeters(CAMPUS_CENTER, CAMPUS_CENTER)).toBe(0);
  });

  it('matches a known campus distance (Hoover Tower to Memorial Church, ~340 m)', () => {
    const hoover = { lat: 37.42766, lng: -122.16665 };
    const memChu = { lat: 37.42679, lng: -122.17033 };
    expect(distanceMeters(hoover, memChu)).toBeGreaterThan(300);
    expect(distanceMeters(hoover, memChu)).toBeLessThan(380);
  });
});

describe('bearingDegrees', () => {
  it('points the four compass directions', () => {
    const o = { lat: 37.4, lng: -122.2 };
    expect(bearingDegrees(o, { lat: 37.5, lng: -122.2 })).toBeCloseTo(0, 0);
    expect(bearingDegrees(o, { lat: 37.4, lng: -122.1 })).toBeCloseTo(90, 0);
    expect(bearingDegrees(o, { lat: 37.3, lng: -122.2 })).toBeCloseTo(180, 0);
    expect(bearingDegrees(o, { lat: 37.4, lng: -122.3 })).toBeCloseTo(270, 0);
  });
});

describe('formatDistance', () => {
  it('uses meters under 1 km and km above', () => {
    expect(formatDistance(42.4)).toBe('42 m');
    expect(formatDistance(1234)).toBe('1.23 km');
  });
});

describe('scoreForDistance', () => {
  it('gives full marks very close', () => {
    expect(scoreForDistance(0)).toBe(MAX_ROUND_SCORE);
    expect(scoreForDistance(10)).toBe(MAX_ROUND_SCORE);
  });

  it('decreases with distance', () => {
    const scores = [20, 50, 100, 300, 600, 1000, 3000].map(scoreForDistance);
    for (let i = 1; i < scores.length; i++) expect(scores[i]).toBeLessThan(scores[i - 1]);
    expect(scoreForDistance(3000)).toBeLessThan(5);
  });

  it('handles bad input', () => {
    expect(scoreForDistance(NaN)).toBe(0);
    expect(scoreForDistance(-5)).toBe(0);
  });
});

describe('campus area', () => {
  it('contains landmarks inside the loop', () => {
    const landmarks = {
      mainQuad: { lat: 37.4274, lng: -122.1702 },
      hooverTower: { lat: 37.42766, lng: -122.16665 },
      lakeLagunita: { lat: 37.4225, lng: -122.1765 },
      theOval: { lat: 37.4297, lng: -122.1695 },
      stadium: { lat: 37.4346, lng: -122.1609 },
    };
    for (const [name, p] of Object.entries(landmarks)) expect(isOnCampus(p), name).toBe(true);
  });

  it('excludes places off campus', () => {
    expect(isOnCampus({ lat: 37.4443, lng: -122.1616 })).toBe(false); // downtown Palo Alto
    expect(isOnCampus({ lat: 37.4058, lng: -122.1777 })).toBe(false); // the Dish
  });

  it('only samples points on campus', () => {
    for (let i = 0; i < 500; i++) expect(isOnCampus(randomCampusPoint())).toBe(true);
  });

  it('pointInPolygon works on a square', () => {
    const sq = [
      [0, 0],
      [0, 1],
      [1, 1],
      [1, 0],
    ] as const;
    expect(pointInPolygon({ lat: 0.5, lng: 0.5 }, sq)).toBe(true);
    expect(pointInPolygon({ lat: 1.5, lng: 0.5 }, sq)).toBe(false);
  });
});
