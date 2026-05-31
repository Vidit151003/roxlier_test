import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { getAdminStats, getUsers, getStores, createUser, createStore } from '../api';
import SortTable from '../components/SortTable';

function Modal({ title, onClose, children }) {
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">{title}</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { auth, logout } = useAuth();
  const nav = useNavigate();
  const [tab, setTab] = useState('users');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // 'user' | 'store'
  const [form, setForm] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    try { const { data } = await getAdminStats(); setStats(data); } catch {}
  }, []);

  const loadUsers = useCallback(async () => {
    try {
      const params = {};
      if (search) params.name = search;
      const { data } = await getUsers(params);
      setUsers(data);
    } catch {}
  }, [search]);

  const loadStores = useCallback(async () => {
    try {
      const params = {};
      if (search) params.name = search;
      const { data } = await getStores(params);
      setStores(data);
    } catch {}
  }, [search]);

  useEffect(() => {
    loadStats();
    setLoading(false);
  }, [loadStats]);

  useEffect(() => {
    if (tab === 'users') loadUsers();
    else loadStores();
  }, [tab, loadUsers, loadStores, search]);

  const openModal = (type) => { setModal(type); setForm({}); setError(''); };
  const closeModal = () => { setModal(null); setForm({}); setError(''); };

  const handleForm = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submitUser = async (e) => {
    e.preventDefault(); setError('');
    try {
      await createUser(form);
      closeModal(); loadUsers(); loadStats();
    } catch (err) {
      const msg = err.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join(', ') : msg || 'Failed');
    }
  };

  const submitStore = async (e) => {
    e.preventDefault(); setError('');
    try {
      await createStore({ ...form, owner_id: form.owner_id ? +form.owner_id : undefined });
      closeModal(); loadStores(); loadStats();
    } catch (err) {
      const msg = err.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join(', ') : msg || 'Failed');
    }
  };

  const userCols = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role', render: (v) => <span className={`badge badge-${v === 'admin' ? 'admin' : v === 'store_owner' ? 'owner' : 'user'}`}>{v}</span> },
    { key: 'address', label: 'Address' },
    { key: 'createdAt', label: 'Joined', render: (v) => v ? new Date(v).toLocaleDateString() : '—' },
  ];

  const storeCols = [
    { key: 'name', label: 'Store Name' },
    { key: 'email', label: 'Email' },
    { key: 'address', label: 'Address' },
    { key: 'averageRating', label: 'Avg Rating', render: (v) => v != null ? `⭐ ${v}` : '—' },
    { key: 'ratingCount', label: 'Ratings' },
  ];

  return (
    <>
      <nav className="navbar">
        <a className="navbar-brand" href="#">⭐ RateStore</a>
        <div className="navbar-actions">
          <span className="navbar-user">👑 {auth?.user?.name}</span>
          <button className="btn btn-secondary btn-sm" onClick={() => { logout(); nav('/login'); }}>Logout</button>
        </div>
      </nav>

      <div className="page">
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="page-subtitle">Manage users, stores, and platform stats</p>

        {stats && (
          <div className="stats-grid">
            <div className="stat-card"><div className="stat-value">{stats.totalUsers}</div><div className="stat-label">Total Users</div></div>
            <div className="stat-card"><div className="stat-value">{stats.totalStores}</div><div className="stat-label">Total Stores</div></div>
            <div className="stat-card"><div className="stat-value">{stats.totalRatings}</div><div className="stat-label">Total Ratings</div></div>
          </div>
        )}

        <div className="tabs">
          <button id="tab-users" className={`tab ${tab === 'users' ? 'active' : ''}`} onClick={() => { setTab('users'); setSearch(''); }}>Users</button>
          <button id="tab-stores" className={`tab ${tab === 'stores' ? 'active' : ''}`} onClick={() => { setTab('stores'); setSearch(''); }}>Stores</button>
        </div>

        <div className="search-row">
          <input id="admin-search" className="form-input search-input" placeholder={`Search ${tab}…`} value={search} onChange={(e) => setSearch(e.target.value)} />
          {tab === 'users'
            ? <button id="add-user-btn" className="btn btn-primary btn-sm" onClick={() => openModal('user')}>+ Add User</button>
            : <button id="add-store-btn" className="btn btn-primary btn-sm" onClick={() => openModal('store')}>+ Add Store</button>
          }
        </div>

        {tab === 'users'
          ? <SortTable columns={userCols} data={users} onRowClick={(r) => nav(`/admin/users/${r.id}`)} />
          : <SortTable columns={storeCols} data={stores} onRowClick={(r) => nav(`/admin/stores/${r.id}`)} />
        }
      </div>

      {modal === 'user' && (
        <Modal title="Add New User" onClose={closeModal}>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={submitUser}>
            <div className="form-group"><label className="form-label">Name</label><input id="new-user-name" name="name" className="form-input" required minLength={3} maxLength={60} onChange={handleForm} /></div>
            <div className="form-group"><label className="form-label">Email</label><input id="new-user-email" name="email" type="email" className="form-input" required onChange={handleForm} /></div>
            <div className="form-group"><label className="form-label">Password</label><input id="new-user-password" name="password" type="password" className="form-input" required minLength={8} maxLength={16} onChange={handleForm} /></div>
            <div className="form-group"><label className="form-label">Address</label><input id="new-user-address" name="address" className="form-input" maxLength={400} onChange={handleForm} /></div>
            <div className="form-group">
              <label className="form-label">Role</label>
              <select id="new-user-role" name="role" className="form-input" required onChange={handleForm}>
                <option value="user">User</option>
                <option value="admin">Admin</option>
                <option value="store_owner">Store Owner</option>
              </select>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
              <button id="create-user-submit" type="submit" className="btn btn-primary">Create User</button>
            </div>
          </form>
        </Modal>
      )}

      {modal === 'store' && (
        <Modal title="Add New Store" onClose={closeModal}>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={submitStore}>
            <div className="form-group"><label className="form-label">Store Name</label><input id="new-store-name" name="name" className="form-input" required minLength={3} maxLength={60} onChange={handleForm} /></div>
            <div className="form-group"><label className="form-label">Email</label><input id="new-store-email" name="email" type="email" className="form-input" required onChange={handleForm} /></div>
            <div className="form-group"><label className="form-label">Address</label><input id="new-store-address" name="address" className="form-input" maxLength={400} onChange={handleForm} /></div>
            <div className="form-group"><label className="form-label">Owner ID <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>(optional)</span></label><input id="new-store-owner" name="owner_id" type="number" className="form-input" onChange={handleForm} /></div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
              <button id="create-store-submit" type="submit" className="btn btn-primary">Create Store</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
