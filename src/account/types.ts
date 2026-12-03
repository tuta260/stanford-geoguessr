import type { GameSettings, RoundResult } from '../game/types';

export interface AccountUser {
  uid: string;
  name: string;
  email: string | null;
  photoURL: string | null;
}

export interface Profile {
  dorm: string;
  gamesPlayed: number;
  bestScore: number;
  totalScore: number;
}

export interface SavedGame {
  id: string;
  score: number;
  maxScore: number;
  rounds: number;
  playedAt: Date | null;
}

export interface FinishedGame {
  settings: GameSettings;
  results: RoundResult[];
}

export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  appId: string;
}

export const MAX_DORM_LENGTH = 80;
