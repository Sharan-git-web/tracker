import { useState } from 'react';
import { supabase } from '../lib/supabase';

export function AuthGate() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      if (mode === 'signin') {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
      } else {
        const { error: err, data } = await supabase.auth.signUp({ email, password });
        if (err) throw err;
        if (data.user && !data.session) setInfo('Check your email to confirm your account, then sign in.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg text-text px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="font-bold text-2xl font-mono text-amber tracking-wide">DSA</div>
          <div className="font-semibold text-[10px] font-mono text-muted tracking-[2.5px] mt-1.5">180&#8202;&middot;&#8202;DAY TRACKER</div>
        </div>
        <form
          onSubmit={submit}
          className="bg-panel border border-border rounded-xl p-6 flex flex-col gap-3.5"
        >
          <div className="font-semibold text-sm text-text mb-1">{mode === 'signin' ? 'Sign in' : 'Create account'}</div>
          <input
            type="email"
            required
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="bg-bg border border-border rounded-lg px-3 py-2.5 text-sm text-text"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="bg-bg border border-border rounded-lg px-3 py-2.5 text-sm text-text"
          />
          {error && <div className="text-xs" style={{ color: '#c65d3b' }}>{error}</div>}
          {info && <div className="text-xs text-text-soft">{info}</div>}
          <button
            type="submit"
            disabled={busy}
            className="font-semibold text-sm rounded-lg px-3 py-2.5 mt-1 cursor-pointer disabled:opacity-60"
            style={{ background: 'linear-gradient(90deg,#C96A2B,#D97706)', color: '#17110D' }}
          >
            {busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Sign up'}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode((m) => (m === 'signin' ? 'signup' : 'signin'));
              setError(null);
              setInfo(null);
            }}
            className="text-xs text-muted cursor-pointer bg-transparent border-none mt-1"
          >
            {mode === 'signin' ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}
