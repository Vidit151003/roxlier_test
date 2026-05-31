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
      .catch(() => setError('Could not load user'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="spinner">Loading…</div>;
  if (error) return <div className="page"><div className="alert alert-error">{error}</div></div>;

  const roleClass = user.role === 'admin' ? 'admin' : user.role === 'store_owner' ? 'owner' : 'user';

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

        <h1 className="page-title">{user.name}</h1>
        <p className="page-sub">
          {user.email} &nbsp;<span className={`badge badge-${roleClass}`}>{user.role}</span>
        </p>

        <div className="meta-grid">
          <div className="meta-box">
            <div className="meta-label">Address</div>
            <div>{user.address || '—'}</div>
          </div>
          <div className="meta-box">
            <div className="meta-label">Member since</div>
            <div>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}</div>
          </div>
        </div>

        <div className="section">
          <h2>Ratings submitted</h2>
          {!user.ratings?.length ? (
            <p style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>No ratings yet.</p>
          ) : (
            <div className="tbl-wrap">
              <table>
                <thead>
                  <tr><th>Store</th><th>Rating</th><th>Date</th></tr>
                </thead>
                <tbody>
                  {user.ratings.map(r => (
                    <tr key={r.id} style={{ cursor: 'pointer' }} onClick={() => nav(`/admin/stores/${r.store_id}`)}>
                      <td>{r.store?.name ?? `Store #${r.store_id}`}</td>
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
