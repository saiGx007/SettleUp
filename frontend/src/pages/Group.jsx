import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowDownLeft, ArrowLeft, ArrowRight, ArrowUpRight, Coins, Landmark, Plus, Receipt, UserPlus, Users, Wallet } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../auth';
import { errorOf, money } from '../util';

const EPS = 0.005;
const ThreeScene = lazy(() => import('../ThreeScene'));

export default function Group() {
  const { id } = useParams();
  const { user } = useAuth();
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  const [flash, setFlash] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [amt, setAmt] = useState('');
  const [note, setNote] = useState('');
  const [settleTo, setSettleTo] = useState('');
  const [settleAmt, setSettleAmt] = useState('');

  const load = useCallback(
    () => api.get(`/groups/${id}`).then((r) => setD(r.data)).catch((x) => setErr(errorOf(x))),
    [id]
  );
  useEffect(() => {
    load();
    const t = setInterval(load, 6000);
    return () => clearInterval(t);
  }, [load]);

  const run = async (fn, ok) => {
    setErr('');
    try { await fn(); load(); setFlash(ok); setTimeout(() => setFlash(''), 2600); }
    catch (x) { setErr(errorOf(x)); }
  };

  if (!d) return <p className="muted">{err || 'Loading group…'}</p>;

  const members = d.group.members;
  const me = user.id;
  const n = members.length;
  const nm = (uid) => members.find((m) => m.id === uid)?.name ?? 'Unknown';
  const eqShare = n ? d.total / n : 0;
  const mine = d.balances.find((b) => b.user.id === me) || { paid: 0, share: 0, net: 0 };
  const iPay = d.transfers.filter((t) => t.from.id === me);
  const iGet = d.transfers.filter((t) => t.to.id === me);
  const sum = (arr) => arr.reduce((s, t) => s + t.amount, 0);
  const progress = eqShare > 0 ? Math.min(100, (mine.paid / eqShare) * 100) : 0;

  const pay = (toUserId, amount) =>
    run(() => api.post(`/groups/${id}/settlements`, { toUserId, amount: Number(amount) }), 'Payment recorded. Balances updated.');

  const addEntry = (e) => {
    e.preventDefault();
    run(async () => {
      await api.post(`/groups/${id}/contributions`, { amount: Number(amt), note });
      setAmt(''); setNote('');
    }, 'Added. Everyone’s share has been recalculated.');
  };

  const invite = (e) => {
    e.preventDefault();
    run(async () => { await api.post(`/groups/${id}/members`, { email: memberEmail }); setMemberEmail(''); }, 'Member added. Shares updated for everyone.');
  };

  return (
    <>
      <Link to="/" className="back-link"><ArrowLeft size={16} /> All groups</Link>
      <section className="group-overview">
        <Suspense fallback={null}><ThreeScene className="group-scene" /></Suspense>
        <div className="group-overview-copy">
          <p className="eyebrow"><Users size={14} className="eb-icon" /> Your group</p>
          <h1>{d.group.name}</h1>
          <p className="muted">{n} member{n !== 1 ? 's' : ''} · shared equally</p>
        </div>
        <div className="pool-highlight">
          <span>Total in the pool</span>
          <strong>{money(d.total)}</strong>
          <span className="pool-caption"><Coins size={14} /> Shared group spending</span>
        </div>
        <div className="group-overview-aside">
          <div className="overview-detail"><span>Equal share</span><strong>{money(eqShare)}</strong></div>
          <div className="overview-detail"><span>Your balance</span><strong className={mine.net >= 0 ? 'good-t' : 'bad-t'}>{money(mine.net)}</strong></div>
          <div className="overview-progress"><div className="overview-progress-label"><span>Your share covered</span><strong>{Math.round(progress)}%</strong></div><div className="meter"><span style={{ width: `${progress}%` }} /></div></div>
        </div>
      </section>

      {flash && <div className="toast" role="status">{flash}</div>}
      {err && <p className="error" role="alert">{err}</p>}

      <section className="invite-panel">
        <div className="create-heading">
          <span className="create-icon"><UserPlus size={18} /></span>
          <div><h2>Bring someone in</h2><p className="muted">Add a group member by their account email.</p></div>
        </div>
        <form className="create-form invite-form" onSubmit={invite}>
          <input type="email" aria-label="Member email" placeholder="Enter their email address" value={memberEmail} onChange={(e) => setMemberEmail(e.target.value)} required />
          <button className="secondary-button"><UserPlus size={16} />Add member</button>
        </form>
      </section>

      <div className="two-col">
        <section className="content-card">
          <div className="content-card-heading"><span className="metric-icon positive"><Receipt size={19} /></span><div><h2>Add to the pool</h2><p className="muted">Log a bill or money you put in.</p></div></div>
          <p className="muted small">The total is split equally across all {n} members.</p>
          <form onSubmit={addEntry} className="stack">
            <label>Amount<input type="number" step="0.01" min="0.01" placeholder="0.00" value={amt} onChange={(e) => setAmt(e.target.value)} required /></label>
            <label>What was it for? <span className="optional">(optional)</span><input placeholder="Dinner, groceries, tickets…" value={note} onChange={(e) => setNote(e.target.value)} /></label>
            <button className="primary"><Plus size={17} />Add contribution</button>
          </form>
        </section>

        <section className="content-card">
          <div className="content-card-heading"><span className="metric-icon neutral"><Landmark size={19} /></span><div><h2>Your breakdown</h2><p className="muted">Your contributions and share.</p></div></div>
          <div className="kv"><span><ArrowUpRight size={16} className="kv-icon" />Paid in</span><strong>{money(mine.paid)}</strong></div>
          <div className="kv"><span><Users size={16} className="kv-icon" />Equal share</span><strong>{money(mine.share)}</strong></div>
          <div className="kv"><span><Wallet size={16} className="kv-icon" />After payments</span>
            <strong className={mine.net >= 0 ? 'good-t' : 'bad-t'}>{money(mine.net)}</strong></div>
          <div className="meter"><span style={{ width: `${progress}%` }} /></div>
          <div className="kv"><span><ArrowUpRight size={16} className="kv-icon bad-t" />You will pay</span><strong className="bad-t">{money(sum(iPay))}</strong></div>
          <div className="kv"><span><ArrowDownLeft size={16} className="kv-icon good-t" />You will receive</span><strong className="good-t">{money(sum(iGet))}</strong></div>
        </section>
      </div>

      <section className="content-card">
        <div className="section-heading compact">
          <div><p className="eyebrow"><ArrowRight size={14} className="eb-icon" /> Settle up</p><h2>Who pays whom</h2></div>
          <span className="count-chip">{d.transfers.length} payment{d.transfers.length !== 1 ? 's' : ''} to clear the group</span>
        </div>
        {d.transfers.length === 0
          ? <div className="settled-state"><span className="settled-icon"><Users size={18} /></span><p>All clear — everyone is settled up.</p></div>
          : <ul className="transfers">
              {d.transfers.map((t, i) => (
                <li className="transfer-row" key={i}>
                  <span className="transfer-people"><span className="avatar sm">{nm(t.from.id)[0].toUpperCase()}</span><b>{nm(t.from.id)}</b><ArrowRight size={15} className="arrow" /><span className="avatar sm">{nm(t.to.id)[0].toUpperCase()}</span><b>{nm(t.to.id)}</b></span>
                  <strong className="amt">{money(t.amount)}</strong>
                  {t.from.id === me
                    ? <button className="primary sm" onClick={() => pay(t.to.id, t.amount)}>Mark paid</button>
                    : <span />}
                </li>
              ))}
            </ul>}

        <div className="custom-payment">
          <div><h3>Record a custom payment</h3><p className="muted">Enter a payment made outside the suggested plan.</p></div>
          <form className="custom-payment-form" onSubmit={(e) => { e.preventDefault(); pay(Number(settleTo), settleAmt); setSettleAmt(''); }}>
          <select value={settleTo} onChange={(e) => setSettleTo(e.target.value)} required>
            <option value="">Pay to…</option>
            {members.filter((m) => m.id !== me).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
          <input type="number" step="0.01" min="0.01" aria-label="Payment amount" placeholder="Amount" value={settleAmt} onChange={(e) => setSettleAmt(e.target.value)} required />
          <button className="secondary-button">Record payment</button>
          </form>
        </div>
      </section>

      <section className="content-card">
        <div className="section-heading compact"><div><p className="eyebrow"><Users size={14} className="eb-icon" /> Group status</p><h2>Member balances</h2></div></div>
        <div className="table-wrap">
          <table className="ledger">
            <thead><tr><th>Member</th><th>Paid in</th><th>Equal share</th><th>After payments</th><th>Status</th></tr></thead>
            <tbody>
              {d.balances.map((b) => {
                const status = b.net > EPS ? 'is owed' : b.net < -EPS ? 'must pay' : 'settled';
                return (
                  <tr key={b.user.id}>
                    <td><span className="avatar sm">{b.user.name[0].toUpperCase()}</span>{b.user.name}{b.user.id === me && <em className="you">you</em>}</td>
                    <td>{money(b.paid)}</td>
                    <td>{money(b.share)}</td>
                    <td className={b.net > EPS ? 'good-t' : b.net < -EPS ? 'bad-t' : 'muted'}><strong>{money(b.net)}</strong></td>
                    <td><span className={`pill ${b.net > EPS ? 'good' : b.net < -EPS ? 'bad' : ''}`}>{status}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <div className="two-col">
        <section className="content-card">
          <div className="content-card-heading"><span className="metric-icon positive"><Receipt size={19} /></span><div><h2>Bills and entries</h2><p className="muted">Recent activity in the pool.</p></div></div>
          {d.expenses.length === 0 && <p className="empty-copy">No entries yet. Add a bill or the money you put in.</p>}
          {d.expenses.map((x) => (
            <div className="row-item" key={x.id}>
              <div>
                <strong>{x.description}</strong>
                <p className="muted">{x.paidBy.name} paid · {new Date(x.createdAt).toLocaleDateString()}</p>
              </div>
              <strong>{money(x.amount)}</strong>
            </div>
          ))}
        </section>
        <section className="content-card">
          <div className="content-card-heading"><span className="metric-icon neutral"><Wallet size={19} /></span><div><h2>Payments made</h2><p className="muted">Completed group settlements.</p></div></div>
          {d.settlements.length === 0 && <p className="empty-copy">No payments recorded yet.</p>}
          {d.settlements.map((s) => (
            <div className="row-item" key={s.id}>
              <div>
                <strong>{s.from.name} paid {s.to.name}</strong>
                <p className="muted">{new Date(s.settledAt).toLocaleString()}</p>
              </div>
              <strong className="good-t">{money(s.amount)}</strong>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
