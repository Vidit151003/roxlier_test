import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signup } from '../api';

export default function Signup() {
  const nav = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', address: '' });
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signup(form);
      setOk('Account created. Redirecting…');
      setTimeout(() => nav('/login'), 1500);
    } catch (err) {
      const msg = err.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join(', ') : msg || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-box">
        <div className="auth-head">
          <h1>RateStore</h1>
          <p>Create an account</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {ok && <div className="alert alert-ok">{ok}</div>}

        <form onSubmit={submit}>
          <div className="field">
            <label htmlFor="signup-name">Full name</label>
            <input id="signup-name" name="name" placeholder="Jane Smith" value={form.name} onChange={set} required minLength={2} maxLength={60} />
          </div>
          <div className="field">
            <label htmlFor="signup-email">Email</label>
            <input id="signup-email" name="email" type="email" placeholder="you@example.com" value={form.email} onChange={set} required />
          </div>
          <div className="field">
            <label htmlFor="signup-password">Password <span style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(8–16 chars)</span></label>
            <input id="signup-password" name="password" type="password" placeholder="••••••••" value={form.password} onChange={set} required minLength={8} maxLength={16} />
          </div>
          <div className="field">
            <label htmlFor="signup-address">Address <span style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(optional)</span></label>
            <input id="signup-address" name="address" placeholder="123 Main St" value={form.address} onChange={set} maxLength={400} />
          </div>
          <button
            id="signup-submit"
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center' }}
            disabled={loading}
          >
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login" className="link">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
