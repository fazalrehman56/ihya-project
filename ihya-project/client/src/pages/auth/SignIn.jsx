import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { AppScreen, Notice } from '../../components/app/AppShell.jsx';
import useSession from '../../hooks/useSession.js';
import { DEPARTMENTS, getDemoAccounts, signIn, signUp } from '../../services/api.js';
import './auth.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Only follow "next" links that stay on this site. */
function safeNext(next) {
  return next && next.startsWith('/') && !next.startsWith('//') ? next : null;
}

function check(mode, form) {
  const e = {};
  if (mode === 'signup' && form.name.trim().length < 2) e.name = 'Enter your name.';
  if (!EMAIL_RE.test(form.email.trim())) e.email = 'Enter a valid email address.';
  if (mode === 'signup' && form.password.length < 6) e.password = 'Use at least 6 characters.';
  if (mode === 'signin' && !form.password) e.password = 'Enter your password.';
  return e;
}

export default function SignIn() {
  const user = useSession();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const mode = params.get('mode') === 'signup' ? 'signup' : 'signin';
  const next = safeNext(params.get('next'));

  const [form, setForm] = useState({ name: '', email: '', password: '', department: DEPARTMENTS[0] });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  const [accounts, setAccounts] = useState([]);

  useEffect(() => {
    getDemoAccounts().then(setAccounts);
  }, []);

  useEffect(() => {
    document.title = mode === 'signup' ? 'Create your account: IHYA' : 'Sign in: IHYA';
    setErrors({});
    setFailure('');
  }, [mode]);

  // Already signed in (for example after a reload): go straight on.
  if (user && !busy) return <Navigate to={goTo(user)} replace />;

  function goTo(u) {
    // A student who scanned a bin goes back to that bin. Others go to their own home.
    if (next && (u.role === 'student' || !next.startsWith('/drop'))) return next;
    return u.home;
  }

  function switchMode(m) {
    const p = new URLSearchParams(params);
    if (m === 'signup') p.set('mode', 'signup');
    else p.delete('mode');
    setParams(p, { replace: true });
  }

  const set = (key) => (e) => {
    setForm({ ...form, [key]: e.target.value });
    if (errors[key]) setErrors({ ...errors, [key]: undefined });
  };

  async function submit(e) {
    e.preventDefault();
    const found = check(mode, form);
    setErrors(found);
    setFailure('');
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      const u = mode === 'signup' ? await signUp(form) : await signIn(form);
      navigate(goTo(u), { replace: true });
    } catch (err) {
      setFailure(err.message);
      setBusy(false);
    }
  }

  async function signInAsDemo(account) {
    setBusy(true);
    setFailure('');
    setErrors({});
    setForm({ ...form, email: account.email, password: 'demo-only' });
    try {
      const u = await signIn({ email: account.email, password: 'demo-only' });
      navigate(goTo(u), { replace: true });
    } catch (err) {
      setFailure(err.message);
      setBusy(false);
    }
  }

  const field = (key, label, props) => (
    <div className="field">
      <label htmlFor={`f-${key}`}>{label}</label>
      <input
        id={`f-${key}`}
        className="input"
        value={form[key]}
        onChange={set(key)}
        aria-invalid={Boolean(errors[key])}
        aria-describedby={errors[key] ? `f-${key}-msg` : undefined}
        {...props}
      />
      {errors[key] && (
        <p className="field-msg" id={`f-${key}-msg`}>
          {errors[key]}
        </p>
      )}
    </div>
  );

  const signup = mode === 'signup';

  return (
    <AppScreen className="auth">
      <div className="auth-top">
        <Link className="auth-brand" to="/welcome">
          IHYA <span lang="ur">احیا</span>
        </Link>
      </div>
      <h1 className="auth-title">{signup ? 'Create your account' : 'Welcome back'}</h1>
      {next?.startsWith('/drop') && <p className="muted auth-next">Sign in to drop your bottles in this bin.</p>}

      <div className="tabs" role="group" aria-label="Choose">
        <button type="button" aria-pressed={signup} onClick={() => switchMode('signup')}>
          Sign up
        </button>
        <button type="button" aria-pressed={!signup} onClick={() => switchMode('signin')}>
          Sign in
        </button>
      </div>

      <form className="auth-form" onSubmit={submit} noValidate>
        {signup && field('name', 'Name', { type: 'text', autoComplete: 'name' })}
        {field('email', 'University email', { type: 'email', autoComplete: 'email', inputMode: 'email' })}
        <div>
          {field('password', 'Password', { type: 'password', autoComplete: 'off' })}
          <p className="hint">Demo only. Do not use a real password. It is not saved.</p>
        </div>
        {signup && (
          <div className="field">
            <label htmlFor="f-department">Department</label>
            <select id="f-department" className="input" value={form.department} onChange={set('department')}>
              {DEPARTMENTS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </div>
        )}

        {!signup && (
          <div className="demo-box">
            <h2>Demo accounts</h2>
            <p className="muted small">Tap one to sign in. Any password works.</p>
            <ul>
              {accounts.map((a) => (
                <li key={a.email}>
                  <button type="button" className="demo-row" onClick={() => signInAsDemo(a)} disabled={busy}>
                    <span>{a.label}</span>
                    <span className="muted small">{a.email}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="bottom-actions">
          <Notice kind="bad">{failure}</Notice>
          <button type="submit" className={`a-btn${busy ? ' is-busy' : ''}`} disabled={busy}>
            {busy ? (signup ? 'Creating account…' : 'Signing in…') : signup ? 'Create account' : 'Sign in'}
          </button>
          {signup && (
            <button type="button" className="text-link" onClick={() => switchMode('signin')}>
              Just looking? Use a demo account
            </button>
          )}
        </div>
      </form>
    </AppScreen>
  );
}
