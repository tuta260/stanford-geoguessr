import { useEffect, useRef, useState, type FormEvent } from 'react';
import { describeError, useAccount } from './AccountContext';
import { DORM_SUGGESTIONS, OFF_CAMPUS } from './dorms';
import { MAX_DORM_LENGTH } from './types';

interface Props {
  /** "signup" finishes a new account; "edit" changes the dorm later. */
  mode: 'signup' | 'edit';
  onClose?(): void;
}

/** Asks for the player's dorm. Sign-up isn't finished until it's answered. */
export function DormDialog({ mode, onClose }: Props) {
  const { user, profile, saveDorm, signOut } = useAccount();
  const ref = useRef<HTMLDialogElement>(null);
  const [dorm, setDorm] = useState(mode === 'edit' ? (profile?.dorm ?? '') : '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  const trimmed = dorm.trim();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!trimmed) return;
    setSaving(true);
    setError(null);
    try {
      await saveDorm(trimmed.slice(0, MAX_DORM_LENGTH));
      onClose?.();
    } catch (err) {
      setError(describeError(err));
      setSaving(false);
    }
  };

  // Backing out of sign-up signs you out again: no dorm, no account.
  const cancel = () => (mode === 'signup' ? void signOut() : onClose?.());

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby="dorm-title"
      onCancel={(e) => {
        e.preventDefault();
        cancel();
      }}
    >
      <form onSubmit={submit} className="dialog-body">
        <h2 id="dorm-title" className="dialog-title">
          {mode === 'signup' ? 'Which dorm are you in?' : 'Change dorm'}
        </h2>
        {mode === 'signup' && user && <p className="dialog-sub">Signed in as {user.email ?? user.name}</p>}

        <label className="field">
          <span className="field-label">Dorm</span>
          <input
            className="field-input"
            list="dorm-options"
            value={dorm}
            onChange={(e) => setDorm(e.target.value)}
            maxLength={MAX_DORM_LENGTH}
            autoComplete="off"
            autoFocus
            required
          />
          <datalist id="dorm-options">
            {DORM_SUGGESTIONS.map((d) => (
              <option key={d} value={d} />
            ))}
          </datalist>
        </label>
        <button type="button" className="text-button dialog-shortcut" onClick={() => setDorm(OFF_CAMPUS)}>
          I live off campus
        </button>

        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}

        <div className="dialog-actions">
          <button type="submit" className="btn btn-primary" disabled={!trimmed || saving}>
            {saving ? 'Saving…' : mode === 'signup' ? 'Create account' : 'Save dorm'}
          </button>
          <button type="button" className="btn btn-quiet" onClick={cancel} disabled={saving}>
            Cancel
          </button>
        </div>
      </form>
    </dialog>
  );
}

/** Shown over any screen while a Google sign-in is waiting on its dorm answer. */
export function SignupPrompt() {
  const { status } = useAccount();
  return status === 'needsDorm' ? <DormDialog mode="signup" /> : null;
}
