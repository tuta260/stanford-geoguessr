import { useState, type CSSProperties } from 'react';
import { AccountMenu } from '../account/AccountMenu';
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
/** Stagger index for the entrance fade. */
const step = (i: number) => ({ '--i': i }) as CSSProperties;
const TIME_OPTIONS: { value: number; label: string }[] = [
  { value: 0, label: 'None' },
  { value: 30, label: '30 sec' },
  { value: 60, label: '1 min' },
  { value: 120, label: '2 min' },
];
const MOVE_OPTIONS: { value: MoveMode; label: string }[] = [
  { value: 'roam', label: 'Move' },
  { value: 'stay', label: 'No move' },
  { value: 'frozen', label: 'Fixed view' },
];

function summary(s: GameSettings): string {
  const time = s.timeLimit ? `${TIME_OPTIONS.find((o) => o.value === s.timeLimit)?.label} timer` : 'No timer';
  const move = MOVE_OPTIONS.find((o) => o.value === s.moveMode)?.label;
  return `${time} · ${move}`;
}

export function Home({ settings, onSettingsChange, onStart, hasKey, error }: Props) {
  const [customizing, setCustomizing] = useState(false);
  const set = (patch: Partial<GameSettings>) => onSettingsChange({ ...settings, ...patch });

  return (
    <main className="home">
      <CampusBackdrop />
      <AccountMenu />

      <div className="home-content">
        <h1 className="home-title" aria-label="Lost on the Farm">
          <span className="line" aria-hidden>
            <span className="line-inner">Lost on</span>
          </span>
          <span className="line" aria-hidden>
            <span className="line-inner">the Farm</span>
          </span>
        </h1>
        <p className="home-sub enter-fade" style={step(0)}>
          Guess where you are on Stanford's campus.
        </p>

        {!hasKey && (
          <p className="notice enter-fade" style={step(1)}>
            Add <code>VITE_GOOGLE_MAPS_API_KEY</code> to <code>.env.local</code> and restart the dev server.
          </p>
        )}
        {error && (
          <p className="notice notice-error" role="alert">
            {error}
          </p>
        )}

        <div className="home-actions enter-fade" style={step(1)}>
          <button className="btn btn-primary btn-xl" disabled={!hasKey} onClick={onStart} autoFocus>
            Play {settings.rounds} rounds
          </button>
        </div>

        <div className="home-settings enter-fade" style={step(2)}>
          <span className="home-summary">{summary(settings)}</span>
          <button
            className="text-button"
            onClick={() => setCustomizing((v) => !v)}
            aria-expanded={customizing}
            aria-controls="settings-panel"
          >
            {customizing ? 'Done' : 'Settings'}
          </button>
        </div>

        {customizing && (
          <div className="settings-panel" id="settings-panel">
            <fieldset className="setting">
              <legend>Rounds</legend>
              <div className="segmented">
                {ROUND_OPTIONS.map((n) => (
                  <button
                    key={n}
                    aria-pressed={settings.rounds === n}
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
                    aria-pressed={settings.timeLimit === t.value}
                    onClick={() => set({ timeLimit: t.value })}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="setting">
              <legend>Movement</legend>
              <div className="segmented">
                {MOVE_OPTIONS.map((m) => (
                  <button
                    key={m.value}
                    aria-pressed={settings.moveMode === m.value}
                    onClick={() => set({ moveMode: m.value })}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
        )}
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
