import { ResultMap } from '../components/ResultMap';
import { useCountUp } from '../components/useCountUp';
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
  const shown = useCountUp(total, 1500);

  return (
    <div className="results-screen">
      <ResultMap results={results} numbered />
      <div className="results-card results-card-wide">
        <div className="results-head">
          <span className="eyebrow">Game over</span>
          <span className="eyebrow eyebrow-right">{verdict(total / max)}</span>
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
          <button className="cta" onClick={onPlayAgain} autoFocus>
            Play again
          </button>
          <button className="cta cta-quiet" onClick={onHome}>
            Change settings
          </button>
        </div>
      </div>
    </div>
  );
}

function verdict(fraction: number): string {
  if (fraction >= 0.9) return 'Campus tour guide';
  if (fraction >= 0.7) return 'Knows the Farm';
  if (fraction >= 0.45) return 'Solid sophomore';
  if (fraction >= 0.2) return 'Still on the bike map';
  return 'Admitted student weekend';
}
