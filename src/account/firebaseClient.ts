/**
 * Everything that talks to Firebase. Loaded with a dynamic import only when
 * accounts are configured, so the game itself never waits on it.
 *
 * Data layout (see firestore.rules):
 *   users/{uid}               profile: name, dorm, gamesPlayed, bestScore, totalScore
 *   users/{uid}/games/{id}    one finished game: score, maxScore, rounds, settings, playedAt
 */
import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  type Firestore,
  type Timestamp,
} from 'firebase/firestore';
import { MAX_ROUND_SCORE } from '../game/scoring';
import type { AccountUser, FinishedGame, FirebaseConfig, Profile, SavedGame } from './types';

let auth: Auth;
let db: Firestore;

export function init(config: FirebaseConfig) {
  const app = initializeApp(config);
  auth = getAuth(app);
  db = getFirestore(app);
}

const toAccountUser = (u: User): AccountUser => ({
  uid: u.uid,
  name: u.displayName ?? u.email ?? 'Player',
  email: u.email,
  photoURL: u.photoURL,
});

export function watchUser(cb: (user: AccountUser | null) => void): () => void {
  return onAuthStateChanged(auth, (u) => cb(u ? toAccountUser(u) : null));
}

/** Opens Google's account picker. Resolves to the user, or null if they backed out. */
export async function signInWithGoogle(): Promise<AccountUser | null> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    return toAccountUser((await signInWithPopup(auth, provider)).user);
  } catch (e) {
    const code = (e as { code?: string }).code;
    // Some browsers (often phones) block popups; fall back to a full-page redirect.
    if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
      await signInWithRedirect(auth, provider);
      return null;
    }
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return null;
    throw e;
  }
}

export function signOutUser(): Promise<void> {
  return signOut(auth);
}

const userDoc = (uid: string) => doc(db, 'users', uid);

function toProfile(data: Record<string, unknown> | undefined): Profile | null {
  if (!data || typeof data.dorm !== 'string' || !data.dorm) return null;
  return {
    dorm: data.dorm,
    gamesPlayed: Number(data.gamesPlayed ?? 0),
    bestScore: Number(data.bestScore ?? 0),
    totalScore: Number(data.totalScore ?? 0),
  };
}

/** The saved profile, or null when this account hasn't finished sign-up (no dorm yet). */
export async function loadProfile(uid: string): Promise<Profile | null> {
  const snap = await getDoc(userDoc(uid));
  return toProfile(snap.data());
}

/** Finishes sign-up, or changes the dorm on an existing profile. */
export async function saveDorm(user: AccountUser, dorm: string): Promise<Profile> {
  const ref = userDoc(user.uid);
  return runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    if (snap.exists()) {
      tx.update(ref, { dorm, updatedAt: serverTimestamp() });
      return { ...(toProfile(snap.data()) ?? { gamesPlayed: 0, bestScore: 0, totalScore: 0 }), dorm };
    }
    const fresh: Profile = { dorm, gamesPlayed: 0, bestScore: 0, totalScore: 0 };
    tx.set(ref, { ...fresh, name: user.name, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    return fresh;
  });
}

/** Stores one finished game and updates the totals in a single transaction. */
export async function recordGame(uid: string, game: FinishedGame): Promise<Profile> {
  const ref = userDoc(uid);
  const gameRef = doc(collection(ref, 'games'));
  const score = game.results.reduce((sum, r) => sum + r.score, 0);

  return runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    const current = toProfile(snap.data());
    if (!current) throw new Error('Finish signing up before saving games.');

    tx.set(gameRef, {
      score,
      maxScore: game.results.length * MAX_ROUND_SCORE,
      rounds: game.results.map((r) => ({
        actual: r.location.position,
        guess: r.guess,
        distance: r.distance === null ? null : Math.round(r.distance),
        score: r.score,
      })),
      settings: game.settings,
      playedAt: serverTimestamp(),
    });

    const next: Profile = {
      dorm: current.dorm,
      gamesPlayed: current.gamesPlayed + 1,
      bestScore: Math.max(current.bestScore, score),
      totalScore: current.totalScore + score,
    };
    tx.update(ref, {
      gamesPlayed: next.gamesPlayed,
      bestScore: next.bestScore,
      totalScore: next.totalScore,
      updatedAt: serverTimestamp(),
    });
    return next;
  });
}

export async function recentGames(uid: string, count = 5): Promise<SavedGame[]> {
  const snap = await getDocs(query(collection(userDoc(uid), 'games'), orderBy('playedAt', 'desc'), limit(count)));
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      score: Number(data.score ?? 0),
      maxScore: Number(data.maxScore ?? 0),
      rounds: Array.isArray(data.rounds) ? data.rounds.length : 0,
      playedAt: (data.playedAt as Timestamp | null)?.toDate() ?? null,
    };
  });
}
