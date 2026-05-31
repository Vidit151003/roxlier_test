import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { getStores, getStoreRatings, updatePassword } from '../api';

export default function OwnerDashboard() {
  const { auth, logout } = useAuth();
  const nav = useNavigate();
  const [stores, setStores] = useState([]);
  const [picked, setPicked] = useState(null);
  const [ratings, setRatings] = useState(null);
  const [pw, setPw] = useState({ oldPassword: '', newPassword: '' });
  const [modal, setModal] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadStores = useCallback(async () => {
    try {
      const { data } = await getStores();
      const mine = data.filter(s => s.owner_id === auth?.user?.id);
      setStores(mine);
      if (mine.length > 0) selectStore(mine[0]);
    } catch {}
    setLoading(false);
  }, [auth]);

  const selectStore = async (store) => {
    setPicked(store);
    try {
      const { data } = await getStoreRatings(store.id);
      setRatings(data);
    } catch { setRatings(null); }
  };

  useEffect(() => { loadStores(); }, [loadStores]);

  const savePw = async (e) => {
    e.preventDefault(); setError(''); setMsg('');
    try {
      await updatePassword(pw);
      setMsg('Password updated.');
      setPw({ oldPassword: '', newPassword: '' });
      setTimeout(() => setModal(false), 1200);
    } catch (err) {
      const m = err.response?.data?.message || 'Failed';
      setError(Array.isArray(m) ? m.join(', ') : m);
    }
  };

  if (loading) return <div className="spinner">Loading…</div>;

  return (
    <>
      <nav className="nav">
        <a className="nav-brand" href="#">RateStore</a>
        <div className="nav-right">
          <button className="btn btn-ghost btn-sm" onClick={() => { setModal(true); setError(''); setMsg(''); }}>Change password</button>
          <span className="nav-user">{auth?.user?.name}</span>
          <button className="btn btn-ghost btn-sm" onClick={() => { logout(); nav('/login'); }}>Sign out</button>
        </div>
      </nav>

      <div className="page">
        <h1 className="page-title">My store</h1>
        <p className="page-sub">Ratings and customer feedback</p>

        {stores.length === 0 ? (
          <div className="section empty">
            No stores assigned to your account. Contact an admin.
          </div>
        ) : (
          <>
            {stores.length > 1 && (
              <div className="tabs">
                {stores.map(s => (
                  <button
                    key={s.id}
                    className={`tab ${picked?.id === s.id ? 'on' : ''}`}
                    onClick={() => selectStore(s)}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            )}

            {picked && (
              <>
                <div className="stats-row">
                  <div className="stat">
                    <div className="stat-num">{ratings?.averageRating ?? '—'}</div>
                    <div className="stat-label">Average rating</div>
                  </div>
                  <div className="stat">
                    <div className="stat-num">{ratings?.count ?? 0}</div>
                    <div className="stat-label">Reviews</div>
                  </div>
                </div>

                <div className="meta-grid">
                  <div className="meta-box">
                    <div className="meta-label">Email</div>
                    <div>{picked.email}</div>
                  </div>
                  <div className="meta-box">
                    <div className="meta-label">Address</div>
                    <div>{picked.address || '—'}</div>
                  </div>
                </div>

                <div className="section">
                  <h2>Customer reviews</h2>
                  {!ratings?.ratings?.length ? (
                    <p className="empty" style={{ padding: '16px 0' }}>No reviews yet.</p>
                  ) : (
                    <div className="tbl-wrap">
                      <table>
                        <thead>
                          <tr>
                            <th>Customer</th>
                            <th>Email</th>
                            <th>Rating</th>
                            <th>Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {ratings.ratings.map(r => (
                            <tr key={r.id}>
                              <td>{r.user?.name ?? '—'}</td>
                              <td>{r.user?.email ?? '—'}</td>
                              <td>
                                <span style={{ color: 'var(--amber)' }}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                                <span style={{ marginLeft: 6, color: 'var(--muted)', fontSize: '0.8rem' }}>{r.rating}/5</span>
                              </td>
                              <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            )}
          </>
        )}
      </div>

      {modal && (
        <div className="overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-head">
              <h2>Change password</h2>
              <button className="modal-close" onClick={() => setModal(false)}>✕</button>
            </div>
            {error && <div className="alert alert-error">{error}</div>}
            {msg && <div className="alert alert-ok">{msg}</div>}
            <form onSubmit={savePw}>
              <div className="field">
                <label htmlFor="owner-old-pw">Current password</label>
                <input id="owner-old-pw" type="password" value={pw.oldPassword} onChange={e => setPw({ ...pw, oldPassword: e.target.value })} required />
              </div>
              <div className="field">
                <label htmlFor="owner-new-pw">New password <span style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(8–16 chars)</span></label>
                <input id="owner-new-pw" type="password" value={pw.newPassword} onChange={e => setPw({ ...pw, newPassword: e.target.value })} required minLength={8} maxLength={16} />
              </div>
              <div className="modal-foot">
                <button type="button" className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
                <button id="owner-pw-submit" type="submit" className="btn btn-primary">Update</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
