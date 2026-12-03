import { useEffect, useMemo } from 'react';
import { ResultMap } from '../components/ResultMap';
import { formatDistance } from '../game/geo';
import { MAX_ROUND_SCORE } from '../game/scoring';
import type { RoundResult } from '../game/types';

interface Props {
  result: RoundResult;
  round: number;
  totalRounds: number;
  onNext(): void;
}

export function RoundSummary({ result, round, totalRounds, onNext }: Props) {
  const results = useMemo(() => [result], [result]);
  const isLast = round === totalRounds;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
        e.preventDefault();
        onNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onNext]);

  return (
    <div className="results-screen">
      <ResultMap results={results} />
      <div className="results-panel">
        <p className="results-eyebrow">
          Round {round} of {totalRounds}
        </p>
        <p className="results-score">
          {result.score.toLocaleString()} <span>points</span>
        </p>
        <ScoreBar score={result.score} max={MAX_ROUND_SCORE} />
        <p className="results-detail">
          {result.distance === null
            ? "Time ran out before you placed a pin."
            : `Your guess was ${formatDistance(result.distance)} from the spot.`}
        </p>
        <button className="btn btn-primary btn-large" onClick={onNext} autoFocus>
          {isLast ? 'See final results' : 'Next round'}
        </button>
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
