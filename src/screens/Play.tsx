import { useCallback, useEffect, useRef, useState } from 'react';
import { Compass } from '../components/Compass';
import { dialogIsOpen } from '../components/keys';
import { GuessMap } from '../components/GuessMap';
import { Panorama, type PanoramaHandle } from '../components/Panorama';
import type { LatLng } from '../game/geo';
import type { GameSettings, Location } from '../game/types';
import type { StreetViewLib } from '../maps/googleMaps';

interface Props {
  lib: StreetViewLib;
  location: Location;
  settings: GameSettings;
  round: number;
  totalScore: number;
  onGuess(guess: LatLng | null): void;
  onQuit(): void;
}

export function Play({ lib, location, settings, round, totalScore, onGuess, onQuit }: Props) {
  const [guess, setGuess] = useState<LatLng | null>(null);
  const [heading, setHeading] = useState(location.heading);
  const panoRef = useRef<PanoramaHandle>(null);
  const submittedRef = useRef(false);
  const guessRef = useRef(guess);
  guessRef.current = guess;
  const onGuessRef = useRef(onGuess);
  onGuessRef.current = onGuess;

  // Stable across renders so the timer and key listener don't restart.
  const submit = useCallback((g: LatLng | null) => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    onGuessRef.current(g);
  }, []);

  // Countdown. When time runs out, whatever pin is down counts (or nothing).
  const [secondsLeft, setSecondsLeft] = useState(settings.timeLimit);
  useEffect(() => {
    if (!settings.timeLimit) return;
    const deadline = Date.now() + settings.timeLimit * 1000;
    const id = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left === 0) {
        window.clearInterval(id);
        submit(guessRef.current);
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [settings.timeLimit, submit]);

  // Space or Enter makes the guess once a pin is down.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && guessRef.current && !dialogIsOpen()) {
        e.preventDefault();
        submit(guessRef.current);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [submit]);

  const lowTime = settings.timeLimit > 0 && secondsLeft <= 10;
  const timeFraction = settings.timeLimit ? secondsLeft / settings.timeLimit : 1;

  return (
    <div className="play">
      <Panorama
        ref={panoRef}
        lib={lib}
        location={location}
        moveMode={settings.moveMode}
        onHeadingChange={setHeading}
      />

      <div className="play-top">
        <div className="play-actions">
          <button className="hud-button" onClick={onQuit} title="Leave game">
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M15 6l-6 6 6 6" />
            </svg>
            <span>Leave game</span>
          </button>
          {settings.moveMode === 'roam' && (
            <button className="hud-button" onClick={() => panoRef.current?.returnToStart()} title="Return to start">
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d="M6 21V4M6 4h11l-2 4 2 4H6" />
              </svg>
              <span>Return to start</span>
            </button>
          )}
        </div>

        <Compass heading={heading} />

        <div className="stats">
          <div className="stat">
            <span className="stat-label">Round</span>
            <span className="stat-value">
              {round}
              <small>/{settings.rounds}</small>
            </span>
          </div>
          <div className="stat">
            <span className="stat-label">Score</span>
            <span className="stat-value">{totalScore.toLocaleString()}</span>
          </div>
          {settings.timeLimit > 0 && (
            <div className={`stat stat-timer${lowTime ? ' stat-warn' : ''}`}>
              <span className="stat-label">Time</span>
              <span className="stat-value">{formatClock(secondsLeft)}</span>
              <span className="timer-bar" style={{ transform: `scaleX(${timeFraction})` }} />
            </div>
          )}
        </div>
      </div>

      <GuessMap guess={guess} onGuessChange={setGuess} onSubmit={() => submit(guess)} />
    </div>
  );
}

function formatClock(s: number) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
