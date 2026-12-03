import { useEffect, useRef, useState } from 'react';
import { useAccount } from './AccountContext';
import { DormDialog } from './DormDialog';
import type { SavedGame } from './types';

/** Home screen, top right: "Sign in", or your name with a panel of your stats. */
export function AccountMenu() {
  const { status, user, profile, error, signIn } = useAccount();
  const [open, setOpen] = useState(false);

  if (status === 'disabled' || status === 'loading' || status === 'needsDorm') return null;

  if (status === 'signedOut' || !user || !profile) {
    return (
      <div className="account">
        <button className="btn btn-quiet account-signin" onClick={signIn}>
          <GoogleMark />
          Sign in
        </button>
        {error && (
          <p className="account-error" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="account">
      <button className="account-chip" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="account-panel">
        <Avatar name={user.name} photoURL={user.photoURL} />
        <span>{user.name.split(' ')[0]}</span>
      </button>
      {open && <AccountPanel onClose={() => setOpen(false)} />}
    </div>
  );
}

function AccountPanel({ onClose }: { onClose(): void }) {
  const { user, profile, signOut, recentGames } = useAccount();
  const ref = useRef<HTMLDivElement>(null);
  const [games, setGames] = useState<SavedGame[] | null>(null);
  const [editingDorm, setEditingDorm] = useState(false);

  useEffect(() => {
    let live = true;
    recentGames()
      .then((g) => live && setGames(g))
      .catch(() => live && setGames([]));
    return () => {
      live = false;
    };
  }, [recentGames, profile?.gamesPlayed]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!editingDorm && ref.current && !ref.current.parentElement?.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !editingDorm && onClose();
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose, editingDorm]);

  if (!user || !profile) return null;
  const average = profile.gamesPlayed ? Math.round(profile.totalScore / profile.gamesPlayed) : 0;

  return (
    <div className="account-panel" id="account-panel" ref={ref}>
      <div className="account-who">
        <strong>{user.name}</strong>
        <span>{profile.dorm}</span>
        <button className="text-button" onClick={() => setEditingDorm(true)}>
          Change dorm
        </button>
      </div>

      <dl className="account-stats">
        <div>
          <dt>Games</dt>
          <dd>{profile.gamesPlayed}</dd>
        </div>
        <div>
          <dt>Best</dt>
          <dd>{profile.bestScore.toLocaleString()}</dd>
        </div>
        <div>
          <dt>Average</dt>
          <dd>{average.toLocaleString()}</dd>
        </div>
      </dl>

      {games && games.length > 0 && (
        <ol className="account-games">
          {games.map((g) => (
            <li key={g.id}>
              <span>{g.playedAt ? g.playedAt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'Now'}</span>
              <span>
                {g.score.toLocaleString()} <small>/ {g.maxScore.toLocaleString()}</small>
              </span>
            </li>
          ))}
        </ol>
      )}

      <button className="btn btn-quiet btn-wide" onClick={() => void signOut()}>
        Sign out
      </button>

      {editingDorm && <DormDialog mode="edit" onClose={() => setEditingDorm(false)} />}
    </div>
  );
}

function Avatar({ name, photoURL }: { name: string; photoURL: string | null }) {
  const [broken, setBroken] = useState(false);
  if (photoURL && !broken) {
    return <img className="avatar" src={photoURL} alt="" referrerPolicy="no-referrer" onError={() => setBroken(true)} />;
  }
  return (
    <span className="avatar avatar-initial" aria-hidden>
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

/** Google's "G", as its sign-in branding asks for. */
function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden>
      <path
        fill="#FFC107"
        d="M43.6 20.1H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"
      />
      <path
        fill="#FF3D00"
        d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2c-2 1.5-4.5 2.4-7.2 2.4-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"
      />
    </svg>
  );
}
