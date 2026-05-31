import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { getStore, getStoreRatings } from '../api';

export default function StoreDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const { auth } = useAuth();
  const [store, setStore] = useState(null);
  const [ratings, setRatings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([getStore(id), getStoreRatings(id)])
      .then(([s, r]) => { setStore(s.data); setRatings(r.data); })
      .catch(() => setError('Could not load store'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="spinner">Loading…</div>;
  if (error) return <div className="page"><div className="alert alert-error">{error}</div></div>;

  return (
    <>
      <nav className="nav">
        <a className="nav-brand" href="#">RateStore</a>
        <div className="nav-right">
          <span className="nav-user">{auth?.user?.name}</span>
        </div>
      </nav>
      <div className="page">
        <button className="back" onClick={() => nav('/admin')}>← Dashboard</button>

        <h1 className="page-title">{store.name}</h1>
        <p className="page-sub">{store.email}</p>

        <div className="stats-row">
          <div className="stat">
            <div className="stat-num">{store.averageRating ?? '—'}</div>
            <div className="stat-label">Avg rating</div>
          </div>
          <div className="stat">
            <div className="stat-num">{ratings?.count ?? 0}</div>
            <div className="stat-label">Ratings</div>
          </div>
        </div>

        <div className="meta-grid">
          <div className="meta-box">
            <div className="meta-label">Address</div>
            <div>{store.address || '—'}</div>
          </div>
          <div className="meta-box">
            <div className="meta-label">Owner</div>
            <div>{store.owner ? `${store.owner.name} (${store.owner.email})` : '—'}</div>
          </div>
        </div>

        <div className="section">
          <h2>Ratings</h2>
          {!ratings?.ratings?.length ? (
            <p style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>No ratings yet.</p>
          ) : (
            <div className="tbl-wrap">
              <table>
                <thead>
                  <tr><th>User</th><th>Email</th><th>Rating</th><th>Date</th></tr>
                </thead>
                <tbody>
                  {ratings.ratings.map(r => (
                    <tr key={r.id} style={{ cursor: r.user ? 'pointer' : 'default' }} onClick={() => r.user && nav(`/admin/users/${r.user.id}`)}>
                      <td>{r.user?.name ?? '—'}</td>
                      <td>{r.user?.email ?? '—'}</td>
                      <td>{'★'.repeat(r.rating)} ({r.rating})</td>
                      <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
