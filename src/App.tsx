import { useCallback, useEffect, useRef, useState } from 'react';
import { ACCOUNTS_ENABLED, useAccount } from './account/AccountContext';
import { distanceMeters, type LatLng } from './game/geo';
import { scoreForDistance } from './game/scoring';
import { DEFAULT_SETTINGS, type GameSettings, type Location, type RoundResult } from './game/types';
import { findRandomLocation } from './maps/findLocation';
import { GOOGLE_MAPS_API_KEY, loadStreetView, onGoogleAuthFailure, type StreetViewLib } from './maps/googleMaps';
import { GameSummary } from './screens/GameSummary';
import { Home, PinMark } from './screens/Home';
import { Play } from './screens/Play';
import { RoundSummary } from './screens/RoundSummary';

type Phase =
  | { kind: 'home' }
  | { kind: 'loading' }
  | { kind: 'playing'; location: Location }
  | { kind: 'roundResult' }
  | { kind: 'summary' };

const SETTINGS_KEY = 'lost-on-the-farm:settings';

function loadSettings(): GameSettings {
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? 'null');
    return saved ? { ...DEFAULT_SETTINGS, ...saved } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

const HAS_KEY = Boolean(GOOGLE_MAPS_API_KEY);

export function App() {
  const [settings, setSettings] = useState<GameSettings>(loadSettings);
  // Opening the site drops you straight into round 1; the home screen is for after.
  const [phase, setPhase] = useState<Phase>({ kind: HAS_KEY ? 'loading' : 'home' });
  const [results, setResults] = useState<RoundResult[]>([]);
  const [lib, setLib] = useState<StreetViewLib | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      /* storage unavailable; settings just won't persist */
    }
  }, [settings]);

  useEffect(
    () =>
      onGoogleAuthFailure(() => {
        setError(
          'Google rejected the API key. Check that it is correct, that the Maps JavaScript API is enabled, and that billing is set up on the project.',
        );
        setPhase({ kind: 'home' });
      }),
    [],
  );

  const startRound = useCallback(
    async (previous: RoundResult[]) => {
      setPhase({ kind: 'loading' });
      try {
        const svLib = lib ?? (await loadStreetView());
        setLib(svLib);
        const location = await findRandomLocation(
          svLib,
          previous.map((r) => r.location),
        );
        setPhase({ kind: 'playing', location });
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
        setPhase({ kind: 'home' });
      }
    },
    [lib],
  );

  const autoStarted = useRef(false);
  useEffect(() => {
    if (!HAS_KEY || autoStarted.current) return;
    autoStarted.current = true;
    void startRound([]);
  }, [startRound]);

  // Guests get one round. To play more they create an account (when accounts are set up).
  const account = useAccount();
  const needsAccount = ACCOUNTS_ENABLED && account.status !== 'signedIn';

  const startGame = () => {
    setError(null);
    setResults([]);
    void startRound([]);
  };

  const handleGuess = (location: Location) => (guess: LatLng | null) => {
    const distance = guess ? distanceMeters(guess, location.position) : null;
    const score = distance === null ? 0 : scoreForDistance(distance);
    setResults((r) => [...r, { location, guess, distance, score }]);
    setPhase({ kind: 'roundResult' });
  };

  const nextRound = useCallback(() => {
    if (results.length >= settings.rounds) setPhase({ kind: 'summary' });
    else void startRound(results);
  }, [results, settings.rounds, startRound]);

  const totalScore = results.reduce((sum, r) => sum + r.score, 0);

  switch (phase.kind) {
    case 'home':
      return (
        <Home
          settings={settings}
          onSettingsChange={setSettings}
          onStart={startGame}
          hasKey={HAS_KEY}
          error={error}
        />
      );
    case 'loading':
      return (
        <div className="loading" role="status">
          <PinMark className="loading-mark" />
          <p className="loading-title">
            Round {results.length + 1}/{settings.rounds}
          </p>
          <span className="spinner" aria-hidden />
        </div>
      );
    case 'playing':
      return (
        <Play
          key={phase.location.panoId}
          lib={lib!}
          location={phase.location}
          settings={settings}
          round={results.length + 1}
          totalScore={totalScore}
          onGuess={handleGuess(phase.location)}
          onQuit={() => setPhase({ kind: 'home' })}
        />
      );
    case 'roundResult':
      return (
        <RoundSummary
          result={results[results.length - 1]}
          round={results.length}
          totalRounds={settings.rounds}
          totalScore={totalScore}
          locked={needsAccount && results.length < settings.rounds}
          onCreateAccount={account.openAccountDialog}
          onNext={nextRound}
        />
      );
    case 'summary':
      return (
        <GameSummary
          results={results}
          settings={settings}
          onPlayAgain={startGame}
          onHome={() => setPhase({ kind: 'home' })}
        />
      );
  }
}
