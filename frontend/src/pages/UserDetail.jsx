import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { getUser } from '../api';

export default function UserDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const { auth } = useAuth();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getUser(id)
      .then(({ data }) => setUser(data))
      .catch(() => setError('Failed to load user'))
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
        <h1 className="page-title">{user.name}</h1>
        <p className="page-subtitle">{user.email} · <span className={`badge badge-${user.role === 'admin' ? 'admin' : user.role === 'store_owner' ? 'owner' : 'user'}`}>{user.role}</span></p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 32 }}>
          <div className="card">
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Address</div>
            <div>{user.address || '—'}</div>
          </div>
          <div className="card">
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Member Since</div>
            <div>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}</div>
          </div>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 16 }}>Submitted Ratings</h2>
          {!user.ratings || user.ratings.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No ratings yet.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Store</th>
                    <th>Rating</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {user.ratings.map((r) => (
                    <tr key={r.id} style={{ cursor: 'pointer' }} onClick={() => nav(`/admin/stores/${r.store_id}`)}>
                      <td>{r.store?.name ?? `Store #${r.store_id}`}</td>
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
