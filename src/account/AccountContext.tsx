import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { AccountUser, FinishedGame, FirebaseConfig, Profile, SavedGame } from './types';

type Client = typeof import('./firebaseClient');

const env = import.meta.env;
const config: FirebaseConfig = {
  apiKey: (env.VITE_FIREBASE_API_KEY ?? '').trim(),
  authDomain: (env.VITE_FIREBASE_AUTH_DOMAIN ?? '').trim(),
  projectId: (env.VITE_FIREBASE_PROJECT_ID ?? '').trim(),
  appId: (env.VITE_FIREBASE_APP_ID ?? '').trim(),
};

/** Accounts only exist when Firebase is configured in .env.local. */
export const ACCOUNTS_ENABLED = Object.values(config).every(Boolean);

export type AccountStatus =
  | 'disabled' // no Firebase config
  | 'loading'
  | 'signedOut'
  | 'needsDorm' // signed in with Google, sign-up not finished
  | 'signedIn';

interface AccountState {
  status: AccountStatus;
  user: AccountUser | null;
  profile: Profile | null;
  error: string | null;
  /** The sign-up popup (Google, then dorm). It also opens on its own while a dorm is owed. */
  dialogOpen: boolean;
  openAccountDialog(): void;
  closeAccountDialog(): void;
  signIn(): Promise<void>;
  signOut(): Promise<void>;
  saveDorm(dorm: string): Promise<void>;
  recordGame(game: FinishedGame): Promise<void>;
  recentGames(): Promise<SavedGame[]>;
}

const AccountContext = createContext<AccountState | null>(null);

let clientPromise: Promise<Client> | null = null;
function loadClient(): Promise<Client> {
  clientPromise ??= import('./firebaseClient').then((c) => {
    c.init(config);
    return c;
  });
  return clientPromise;
}

const FRIENDLY: Record<string, string> = {
  'auth/unauthorized-domain': "This address isn't in Firebase's authorized domains. Add it under Authentication → Settings.",
  'auth/operation-not-allowed': 'Google sign-in is turned off. Enable it under Authentication → Sign-in method.',
  'auth/configuration-not-found': 'Google sign-in is turned off. Enable it under Authentication → Sign-in method.',
  'auth/invalid-api-key': 'Firebase rejected the API key in .env.local.',
  'auth/network-request-failed': "Couldn't reach Google. Check your connection.",
  'permission-denied': 'Firestore refused the request. Publish firestore.rules in the Firebase console.',
  unavailable: "Couldn't reach Firestore. Check your connection.",
};

/** A readable message for Firebase errors, which otherwise read "Firebase: Error (auth/…)". */
export function describeError(e: unknown): string {
  const code = (e as { code?: string } | null)?.code;
  if (code && FRIENDLY[code]) return FRIENDLY[code];
  return e instanceof Error ? e.message : String(e);
}

export function AccountProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AccountStatus>(ACCOUNTS_ENABLED ? 'loading' : 'disabled');
  const [user, setUser] = useState<AccountUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const userRef = useRef<AccountUser | null>(null);

  /** Works out where a signed-in user stands: finished sign-up, or still owes a dorm. */
  const loadUser = useCallback(async (client: Client, u: AccountUser | null) => {
    userRef.current = u;
    setUser(u);
    if (!u) {
      setProfile(null);
      setStatus('signedOut');
      return;
    }
    setStatus('loading');
    try {
      const p = await client.loadProfile(u.uid);
      if (userRef.current?.uid !== u.uid) return;
      setProfile(p);
      setStatus(p ? 'signedIn' : 'needsDorm');
    } catch (e) {
      if (userRef.current?.uid !== u.uid) return;
      setError(describeError(e));
      setStatus('signedOut');
    }
  }, []);

  useEffect(() => {
    if (!ACCOUNTS_ENABLED) return;
    let unsub: (() => void) | undefined;
    let cancelled = false;
    loadClient()
      .then((client) => {
        if (cancelled) return;
        unsub = client.watchUser((u) => void loadUser(client, u));
      })
      .catch((e) => {
        setError(describeError(e));
        setStatus('signedOut');
      });
    return () => {
      cancelled = true;
      unsub?.();
    };
  }, [loadUser]);

  const signIn = useCallback(async () => {
    setError(null);
    try {
      const client = await loadClient();
      const u = await client.signInWithGoogle();
      // Signing in again as the same account doesn't fire the auth listener,
      // so load the profile here too.
      if (u) await loadUser(client, u);
    } catch (e) {
      setError(describeError(e));
    }
  }, [loadUser]);

  const signOut = useCallback(async () => {
    await (await loadClient()).signOutUser();
  }, []);

  const saveDorm = useCallback(async (dorm: string) => {
    const u = userRef.current;
    if (!u) return;
    const p = await (await loadClient()).saveDorm(u, dorm);
    setProfile(p);
    setStatus('signedIn');
  }, []);

  const recordGame = useCallback(async (game: FinishedGame) => {
    const u = userRef.current;
    if (!u) throw new Error('Not signed in.');
    const p = await (await loadClient()).recordGame(u.uid, game);
    setProfile(p);
  }, []);

  const recentGames = useCallback(async () => {
    const u = userRef.current;
    if (!u) return [];
    return (await loadClient()).recentGames(u.uid);
  }, []);

  // Done once the account exists.
  useEffect(() => {
    if (status === 'signedIn') setDialogOpen(false);
  }, [status]);

  const openAccountDialog = useCallback(() => {
    setError(null);
    setDialogOpen(true);
  }, []);
  const closeAccountDialog = useCallback(() => setDialogOpen(false), []);

  const value = useMemo<AccountState>(
    () => ({
      status,
      user,
      profile,
      error,
      dialogOpen,
      openAccountDialog,
      closeAccountDialog,
      signIn,
      signOut,
      saveDorm,
      recordGame,
      recentGames,
    }),
    [status, user, profile, error, dialogOpen, openAccountDialog, closeAccountDialog, signIn, signOut, saveDorm, recordGame, recentGames],
  );

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export function useAccount(): AccountState {
  const ctx = useContext(AccountContext);
  if (!ctx) throw new Error('useAccount must be used inside <AccountProvider>.');
  return ctx;
}
