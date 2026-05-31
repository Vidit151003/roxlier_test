import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { getAdminStats, getUsers, getStores, createUser, createStore } from '../api';
import SortTable from '../components/SortTable';

function Modal({ title, onClose, children }) {
  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-head">
          <h2>{title}</h2>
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
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    try { const { data } = await getAdminStats(); setStats(data); } catch {}
  }, []);

  const loadUsers = useCallback(async () => {
    try {
      const { data } = await getUsers(search ? { name: search } : {});
      setUsers(data);
    } catch {}
  }, [search]);

  const loadStores = useCallback(async () => {
    try {
      const { data } = await getStores(search ? { name: search } : {});
      setStores(data);
    } catch {}
  }, [search]);

  useEffect(() => { loadStats(); }, [loadStats]);
  useEffect(() => {
    if (tab === 'users') loadUsers(); else loadStores();
  }, [tab, loadUsers, loadStores, search]);

  const openModal = (type) => { setModal(type); setForm({}); setError(''); };
  const closeModal = () => { setModal(null); setForm({}); setError(''); };
  const setField = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const saveUser = async (e) => {
    e.preventDefault(); setError('');
    try { await createUser(form); closeModal(); loadUsers(); loadStats(); }
    catch (err) {
      const msg = err.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join(', ') : msg || 'Failed');
    }
  };

  const saveStore = async (e) => {
    e.preventDefault(); setError('');
    try {
      await createStore({ ...form, owner_id: form.owner_id ? +form.owner_id : undefined });
      closeModal(); loadStores(); loadStats();
    } catch (err) {
      const msg = err.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join(', ') : msg || 'Failed');
    }
  };

  const roleBadge = (v) => (
    <span className={`badge badge-${v === 'admin' ? 'admin' : v === 'store_owner' ? 'owner' : 'user'}`}>{v}</span>
  );

  const userCols = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role', render: roleBadge },
    { key: 'address', label: 'Address' },
    { key: 'createdAt', label: 'Joined', render: v => v ? new Date(v).toLocaleDateString() : '—' },
  ];

  const storeCols = [
    { key: 'name', label: 'Store' },
    { key: 'email', label: 'Email' },
    { key: 'address', label: 'Address' },
    { key: 'averageRating', label: 'Avg rating', render: v => v != null ? `★ ${v}` : '—' },
    { key: 'ratingCount', label: 'Ratings' },
  ];

  return (
    <>
      <nav className="nav">
        <a className="nav-brand" href="#">RateStore</a>
        <div className="nav-right">
          <span className="nav-user">{auth?.user?.name}</span>
          <button className="btn btn-ghost btn-sm" onClick={() => { logout(); nav('/login'); }}>Sign out</button>
        </div>
      </nav>

      <div className="page">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-sub">Users, stores, and activity</p>

        {stats && (
          <div className="stats-row">
            <div className="stat"><div className="stat-num">{stats.totalUsers}</div><div className="stat-label">Users</div></div>
            <div className="stat"><div className="stat-num">{stats.totalStores}</div><div className="stat-label">Stores</div></div>
            <div className="stat"><div className="stat-num">{stats.totalRatings}</div><div className="stat-label">Ratings</div></div>
          </div>
        )}

        <div className="tabs">
          <button id="tab-users" className={`tab ${tab === 'users' ? 'on' : ''}`} onClick={() => { setTab('users'); setSearch(''); }}>Users</button>
          <button id="tab-stores" className={`tab ${tab === 'stores' ? 'on' : ''}`} onClick={() => { setTab('stores'); setSearch(''); }}>Stores</button>
        </div>

        <div className="toolbar">
          <input id="admin-search" placeholder={`Search ${tab}…`} value={search} onChange={e => setSearch(e.target.value)} />
          {tab === 'users'
            ? <button id="add-user-btn" className="btn btn-primary btn-sm" onClick={() => openModal('user')}>+ Add user</button>
            : <button id="add-store-btn" className="btn btn-primary btn-sm" onClick={() => openModal('store')}>+ Add store</button>
          }
        </div>

        {tab === 'users'
          ? <SortTable columns={userCols} data={users} onRowClick={r => nav(`/admin/users/${r.id}`)} />
          : <SortTable columns={storeCols} data={stores} onRowClick={r => nav(`/admin/stores/${r.id}`)} />
        }
      </div>

      {modal === 'user' && (
        <Modal title="Add user" onClose={closeModal}>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={saveUser}>
            <div className="field"><label>Name</label><input id="new-user-name" name="name" required minLength={3} maxLength={60} onChange={setField} /></div>
            <div className="field"><label>Email</label><input id="new-user-email" name="email" type="email" required onChange={setField} /></div>
            <div className="field"><label>Password</label><input id="new-user-password" name="password" type="password" required minLength={8} maxLength={16} onChange={setField} /></div>
            <div className="field"><label>Address</label><input id="new-user-address" name="address" maxLength={400} onChange={setField} /></div>
            <div className="field">
              <label>Role</label>
              <select id="new-user-role" name="role" required onChange={setField}>
                <option value="user">User</option>
                <option value="admin">Admin</option>
                <option value="store_owner">Store owner</option>
              </select>
            </div>
            <div className="modal-foot">
              <button type="button" className="btn btn-ghost" onClick={closeModal}>Cancel</button>
              <button id="create-user-submit" type="submit" className="btn btn-primary">Create</button>
            </div>
          </form>
        </Modal>
      )}

      {modal === 'store' && (
        <Modal title="Add store" onClose={closeModal}>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={saveStore}>
            <div className="field"><label>Store name</label><input id="new-store-name" name="name" required minLength={3} maxLength={60} onChange={setField} /></div>
            <div className="field"><label>Email</label><input id="new-store-email" name="email" type="email" required onChange={setField} /></div>
            <div className="field"><label>Address</label><input id="new-store-address" name="address" maxLength={400} onChange={setField} /></div>
            <div className="field"><label>Owner ID <span style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(optional)</span></label><input id="new-store-owner" name="owner_id" type="number" onChange={setField} /></div>
            <div className="modal-foot">
              <button type="button" className="btn btn-ghost" onClick={closeModal}>Cancel</button>
              <button id="create-store-submit" type="submit" className="btn btn-primary">Create</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
