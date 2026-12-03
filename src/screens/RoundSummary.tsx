import { useEffect, useMemo, useRef } from 'react';
import { dialogIsOpen } from '../components/keys';
import { ResultMap } from '../components/ResultMap';
import { useCountUp } from '../components/useCountUp';
import { formatDistance } from '../game/geo';
import { MAX_ROUND_SCORE } from '../game/scoring';
import type { RoundResult } from '../game/types';

interface Props {
  result: RoundResult;
  round: number;
  totalRounds: number;
  totalScore: number;
  /** A guest's first round: going on needs an account. */
  locked?: boolean;
  onCreateAccount?(): void;
  onNext(): void;
}

export function RoundSummary({ result, round, totalRounds, totalScore, locked = false, onCreateAccount, onNext }: Props) {
  const results = useMemo(() => [result], [result]);
  const isLast = round === totalRounds;
  const shown = useCountUp(result.score);
  const nextRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (locked) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && !dialogIsOpen()) {
        e.preventDefault();
        onNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onNext, locked]);

  // After signing up, the popup closes and focus comes back to "Next round".
  useEffect(() => {
    if (!locked) nextRef.current?.focus();
  }, [locked]);

  return (
    <div className="results-screen">
      <ResultMap results={results} />
      <div className="results-card">
        <div className="results-head">
          <span className="eyebrow">
            Round {round}/{totalRounds}
          </span>
          <span className="eyebrow eyebrow-right">Total {totalScore.toLocaleString()}</span>
        </div>
        <p className="big-score">
          {shown.toLocaleString()}
          <span> pts</span>
        </p>
        <ScoreBar score={result.score} max={MAX_ROUND_SCORE} />
        <p className="results-detail">
          {result.distance === null ? 'No pin placed' : <><strong>{formatDistance(result.distance)}</strong> away</>}
        </p>
        {locked ? (
          <div className="gate">
            <p className="gate-text">To play more, create an account.</p>
            <button className="btn btn-primary btn-wide" onClick={onCreateAccount} autoFocus>
              Create account
            </button>
          </div>
        ) : (
          <button ref={nextRef} className="btn btn-primary btn-wide" onClick={onNext}>
            {isLast ? 'Results' : 'Next round'} <kbd>Space</kbd>
          </button>
        )}
      </div>
    </div>
  );
}

export function ScoreBar({ score, max }: { score: number; max: number }) {
  return (
    <div className="score-bar" role="meter" aria-valuemin={0} aria-valuemax={max} aria-valuenow={score}>
      <div className="score-bar-fill" style={{ width: `${(score / max) * 100}%` }} />
    </div>
  );
}
