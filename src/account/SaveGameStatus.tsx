import { useCallback, useEffect, useRef, useState } from 'react';
import { useAccount } from './AccountContext';
import type { FinishedGame } from './types';

/**
 * On the final results: saves the game once you're signed in, or offers to
 * sign in. Signing in after the game ends still saves it.
 */
export function SaveGameStatus({ game }: { game: FinishedGame }) {
  const { status, error, signIn, recordGame } = useAccount();
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle');
  const savedFor = useRef<FinishedGame | null>(null);

  const save = useCallback(async () => {
    savedFor.current = game;
    setState('saving');
    try {
      await recordGame(game);
      setState('saved');
    } catch {
      setState('failed');
    }
  }, [game, recordGame]);

  useEffect(() => {
    if (status === 'signedIn' && savedFor.current !== game) void save();
  }, [status, game, save]);

  if (status === 'disabled' || status === 'loading' || status === 'needsDorm') return null;

  if (status === 'signedOut') {
    return (
      <span className="save-status">
        {error && <span className="save-error">{error}</span>}
        <button className="text-button save-signin" onClick={signIn}>
          Sign in to save
        </button>
      </span>
    );
  }

  return (
    <span className="save-status" role="status">
      {state === 'saving' && 'Saving…'}
      {state === 'saved' && 'Saved'}
      {state === 'failed' && (
        <>
          <span className="save-error">Not saved</span>
          <button className="text-button save-signin" onClick={() => void save()}>
            Try again
          </button>
        </>
      )}
    </span>
  );
}
