import { ResultMap } from '../components/ResultMap';
import { formatDistance } from '../game/geo';
import { MAX_ROUND_SCORE } from '../game/scoring';
import type { RoundResult } from '../game/types';
import { ScoreBar } from './RoundSummary';

interface Props {
  results: RoundResult[];
  onPlayAgain(): void;
  onHome(): void;
}

export function GameSummary({ results, onPlayAgain, onHome }: Props) {
  const total = results.reduce((sum, r) => sum + r.score, 0);
  const max = results.length * MAX_ROUND_SCORE;

  return (
    <div className="results-screen">
      <ResultMap results={results} numbered />
      <div className="results-panel results-panel-wide">
        <p className="results-eyebrow">Final score</p>
        <p className="results-score">
          {total.toLocaleString()} <span>/ {max.toLocaleString()}</span>
        </p>
        <ScoreBar score={total} max={max} />
        <p className="results-detail">{verdict(total / max)}</p>

        <table className="round-table">
          <thead>
            <tr>
              <th>Round</th>
              <th>Distance</th>
              <th>Points</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r, i) => (
              <tr key={r.location.panoId}>
                <td>{i + 1}</td>
                <td>{r.distance === null ? 'No guess' : formatDistance(r.distance)}</td>
                <td>{r.score.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="results-actions">
          <button className="btn btn-primary btn-large" onClick={onPlayAgain} autoFocus>
            Play again
          </button>
          <button className="btn btn-secondary btn-large" onClick={onHome}>
            Change settings
          </button>
        </div>
      </div>
    </div>
  );
}

function verdict(fraction: number): string {
  if (fraction >= 0.9) return 'You could give the campus tour.';
  if (fraction >= 0.7) return 'You clearly know your way around.';
  if (fraction >= 0.45) return 'Not bad. You know the main spots.';
  if (fraction >= 0.2) return 'Time to explore more on a bike ride.';
  return 'Are you sure you go here?';
}
