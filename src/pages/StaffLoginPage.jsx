import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function StaffLoginPage({ redirectTo = '/kitchen', title = 'Staff Portal Login' }) {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signIn(email.trim(), password);
      navigate(redirectTo);
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section-pad">
      <div className="container" style={{ maxWidth: '460px' }}>
        <div className="fluent-card p-4 p-md-5">
          <span className="eyebrow mb-2">Protected Access</span>
          <h1 className="h3 font-heritage fw-bold mb-2">{title}</h1>
          <p className="small text-secondary-warm mb-4">
            Sign in with your Sorath Dining staff credentials to access live kitchen orders or admin controls.
          </p>

          {error && <div className="alert alert-danger small py-2">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="staff-email" className="form-label small fw-semibold">Staff Email</label>
              <input
                id="staff-email"
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="mb-4">
              <label htmlFor="staff-password" className="form-label small fw-semibold">Password</label>
              <input
                id="staff-password"
                type="password"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-terracotta w-100 fw-semibold" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
