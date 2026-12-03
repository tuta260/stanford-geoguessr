import type { LatLng } from './geo';

/** How much the player may interact with the panorama. */
export type MoveMode = 'roam' | 'stay' | 'frozen';

export interface GameSettings {
  rounds: number;
  /** Seconds per round; 0 means no limit. */
  timeLimit: number;
  moveMode: MoveMode;
}

export interface Location {
  panoId: string;
  position: LatLng;
  heading: number;
}

export interface RoundResult {
  location: Location;
  /** null when the timer ran out with no pin placed. */
  guess: LatLng | null;
  distance: number | null;
  score: number;
}

export const DEFAULT_SETTINGS: GameSettings = { rounds: 5, timeLimit: 0, moveMode: 'roam' };
