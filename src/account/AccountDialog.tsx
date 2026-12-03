import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { describeError, useAccount } from './AccountContext';
import { DORM_SUGGESTIONS, OFF_CAMPUS } from './dorms';
import { GoogleMark } from './GoogleMark';
import { MAX_DORM_LENGTH } from './types';

/**
 * The sign-up popup, in two steps: sign in with Google, then say which dorm
 * you're in. The account isn't created until the dorm is saved. Someone who
 * already has an account skips the dorm step.
 */
export function AccountDialog() {
  const { status, dialogOpen, closeAccountDialog, signOut } = useAccount();
  const needsDorm = status === 'needsDorm';
  const signingIn = dialogOpen && (status === 'signedOut' || status === 'loading');
  if (!needsDorm && !signingIn) return null;

  // Backing out of the dorm step signs you out again: no dorm, no account.
  const cancel = () => {
    closeAccountDialog();
    if (needsDorm) void signOut();
  };

  return (
    <Modal titleId="account-title" onCancel={cancel}>
      {needsDorm ? (
        <DormForm mode="signup" titleId="account-title" onDone={closeAccountDialog} onCancel={cancel} />
      ) : (
        <GoogleStep onCancel={cancel} />
      )}
    </Modal>
  );
}

/** "Change dorm", from the account panel. */
export function EditDormDialog({ onClose }: { onClose(): void }) {
  return (
    <Modal titleId="dorm-title" onCancel={onClose}>
      <DormForm mode="edit" titleId="dorm-title" onDone={onClose} onCancel={onClose} />
    </Modal>
  );
}

function Modal({ titleId, onCancel, children }: { titleId: string; onCancel(): void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
    >
      {children}
    </dialog>
  );
}

function GoogleStep({ onCancel }: { onCancel(): void }) {
  const { status, error, signIn } = useAccount();
  const [busy, setBusy] = useState(false);
  const working = busy || status === 'loading';

  const go = async () => {
    setBusy(true);
    try {
      await signIn();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="dialog-body">
      <p className="dialog-step">Step 1 of 2</p>
      <h2 id="account-title" className="dialog-title">
        Create an account
      </h2>
      <p className="dialog-sub">Sign in with Google, then pick your dorm. Your games and scores save to your account.</p>

      <button className="btn btn-google btn-wide dialog-main" onClick={go} disabled={working} autoFocus>
        <GoogleMark />
        {working ? 'Signing in…' : 'Continue with Google'}
      </button>
      <p className="dialog-note">Already have an account? This signs you in.</p>

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}

      <button type="button" className="text-button dialog-dismiss" onClick={onCancel}>
        Not now
      </button>
    </div>
  );
}

interface DormFormProps {
  mode: 'signup' | 'edit';
  titleId: string;
  onDone(): void;
  onCancel(): void;
}

function DormForm({ mode, titleId, onDone, onCancel }: DormFormProps) {
  const { user, profile, saveDorm } = useAccount();
  const [dorm, setDorm] = useState(mode === 'edit' ? (profile?.dorm ?? '') : '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const trimmed = dorm.trim();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!trimmed) return;
    setSaving(true);
    setError(null);
    try {
      await saveDorm(trimmed.slice(0, MAX_DORM_LENGTH));
      onDone();
    } catch (err) {
      setError(describeError(err));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="dialog-body">
      {mode === 'signup' && <p className="dialog-step">Step 2 of 2</p>}
      <h2 id={titleId} className="dialog-title">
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
        <button type="button" className="btn btn-quiet" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
      </div>
    </form>
  );
}
