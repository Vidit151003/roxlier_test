import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signup } from '../api';

export default function Signup() {
  const nav = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', address: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signup(form);
      setSuccess('Account created! Redirecting to login…');
      setTimeout(() => nav('/login'), 1500);
    } catch (err) {
      const msg = err.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join(', ') : msg || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <h1>⭐ RateStore</h1>
          <p>Create your account</p>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}
        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input id="signup-name" name="name" className="form-input" placeholder="John Doe" value={form.name} onChange={handle} required minLength={2} maxLength={60} />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input id="signup-email" name="email" type="email" className="form-input" placeholder="you@example.com" value={form.email} onChange={handle} required />
          </div>
          <div className="form-group">
            <label className="form-label">Password <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>(8–16 chars)</span></label>
            <input id="signup-password" name="password" type="password" className="form-input" placeholder="••••••••" value={form.password} onChange={handle} required minLength={8} maxLength={16} />
          </div>
          <div className="form-group">
            <label className="form-label">Address <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>(optional)</span></label>
            <input id="signup-address" name="address" className="form-input" placeholder="123 Main St, City" value={form.address} onChange={handle} maxLength={400} />
          </div>
          <button id="signup-submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>
        <div className="divider" />
        <p style={{ textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
          Already have an account?{' '}
          <Link to="/login" className="link">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
