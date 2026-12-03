import { useEffect, useRef, useState } from 'react';
import { useAccount } from './AccountContext';
import { EditDormDialog } from './AccountDialog';
import { GoogleMark } from './GoogleMark';
import type { SavedGame } from './types';

/** Home screen, top right: "Sign in", or your name with a panel of your stats. */
export function AccountMenu() {
  const { status, user, profile, openAccountDialog } = useAccount();
  const [open, setOpen] = useState(false);

  if (status === 'disabled' || status === 'loading' || status === 'needsDorm') return null;

  if (status === 'signedOut' || !user || !profile) {
    return (
      <div className="account">
        <button className="btn btn-quiet account-signin" onClick={openAccountDialog}>
          <GoogleMark />
          Sign in
        </button>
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

      {editingDorm && <EditDormDialog onClose={() => setEditingDorm(false)} />}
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
