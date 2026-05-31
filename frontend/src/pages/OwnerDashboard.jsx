import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { getStores, getStoreRatings, updatePassword } from '../api';

export default function OwnerDashboard() {
  const { auth, logout } = useAuth();
  const nav = useNavigate();
  const [stores, setStores] = useState([]);
  const [selected, setSelected] = useState(null);
  const [ratingData, setRatingData] = useState(null);
  const [pwForm, setPwForm] = useState({ oldPassword: '', newPassword: '' });
  const [modal, setModal] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadStores = useCallback(async () => {
    try {
      const { data } = await getStores();
      // filter only stores owned by this user
      const mine = data.filter((s) => s.owner_id === auth?.user?.id);
      setStores(mine);
      if (mine.length > 0 && !selected) selectStore(mine[0]);
    } catch {}
    setLoading(false);
  }, [auth]);

  const selectStore = async (store) => {
    setSelected(store);
    try {
      const { data } = await getStoreRatings(store.id);
      setRatingData(data);
    } catch { setRatingData(null); }
  };

  useEffect(() => { loadStores(); }, [loadStores]);

  const submitPw = async (e) => {
    e.preventDefault(); setError(''); setMsg('');
    try {
      await updatePassword(pwForm);
      setMsg('Password updated!');
      setPwForm({ oldPassword: '', newPassword: '' });
      setTimeout(() => setModal(false), 1200);
    } catch (err) {
      const m = err.response?.data?.message || 'Failed';
      setError(Array.isArray(m) ? m.join(', ') : m);
    }
  };

  if (loading) return <div className="spinner" style={{ marginTop: 80 }}></div>;

  return (
    <>
      <nav className="navbar">
        <a className="navbar-brand" href="#">⭐ RateStore</a>
        <div className="navbar-actions">
          <button className="btn btn-secondary btn-sm" onClick={() => { setModal(true); setError(''); setMsg(''); }}>Change Password</button>
          <span className="navbar-user">🏪 {auth?.user?.name}</span>
          <button className="btn btn-secondary btn-sm" onClick={() => { logout(); nav('/login'); }}>Logout</button>
        </div>
      </nav>

      <div className="page">
        <h1 className="page-title">Owner Dashboard</h1>
        <p className="page-subtitle">Monitor your store ratings and customer feedback</p>

        {stores.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '60px' }}>
            <p style={{ color: 'var(--text-muted)' }}>You don't own any stores yet. Contact an admin to assign you as a store owner.</p>
          </div>
        ) : (
          <>
            {stores.length > 1 && (
              <div className="tabs" style={{ marginBottom: 24 }}>
                {stores.map((s) => (
                  <button key={s.id} className={`tab ${selected?.id === s.id ? 'active' : ''}`} onClick={() => selectStore(s)}>
                    {s.name}
                  </button>
                ))}
              </div>
            )}

            {selected && (
              <>
                <div className="stats-grid" style={{ marginBottom: 24 }}>
                  <div className="stat-card">
                    <div className="stat-value">{ratingData?.averageRating ?? '—'}</div>
                    <div className="stat-label">Average Rating</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-value">{ratingData?.count ?? 0}</div>
                    <div className="stat-label">Total Reviews</div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
                  <div className="card">
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Store Email</div>
                    <div>{selected.email}</div>
                  </div>
                  <div className="card">
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Address</div>
                    <div>{selected.address || '—'}</div>
                  </div>
                </div>

                <div className="card">
                  <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 16 }}>Customer Reviews</h2>
                  {!ratingData?.ratings || ratingData.ratings.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No reviews yet.</p>
                  ) : (
                    <div className="table-wrap">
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
                          {ratingData.ratings.map((r) => (
                            <tr key={r.id}>
                              <td>{r.user?.name ?? '—'}</td>
                              <td>{r.user?.email ?? '—'}</td>
                              <td>
                                <span style={{ color: 'var(--warning)' }}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                                <span style={{ marginLeft: 6, color: 'var(--text-muted)', fontSize: '0.8rem' }}>({r.rating}/5)</span>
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
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <span className="modal-title">Change Password</span>
              <button className="modal-close" onClick={() => setModal(false)}>✕</button>
            </div>
            {error && <div className="alert alert-error">{error}</div>}
            {msg && <div className="alert alert-success">{msg}</div>}
            <form onSubmit={submitPw}>
              <div className="form-group">
                <label className="form-label">Current Password</label>
                <input id="owner-old-pw" type="password" className="form-input" value={pwForm.oldPassword} onChange={(e) => setPwForm({ ...pwForm, oldPassword: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">New Password <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>(8–16 chars)</span></label>
                <input id="owner-new-pw" type="password" className="form-input" value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} required minLength={8} maxLength={16} />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button id="owner-pw-submit" type="submit" className="btn btn-primary">Update Password</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
