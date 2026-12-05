import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useMutation } from '@apollo/client';
import { LOGIN, REGISTER } from '../graphql/mutations';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const { user, login } = useAuth();
  const { toast } = useUI();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [submit, { loading }] = useMutation(isRegister ? REGISTER : LOGIN);

  if (user) return <Navigate to={redirectTo} replace />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const validate = () => {
    if (isRegister && form.name.trim().length < 2) return 'Name must be at least 2 characters';
    if (!EMAIL_RE.test(form.email.trim())) return 'Please enter a valid email address';
    if (isRegister) {
      if (form.password.length < 8) return 'Password must be at least 8 characters';
      if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) return 'Password needs a letter and a number';
      if (form.password !== form.confirm) return 'Passwords do not match';
    } else if (!form.password) return 'Please enter your password';
    return '';
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const v = validate();
    if (v) return setError(v);
    setError('');
    try {
      const input = isRegister
        ? { name: form.name, email: form.email, password: form.password }
        : { email: form.email, password: form.password };
      const { data } = await submit({ variables: { input } });
      const payload = isRegister ? data.register : data.login;
      await login(payload.token);
      toast(isRegister ? 'Account created. Welcome!' : 'Welcome back!', 'success');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.graphQLErrors?.[0]?.message || 'Could not reach the server. Please try again.');
    }
  };

  const perks = ['Save titles to watch later', 'Rate and review what you’ve seen', 'Your list follows you to any device'];

  return (
    <div className="auth-shell">
      <aside className="auth-art">
        <h2>{isRegister ? 'Every watchlist starts with one title.' : 'Your watchlist is right where you left it.'}</h2>
        <ul>
          {perks.map((p) => (
            <li key={p}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 5 5L20 7" /></svg>
              {p}
            </li>
          ))}
        </ul>
      </aside>

      <form className="form auth" onSubmit={onSubmit} noValidate>
        <h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1>
        <p className="muted auth__lead">
          {isRegister ? 'It takes under a minute.' : 'Log in to see your watchlist and reviews.'}
        </p>
        {isRegister && (
          <>
            <label htmlFor="name">Name</label>
            <input id="name" value={form.name} onChange={set('name')} autoComplete="name" />
          </>
        )}
        <label htmlFor="email">Email</label>
        <input id="email" type="email" value={form.email} onChange={set('email')} autoComplete="email" />
        <label htmlFor="password">Password</label>
        <input id="password" type="password" value={form.password} onChange={set('password')}
          autoComplete={isRegister ? 'new-password' : 'current-password'} />
        {isRegister && (
          <>
            <label htmlFor="confirm">Confirm password</label>
            <input id="confirm" type="password" value={form.confirm} onChange={set('confirm')} autoComplete="new-password" />
          </>
        )}
        {error && <p className="form__error" role="alert">{error}</p>}
        <button className="btn btn--lg" disabled={loading}>{loading ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}</button>
        <p className="muted auth__switch">
          {isRegister ? 'Already have an account? ' : 'New to CineList? '}
          <Link to={isRegister ? '/login' : '/register'} state={location.state}>
            {isRegister ? 'Log in' : 'Create an account'}
          </Link>
        </p>
      </form>
    </div>
  );
}
