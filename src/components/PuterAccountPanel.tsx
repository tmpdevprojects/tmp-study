import { useEffect, useState } from 'react';
import { CheckCircle2, CircleHelp, LogIn, LogOut, RotateCcw } from 'lucide-react';
import { getPuterAccount, loadPuter, signInPuterAccount, signOutPuterAccount, type PuterAccount } from '../lib/puter';

type AccountStatus = 'loading' | 'signed-in' | 'signed-out' | 'unavailable';

function messageFor(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}

export default function PuterAccountPanel() {
  const [status, setStatus] = useState<AccountStatus>('loading');
  const [account, setAccount] = useState<PuterAccount | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function refreshAccount() {
    try {
      await loadPuter();
      const currentAccount = await getPuterAccount();
      setAccount(currentAccount);
      setStatus(currentAccount ? 'signed-in' : 'signed-out');
      setMessage('');
    } catch (error) {
      setAccount(null);
      setStatus('unavailable');
      setMessage(messageFor(error));
    }
  }

  useEffect(() => {
    let active = true;
    loadPuter().then(async () => {
      const currentAccount = await getPuterAccount();
      if (!active) return;
      setAccount(currentAccount);
      setStatus(currentAccount ? 'signed-in' : 'signed-out');
    }).catch((error: unknown) => {
      if (!active) return;
      setStatus('unavailable');
      setMessage(messageFor(error));
    });
    return () => { active = false; };
  }, []);

  async function handleSignIn(switchAccount: boolean) {
    if (busy) return;
    setBusy(true);
    setMessage('');
    try {
      // This is invoked before the first await so Puter's popup is tied to the user's tap.
      const signIn = signInPuterAccount(switchAccount);
      await signIn;
      await refreshAccount();
      setMessage(switchAccount ? 'Puter account updated.' : 'Signed in to Puter.');
    } catch (error) {
      setMessage(messageFor(error));
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    if (busy) return;
    setBusy(true);
    setMessage('');
    try {
      await signOutPuterAccount();
      setAccount(null);
      setStatus('signed-out');
      setMessage('Signed out of Puter AI. Your TMP Study progress is unchanged.');
    } catch (error) {
      setMessage(messageFor(error));
    } finally {
      setBusy(false);
    }
  }

  const accountLabel = account?.username || account?.email || account?.name || 'Puter account connected';
  const statusLabel = status === 'loading' ? 'Loading' : status === 'signed-in' ? 'Connected' : status === 'signed-out' ? 'Not signed in' : 'Unavailable';

  return <section className="panel puter-account-panel">
    <div className="panel-top">
      <span className="eyebrow">AI ACCOUNT · PUTER</span>
      <span className={`connection-pill ${status === 'signed-in' ? 'connected' : ''}`}><i />{statusLabel}</span>
    </div>
    <h3>Choose the account for AI study</h3>
    <p>This Puter login is separate from your TMP Study/Supabase account. Switching or signing out of Puter does not change your saved course progress.</p>
    {status === 'signed-in' && <div className="puter-account-identity"><CheckCircle2 size={16} /><span>{accountLabel}</span></div>}
    {message && <p className="puter-account-message" role="status">{message}</p>}
    <div className="puter-account-actions">
      {status === 'signed-in' ? <>
        <button className="button button-lilac" onClick={() => handleSignIn(true)} disabled={busy}><RotateCcw size={15} /> Switch Puter account</button>
        <button className="text-button" onClick={handleSignOut} disabled={busy}><LogOut size={15} /> Sign out of Puter</button>
      </> : <button className="button button-lilac" onClick={() => handleSignIn(false)} disabled={busy || status !== 'signed-out'}><LogIn size={15} /> {busy ? 'Connecting…' : 'Sign in to Puter'}</button>}
      {status === 'unavailable' && <button className="text-button" onClick={refreshAccount} disabled={busy}><RotateCcw size={14} /> Retry connection</button>}
    </div>
    <div className="puter-account-note"><CircleHelp size={15} /><p>AI requests and any notes you provide are sent to Puter for processing. Don’t include personal or sensitive information. Account limits are controlled by Puter.</p></div>
  </section>;
}
