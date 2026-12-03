import type { GameSettings, MoveMode } from '../game/types';

interface Props {
  settings: GameSettings;
  onSettingsChange(s: GameSettings): void;
  onStart(): void;
  hasKey: boolean;
  error: string | null;
}

const ROUND_OPTIONS = [3, 5, 10];
const TIME_OPTIONS: { value: number; label: string }[] = [
  { value: 0, label: 'No limit' },
  { value: 30, label: '30 sec' },
  { value: 60, label: '1 min' },
  { value: 120, label: '2 min' },
];
const MOVE_OPTIONS: { value: MoveMode; label: string; hint: string }[] = [
  { value: 'roam', label: 'Roam', hint: 'Walk around freely' },
  { value: 'stay', label: 'Stay put', hint: 'Look around, no walking' },
  { value: 'frozen', label: 'Snapshot', hint: 'No walking, panning or zooming' },
];

export function Home({ settings, onSettingsChange, onStart, hasKey, error }: Props) {
  const set = (patch: Partial<GameSettings>) => onSettingsChange({ ...settings, ...patch });

  return (
    <main className="home">
      <div className="home-card">
        <div className="brand">
          <svg viewBox="0 0 32 32" className="brand-mark" aria-hidden>
            <circle cx="16" cy="13" r="8" />
            <path d="M16 31 8 17h16z" />
            <circle cx="16" cy="13" r="3" className="brand-dot" />
          </svg>
          <div>
            <h1>Lost on the Farm</h1>
            <p className="tagline">A Stanford campus location game</p>
          </div>
        </div>

        <p className="intro">
          You get dropped at a random spot on campus. Look around, find clues, then put a pin where you think you
          are. The closer your pin, the more points you get, up to 5,000 a round.
        </p>

        {!hasKey && (
          <div className="notice">
            <strong>One setup step left.</strong> The game needs a Google Maps API key for Street View. Copy{' '}
            <code>.env.example</code> to <code>.env.local</code>, paste your key after{' '}
            <code>VITE_GOOGLE_MAPS_API_KEY=</code>, and restart <code>npm run dev</code>.
          </div>
        )}
        {error && <div className="notice notice-error">{error}</div>}

        <fieldset className="setting">
          <legend>Rounds</legend>
          <div className="segmented">
            {ROUND_OPTIONS.map((n) => (
              <button key={n} className={settings.rounds === n ? 'active' : ''} onClick={() => set({ rounds: n })}>
                {n}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="setting">
          <legend>Time per round</legend>
          <div className="segmented">
            {TIME_OPTIONS.map((t) => (
              <button
                key={t.value}
                className={settings.timeLimit === t.value ? 'active' : ''}
                onClick={() => set({ timeLimit: t.value })}
              >
                {t.label}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="setting">
          <legend>Movement</legend>
          <div className="segmented segmented-tall">
            {MOVE_OPTIONS.map((m) => (
              <button
                key={m.value}
                className={settings.moveMode === m.value ? 'active' : ''}
                onClick={() => set({ moveMode: m.value })}
              >
                <span>{m.label}</span>
                <small>{m.hint}</small>
              </button>
            ))}
          </div>
        </fieldset>

        <button className="btn btn-primary btn-large" disabled={!hasKey} onClick={onStart}>
          Start game
        </button>
      </div>
    </main>
  );
}
