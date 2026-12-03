import { useState } from 'react';
import { CampusBackdrop } from '../components/CampusBackdrop';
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
  { value: 0, label: 'Off' },
  { value: 30, label: '30s' },
  { value: 60, label: '1m' },
  { value: 120, label: '2m' },
];
const MOVE_OPTIONS: { value: MoveMode; label: string; hint: string }[] = [
  { value: 'roam', label: 'Roam', hint: 'Walk around freely' },
  { value: 'stay', label: 'Stay put', hint: 'Look around, no walking' },
  { value: 'frozen', label: 'Snapshot', hint: 'One frozen view' },
];

const moveLabel = (m: MoveMode) => MOVE_OPTIONS.find((o) => o.value === m)?.label ?? m;
const timeLabel = (t: number) => (t ? `${TIME_OPTIONS.find((o) => o.value === t)?.label} per round` : 'No timer');

export function Home({ settings, onSettingsChange, onStart, hasKey, error }: Props) {
  const [customizing, setCustomizing] = useState(false);
  const set = (patch: Partial<GameSettings>) => onSettingsChange({ ...settings, ...patch });

  return (
    <main className="home">
      <CampusBackdrop />

      <div className="home-content">
        <div className="home-hero">
          <PinMark className="home-mark" />
          <p className="home-kicker">A Stanford campus location game</p>
          <h1 className="home-title">
            Lost on
            <br />
            the Farm
          </h1>
          <p className="home-sub">
            You get dropped somewhere on campus. Look around, then drop a pin where you think you are.
          </p>
        </div>

        {!hasKey && (
          <div className="notice">
            <strong>One setup step left.</strong> Copy <code>.env.example</code> to <code>.env.local</code>, add your
            Google Maps key after <code>VITE_GOOGLE_MAPS_API_KEY=</code>, and restart <code>npm run dev</code>.
          </div>
        )}
        {error && <div className="notice notice-error">{error}</div>}

        <button className="play-button" disabled={!hasKey} onClick={onStart} autoFocus>
          <span>Play</span>
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
          </svg>
        </button>

        <div className="mode-line">
          <span className="chip">{settings.rounds} rounds</span>
          <span className="chip">{timeLabel(settings.timeLimit)}</span>
          <span className="chip">{moveLabel(settings.moveMode)}</span>
          <button className="link-button" onClick={() => setCustomizing((v) => !v)} aria-expanded={customizing}>
            {customizing ? 'Done' : 'Customize'}
          </button>
        </div>

        {customizing && (
          <div className="settings-card">
            <fieldset className="setting">
              <legend>Rounds</legend>
              <div className="segmented">
                {ROUND_OPTIONS.map((n) => (
                  <button
                    key={n}
                    className={settings.rounds === n ? 'active' : ''}
                    onClick={() => set({ rounds: n })}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="setting">
              <legend>Timer</legend>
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
          </div>
        )}

        <p className="home-foot">Up to 5,000 points a round · the closer the pin, the more you score</p>
      </div>
    </main>
  );
}

export function PinMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <path d="M16 2a11 11 0 0 0-11 11c0 7.6 8.6 15.4 10.2 16.8a1.2 1.2 0 0 0 1.6 0C18.4 28.4 27 20.6 27 13A11 11 0 0 0 16 2Z" />
      <circle cx="16" cy="13" r="4.2" className="pin-mark-dot" />
    </svg>
  );
}
