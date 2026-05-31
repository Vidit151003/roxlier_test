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
      .catch(() => setError('Failed to load store'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="spinner" style={{ marginTop: 80 }}></div>;
  if (error) return <div className="page"><div className="alert alert-error">{error}</div></div>;

  return (
    <>
      <nav className="navbar">
        <a className="navbar-brand" href="#">⭐ RateStore</a>
        <div className="navbar-actions">
          <span className="navbar-user">👑 {auth?.user?.name}</span>
        </div>
      </nav>
      <div className="page">
        <button className="back-link" onClick={() => nav('/admin')}>← Back to Dashboard</button>
        <h1 className="page-title">{store.name}</h1>
        <p className="page-subtitle">{store.email}</p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 20, marginBottom: 32 }}>
          <div className="stat-card"><div className="stat-value">{store.averageRating ?? '—'}</div><div className="stat-label">Avg Rating</div></div>
          <div className="stat-card"><div className="stat-value">{ratings?.count ?? 0}</div><div className="stat-label">Total Ratings</div></div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 32 }}>
          <div className="card">
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Address</div>
            <div>{store.address || '—'}</div>
          </div>
          <div className="card">
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Owner</div>
            <div>{store.owner ? `${store.owner.name} (${store.owner.email})` : '—'}</div>
          </div>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 16 }}>Customer Ratings</h2>
          {!ratings?.ratings || ratings.ratings.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No ratings yet.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>User</th><th>Email</th><th>Rating</th><th>Date</th></tr>
                </thead>
                <tbody>
                  {ratings.ratings.map((r) => (
                    <tr key={r.id} style={{ cursor: 'pointer' }} onClick={() => r.user && nav(`/admin/users/${r.user.id}`)}>
                      <td>{r.user?.name ?? '—'}</td>
                      <td>{r.user?.email ?? '—'}</td>
                      <td>{'⭐'.repeat(r.rating)} ({r.rating})</td>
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
