import { lazy, Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownLeft, ArrowUpRight, Wallet, Users, Plus, ChevronRight, LayoutDashboard, Sparkles } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../auth';
import { errorOf, money } from '../util';

const ThreeScene = lazy(() => import('../ThreeScene'));

export default function Dashboard() {
  const { user } = useAuth();
  const [d, setD] = useState(null);
  const [name, setName] = useState('');
  const [err, setErr] = useState('');

  const load = () => api.get('/dashboard').then((r) => setD(r.data)).catch(() => {});
  useEffect(() => {
    load();
    const t = setInterval(load, 8000);
    return () => clearInterval(t);
  }, []);

  const create = async (e) => {
    e.preventDefault(); setErr('');
    try { await api.post('/groups', { name }); setName(''); load(); }
    catch (x) { setErr(errorOf(x)); }
  };

  if (!d) return <div className="loading-state"><span className="loading-mark"><Wallet size={20} /></span><p>Getting your balances ready…</p></div>;
  const net = d.youAreOwed - d.youOwe;

  return (
    <>
      <section className="welcome-panel">
        <div className="welcome-copy">
          <p className="eyebrow"><LayoutDashboard size={14} className="eb-icon" /> Your overview</p>
          <h1>Good to see you, {user?.name?.split(' ')[0]}.</h1>
          <p className="muted">Here’s how things are looking across your groups.</p>
        </div>
        <div className="live-chip"><span className="status-dot" /> Live balances</div>
        <Suspense fallback={null}><ThreeScene className="welcome-scene" /></Suspense>
      </section>

      <section className="stats">
        <div className="stat-card">
          <div className="metric-label"><span className="metric-icon positive"><ArrowDownLeft size={19} /></span><span>You are owed</span></div>
          <strong className="good-t">{money(d.youAreOwed)}</strong>
          <p className="stat-sub">Coming back to you</p>
        </div>
        <div className="stat-card">
          <div className="metric-label"><span className="metric-icon negative"><ArrowUpRight size={19} /></span><span>You owe</span></div>
          <strong className="bad-t">{money(d.youOwe)}</strong>
          <p className="stat-sub">Your share to settle</p>
        </div>
        <div className="stat-card net-card">
          <div className="metric-label"><span className="metric-icon neutral"><Wallet size={19} /></span><span>Net across groups</span></div>
          <strong className={net >= 0 ? 'good-t' : 'bad-t'}>{money(net)}</strong>
          <p className="stat-sub">{net >= 0 ? 'You’re ahead overall' : 'A little left to settle'}</p>
        </div>
      </section>

      <section className="create-panel">
        <div className="create-heading">
          <span className="create-icon"><Plus size={19} /></span>
          <div><h2>Start a new group</h2><p className="muted">Trips, roommates, dinner plans — bring everyone together.</p></div>
        </div>
        <form className="create-form" onSubmit={create}>
          <input aria-label="Group name" placeholder="Give your group a name" value={name} onChange={(e) => setName(e.target.value)} required />
          <button className="primary"><Plus size={17} />Create group</button>
        </form>
        {err && <p className="error" role="alert">{err}</p>}
      </section>

      <section className="groups-section">
        <div className="section-heading">
          <div><p className="eyebrow"><Sparkles size={14} className="eb-icon" /> Your circles</p><h2>Your groups</h2></div>
          <span className="count-chip">{d.groups.length} {d.groups.length === 1 ? 'group' : 'groups'}</span>
        </div>
        {d.groups.length > 0 ? (
          <div className="grid">
            {d.groups.map((g) => (
              <Link key={g.id} to={`/groups/${g.id}`} className="group-card">
                <div className="group-card-top">
                  <span className="group-icon"><Users size={19} /></span>
                  <ChevronRight size={18} className="group-chevron" />
                </div>
                <h3>{g.name}</h3>
                <p className="group-members">{g.memberCount} member{g.memberCount !== 1 ? 's' : ''}</p>
                <div className="group-card-bottom">
                  <span className={`pill ${g.myNet >= 0 ? 'good' : 'bad'}`}>
                    {g.myNet >= 0 ? 'You are owed' : 'You owe'}
                  </span>
                  <strong className={g.myNet >= 0 ? 'good-t' : 'bad-t'}>{money(Math.abs(g.myNet))}</strong>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-icon"><Users size={22} /></span>
            <h3>Your first group starts here</h3>
            <p className="muted">Create a group above and start keeping shared expenses simple.</p>
          </div>
        )}
      </section>
    </>
  );
}
