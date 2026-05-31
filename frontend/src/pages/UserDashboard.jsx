import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { getStores, submitRating, updateRating, updatePassword } from '../api';

function Stars({ value, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="stars">
      {[1, 2, 3, 4, 5].map(n => (
        <span
          key={n}
          className={`star ${n <= (hover || value) ? 'on' : ''}`}
          onClick={() => onChange && onChange(n)}
          onMouseEnter={() => onChange && setHover(n)}
          onMouseLeave={() => onChange && setHover(0)}
        >★</span>
      ))}
    </div>
  );
}

export default function UserDashboard() {
  const { auth, logout } = useAuth();
  const nav = useNavigate();
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState('');
  const [picked, setPicked] = useState(null);
  const [ratingVal, setRatingVal] = useState(0);
  const [ratingId, setRatingId] = useState(null);
  const [pw, setPw] = useState({ oldPassword: '', newPassword: '' });
  const [modal, setModal] = useState(null);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await getStores({ name: search || undefined });
      setStores(data);
    } catch {}
  }, [search]);

  useEffect(() => { load(); }, [load]);

  const openRate = (store) => {
    setPicked(store);
    setRatingVal(store.userRating ?? 0);
    setRatingId(store.userRatingId ?? null);
    setError(''); setMsg('');
    setModal('rating');
  };

  const submitRate = async () => {
    if (!ratingVal) { setError('Select a rating first.'); return; }
    setError('');
    try {
      if (ratingId != null) await updateRating(ratingId, ratingVal);
      else await submitRating({ store_id: picked.id, rating: ratingVal });
      setMsg('Rating saved.');
      setTimeout(() => { setModal(null); load(); }, 900);
    } catch (err) {
      const m = err.response?.data?.message || 'Failed';
      setError(Array.isArray(m) ? m.join(', ') : m);
    }
  };

  const savePw = async (e) => {
    e.preventDefault(); setError(''); setMsg('');
    try {
      await updatePassword(pw);
      setMsg('Password updated.');
      setPw({ oldPassword: '', newPassword: '' });
      setTimeout(() => setModal(null), 1200);
    } catch (err) {
      const m = err.response?.data?.message || 'Failed';
      setError(Array.isArray(m) ? m.join(', ') : m);
    }
  };

  return (
    <>
      <nav className="nav">
        <a className="nav-brand" href="#">RateStore</a>
        <div className="nav-right">
          <button className="btn btn-ghost btn-sm" onClick={() => { setModal('pw'); setError(''); setMsg(''); }}>Change password</button>
          <span className="nav-user">{auth?.user?.name}</span>
          <button className="btn btn-ghost btn-sm" onClick={() => { logout(); nav('/login'); }}>Sign out</button>
        </div>
      </nav>

      <div className="page">
        <h1 className="page-title">Stores</h1>
        <p className="page-sub">Browse and rate stores</p>

        <div className="toolbar">
          <input
            id="user-search"
            placeholder="Search by name…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {stores.length === 0
          ? <div className="empty">No stores found.</div>
          : <div className="card-grid">
              {stores.map(store => (
                <div key={store.id} className="store-card">
                  <div className="store-name">{store.name}</div>
                  <div className="store-email">{store.email}</div>
                  {store.address && (
                    <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{store.address}</div>
                  )}
                  <div className="store-foot">
                    <div className="store-rating">
                      {store.averageRating != null
                        ? `★ ${store.averageRating} (${store.ratingCount})`
                        : 'Not rated yet'
                      }
                    </div>
                    <button
                      id={`rate-store-${store.id}`}
                      className="btn btn-primary btn-sm"
                      onClick={() => openRate(store)}
                    >
                      {store.userRating != null ? `Edit (${store.userRating}★)` : 'Rate'}
                    </button>
                  </div>
                  {store.userRating != null && (
                    <div style={{ marginTop: 10 }}>
                      <Stars value={store.userRating} />
                    </div>
                  )}
                </div>
              ))}
            </div>
        }
      </div>

      {modal === 'rating' && picked && (
        <div className="overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
          <div className="modal">
            <div className="modal-head">
              <h2>{picked.userRating != null ? 'Update rating' : 'Rate'} — {picked.name}</h2>
              <button className="modal-close" onClick={() => setModal(null)}>✕</button>
            </div>
            {error && <div className="alert alert-error">{error}</div>}
            {msg && <div className="alert alert-ok">{msg}</div>}
            <div style={{ textAlign: 'center', padding: '16px 0' }}>
              <Stars value={ratingVal} onChange={setRatingVal} />
              <p style={{ color: 'var(--muted)', fontSize: '0.875rem', marginTop: 10 }}>
                {ratingVal ? `${ratingVal} star${ratingVal > 1 ? 's' : ''}` : 'Click to rate'}
              </p>
            </div>
            <div className="modal-foot">
              <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
              <button id="submit-rating-btn" className="btn btn-primary" onClick={submitRate}>Save rating</button>
            </div>
          </div>
        </div>
      )}

      {modal === 'pw' && (
        <div className="overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
          <div className="modal">
            <div className="modal-head">
              <h2>Change password</h2>
              <button className="modal-close" onClick={() => setModal(null)}>✕</button>
            </div>
            {error && <div className="alert alert-error">{error}</div>}
            {msg && <div className="alert alert-ok">{msg}</div>}
            <form onSubmit={savePw}>
              <div className="field">
                <label htmlFor="old-password">Current password</label>
                <input id="old-password" type="password" value={pw.oldPassword} onChange={e => setPw({ ...pw, oldPassword: e.target.value })} required />
              </div>
              <div className="field">
                <label htmlFor="new-password">New password <span style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(8–16 chars)</span></label>
                <input id="new-password" type="password" value={pw.newPassword} onChange={e => setPw({ ...pw, newPassword: e.target.value })} required minLength={8} maxLength={16} />
              </div>
              <div className="modal-foot">
                <button type="button" className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
                <button id="change-password-submit" type="submit" className="btn btn-primary">Update</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
