import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

async function authRequest(action, { signal, data } = {}) {
  const response = await fetch(`/api/auth/${action}`, {
    method: data === undefined ? 'GET' : 'POST',
    credentials: 'same-origin',
    headers: data === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: data === undefined ? undefined : JSON.stringify(data),
    signal,
  });

  if (response.status === 204 || (action === 'me' && response.status === 401)) return null;
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.user) throw new Error(result?.error || 'Account service is temporarily unavailable.');
  return result.user;
}

export default function Login() {
  const [user, setUser] = useState(null);
  const [mode, setMode] = useState('login');
  const [checking, setChecking] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const registering = mode === 'register';

  useEffect(() => {
    const controller = new AbortController();
    authRequest('me', { signal: controller.signal }).then(setUser).catch((problem) => {
      if (!controller.signal.aborted) setError(problem.message);
    }).finally(() => {
      if (!controller.signal.aborted) setChecking(false);
    });
    return () => controller.abort();
  }, []);

  function switchMode() {
    setMode(registering ? 'login' : 'register');
    setError('');
  }

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setError('');
    setPending(true);
    try {
      setUser(await authRequest(mode, { data }));
    } catch (problem) {
      setError(problem.message);
    } finally {
      setPending(false);
    }
  }

  async function signOut() {
    if (pending) return;
    setError('');
    setPending(true);
    try {
      await authRequest('logout', { data: {} });
      setUser(null);
      setMode('login');
    } catch (problem) {
      setError(problem.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="page narrow">
      <h1>{user || checking ? 'Your account' : registering ? 'Create your account' : 'Sign in'}</h1>
      {checking ? <p role="status">Checking your session…</p> : (
        <div className="panel account-panel">
          {error && <p role="alert">{error}</p>}
          {user ? <>
            <h2>Hello, {user.name}</h2>
            <p>{user.email}</p>
            <div className="account-actions">
              <Link className="button" to="/orders">View orders</Link>
              <button className="text-link" type="button" onClick={signOut} disabled={pending}>{pending ? 'Signing out…' : 'Sign out'}</button>
            </div>
          </> : <>
            <form className="checkout-form" key={mode} onSubmit={submit}>
              {registering && <label className="field"><span>Full name</span><input name="name" autoComplete="name" required maxLength={80} /></label>}
              <label className="field"><span>Email</span><input type="email" name="email" autoComplete="username" required maxLength={254} /></label>
              <label className="field"><span>Password</span><input type="password" name="password" autoComplete={registering ? 'new-password' : 'current-password'} minLength={registering ? 12 : undefined} required /></label>
              {registering && <p>Use at least 12 characters.</p>}
              <button className="button" type="submit" disabled={pending}>{pending ? 'Please wait…' : registering ? 'Create account' : 'Sign in'}</button>
            </form>
            <div className="account-actions">
              <span>{registering ? 'Already have an account?' : 'New to Little Sprout?'}</span>
              <button className="text-link" type="button" onClick={switchMode} disabled={pending}>{registering ? 'Sign in' : 'Create an account'}</button>
            </div>
          </>}
        </div>
      )}
    </section>
  );
}
