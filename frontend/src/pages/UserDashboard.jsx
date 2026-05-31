import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { getStores, submitRating, updateRating, updatePassword } from '../api';

function Stars({ value, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="stars">
      {[1, 2, 3, 4, 5].map((s) => (
        <span
          key={s}
          className={`star ${s <= (hover || value) ? 'filled' : ''}`}
          onClick={() => onChange && onChange(s)}
          onMouseEnter={() => onChange && setHover(s)}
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
  const [selected, setSelected] = useState(null); // store for rating modal
  const [ratingVal, setRatingVal] = useState(0);
  const [ratingId, setRatingId] = useState(null); // if updating
  const [pwForm, setPwForm] = useState({ oldPassword: '', newPassword: '' });
  const [modal, setModal] = useState(null); // 'rating' | 'password'
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await getStores({ name: search || undefined });
      setStores(data);
    } catch {}
  }, [search]);

  useEffect(() => { load(); }, [load]);

  const openRatingModal = (store) => {
    setSelected(store);
    setRatingVal(store.userRating ?? 0);
    setRatingId(store.userRatingId ?? null);
    setError(''); setMsg('');
    setModal('rating');
  };

  const submitRate = async () => {
    if (!ratingVal) { setError('Please select a rating.'); return; }
    setError('');
    try {
      if (ratingId != null) {
        await updateRating(ratingId, ratingVal);
      } else {
        await submitRating({ store_id: selected.id, rating: ratingVal });
      }
      setMsg('Rating submitted!');
      setTimeout(() => { setModal(null); load(); }, 1000);
    } catch (err) {
      const m = err.response?.data?.message || 'Failed to submit rating';
      setError(Array.isArray(m) ? m.join(', ') : m);
    }
  };

  const submitPw = async (e) => {
    e.preventDefault(); setError(''); setMsg('');
    try {
      await updatePassword(pwForm);
      setMsg('Password updated!');
      setPwForm({ oldPassword: '', newPassword: '' });
      setTimeout(() => setModal(null), 1200);
    } catch (err) {
      const m = err.response?.data?.message || 'Failed';
      setError(Array.isArray(m) ? m.join(', ') : m);
    }
  };

  return (
    <>
      <nav className="navbar">
        <a className="navbar-brand" href="#">⭐ RateStore</a>
        <div className="navbar-actions">
          <button className="btn btn-secondary btn-sm" onClick={() => { setModal('password'); setError(''); setMsg(''); }}>Change Password</button>
          <span className="navbar-user">👤 {auth?.user?.name}</span>
          <button className="btn btn-secondary btn-sm" onClick={() => { logout(); nav('/login'); }}>Logout</button>
        </div>
      </nav>

      <div className="page">
        <h1 className="page-title">Discover Stores</h1>
        <p className="page-subtitle">Browse and rate stores in your area</p>

        <div className="search-row">
          <input
            id="user-search"
            className="form-input search-input"
            placeholder="Search stores by name…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {stores.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>No stores found.</div>
        ) : (
          <div className="card-grid">
            {stores.map((store) => (
              <div key={store.id} className="store-card">
                <div className="store-name">{store.name}</div>
                <div className="store-email">{store.email}</div>
                {store.address && <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 8 }}>📍 {store.address}</div>}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
                  <div className="store-avg">
                    {store.averageRating != null ? `⭐ ${store.averageRating} (${store.ratingCount})` : 'No ratings yet'}
                  </div>
                  <button
                    id={`rate-store-${store.id}`}
                    className="btn btn-primary btn-sm"
                    onClick={() => openRatingModal(store)}
                  >
                    {store.userRating != null ? `Edit (${store.userRating}★)` : 'Rate'}
                  </button>
                </div>
                {store.userRating != null && (
                  <div style={{ marginTop: 8 }}>
                    <Stars value={store.userRating} />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {modal === 'rating' && selected && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setModal(null)}>
          <div className="modal">
            <div className="modal-header">
              <span className="modal-title">{selected.userRating != null ? 'Update' : 'Rate'}: {selected.name}</span>
              <button className="modal-close" onClick={() => setModal(null)}>✕</button>
            </div>
            {error && <div className="alert alert-error">{error}</div>}
            {msg && <div className="alert alert-success">{msg}</div>}
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <Stars value={ratingVal} onChange={setRatingVal} />
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: 12 }}>
                {ratingVal ? `You selected ${ratingVal} star${ratingVal > 1 ? 's' : ''}` : 'Click a star to rate'}
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
              <button id="submit-rating-btn" className="btn btn-primary" onClick={submitRate}>Submit Rating</button>
            </div>
          </div>
        </div>
      )}

      {modal === 'password' && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setModal(null)}>
          <div className="modal">
            <div className="modal-header">
              <span className="modal-title">Change Password</span>
              <button className="modal-close" onClick={() => setModal(null)}>✕</button>
            </div>
            {error && <div className="alert alert-error">{error}</div>}
            {msg && <div className="alert alert-success">{msg}</div>}
            <form onSubmit={submitPw}>
              <div className="form-group">
                <label className="form-label">Current Password</label>
                <input id="old-password" type="password" className="form-input" value={pwForm.oldPassword} onChange={(e) => setPwForm({ ...pwForm, oldPassword: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">New Password <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>(8–16 chars)</span></label>
                <input id="new-password" type="password" className="form-input" value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} required minLength={8} maxLength={16} />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
                <button id="change-password-submit" type="submit" className="btn btn-primary">Update Password</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
