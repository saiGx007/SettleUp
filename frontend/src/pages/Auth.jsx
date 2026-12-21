import { lazy, Suspense, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, ShieldCheck, Sparkles, WalletCards } from 'lucide-react';
import { useAuth } from '../auth';
import { ThemeToggle } from '../theme';
import { errorOf } from '../util';

const ThreeScene = lazy(() => import('../ThreeScene'));

export default function Auth({ mode }) {
  const { user, login, register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;

  const isLogin = mode === 'login';
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setErr(''); setBusy(true);
    try {
      if (isLogin) await login(form.email, form.password);
      else await register(form.name, form.email, form.password);
      nav('/');
    } catch (x) {
      setErr(errorOf(x));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="float-toggle"><ThemeToggle /></div>
      <div className="auth-hero">
        <Suspense fallback={null}><ThreeScene className="auth-scene" /></Suspense>
        <Link to="/login" className="brand auth-brand">
          <span className="logo"><WalletCards size={20} /></span>
          <span>settle<span className="brand-light">up</span></span>
        </Link>
        <div className="auth-pitch">
          <p className="eyebrow"><Sparkles size={14} className="eb-icon" /> Money, minus the awkward</p>
          <h1>Great times.<br /><span>Clear tabs.</span></h1>
          <p className="auth-description">Shared spending should bring people closer. Keep every contribution, balance, and payback in one calm little place.</p>
          <ul className="auth-benefits">
            <li><span><Check size={14} /></span> Know exactly where you stand</li>
            <li><span><Check size={14} /></span> Split costs fairly, without the math</li>
            <li><span><Check size={14} /></span> Settle up with fewer payments</li>
          </ul>
        </div>
        <div className="mock">
          <div className="mock-top"><span><span className="mock-dot" /> Goa weekend</span><b>₹9,000</b></div>
          <div className="mock-caption">Shared group pool</div>
          <div className="mock-row"><span className="avatar sm">A</span><span>Aarav put in <b>₹5,000</b></span><em className="good-t">+₹3,200</em></div>
          <div className="mock-row"><span className="avatar sm">C</span><span>Chetan pays Aarav</span><em className="bad-t">₹1,800</em></div>
          <div className="mock-bottom"><span className="mock-check"><Check size={14} /></span><span>Everyone’s share is up to date</span><ArrowRight size={16} /></div>
        </div>
      </div>
      <div className="auth-side">
        <form className="auth-card" onSubmit={submit}>
          <span className="auth-form-icon"><WalletCards size={21} /></span>
          <p className="eyebrow">{isLogin ? 'Your account' : 'Join your people'}</p>
          <h2>{isLogin ? 'Welcome back' : 'Make room for good plans.'}</h2>
          <p className="auth-form-intro">{isLogin ? 'Pick up right where your group left off.' : 'A better way to share the little things.'}</p>
          {!isLogin && <label>Full name<input autoComplete="name" placeholder="Your name" value={form.name} onChange={set('name')} required /></label>}
          <label>Email address<input type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={set('email')} required /></label>
          <label>Password<input type="password" autoComplete={isLogin ? 'current-password' : 'new-password'} placeholder={isLogin ? 'Your password' : 'At least 6 characters'} value={form.password} onChange={set('password')} required minLength={isLogin ? 1 : 6} /></label>
          {err && <p className="error" role="alert">{err}</p>}
          <button className="primary wide" type="submit" disabled={busy}>
            {busy ? 'Please wait…' : isLogin ? 'Log in' : 'Create account'} {!busy && <ArrowRight size={17} />}
          </button>
          <p className="auth-switch">
            {isLogin
              ? <>New to SettleUp? <Link to="/register">Create an account</Link></>
              : <>Already have an account? <Link to="/login">Log in</Link></>}
          </p>
          <div className="secure-note"><ShieldCheck size={16} /><span>Your account is private and secure.</span></div>
        </form>
      </div>
    </div>
  );
}
