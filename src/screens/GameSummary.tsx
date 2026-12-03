import { useMemo } from 'react';
import { SaveGameStatus } from '../account/SaveGameStatus';
import { ResultMap } from '../components/ResultMap';
import { useCountUp } from '../components/useCountUp';
import { formatDistance } from '../game/geo';
import { MAX_ROUND_SCORE } from '../game/scoring';
import type { GameSettings, RoundResult } from '../game/types';
import { ScoreBar } from './RoundSummary';

interface Props {
  results: RoundResult[];
  settings: GameSettings;
  onPlayAgain(): void;
  onHome(): void;
}

export function GameSummary({ results, settings, onPlayAgain, onHome }: Props) {
  const game = useMemo(() => ({ settings, results }), [settings, results]);
  const total = results.reduce((sum, r) => sum + r.score, 0);
  const max = results.length * MAX_ROUND_SCORE;
  const shown = useCountUp(total, 1200);

  return (
    <div className="results-screen">
      <ResultMap results={results} numbered />
      <div className="results-card results-card-wide">
        <div className="results-head">
          <span className="eyebrow">Final score</span>
          <SaveGameStatus game={game} />
        </div>
        <p className="big-score">
          {shown.toLocaleString()}
          <span> / {max.toLocaleString()}</span>
        </p>
        <ScoreBar score={total} max={max} />

        <ol className="round-chips">
          {results.map((r, i) => (
            <li key={r.location.panoId} className="round-chip">
              <span className="round-chip-num">{i + 1}</span>
              <span className="round-chip-score">{r.score.toLocaleString()}</span>
              <span className="round-chip-dist">{r.distance === null ? 'No guess' : formatDistance(r.distance)}</span>
            </li>
          ))}
        </ol>

        <div className="results-actions">
          <button className="btn btn-primary btn-wide" onClick={onPlayAgain} autoFocus>
            Play again
          </button>
          <button className="btn btn-quiet btn-wide" onClick={onHome}>
            Home
          </button>
        </div>
      </div>
    </div>
  );
}

