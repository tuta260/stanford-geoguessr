import { useEffect, useMemo } from 'react';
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
  onNext(): void;
}

export function RoundSummary({ result, round, totalRounds, totalScore, onNext }: Props) {
  const results = useMemo(() => [result], [result]);
  const isLast = round === totalRounds;
  const shown = useCountUp(result.score);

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
        <button className="btn btn-primary btn-wide" onClick={onNext} autoFocus>
          {isLast ? 'Results' : 'Next round'} <kbd>Space</kbd>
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
