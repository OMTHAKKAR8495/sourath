import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const { signIn, signOut } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = 'Admin Login · Sorath Dining';
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await signIn(email.trim(), password);
      const { data: prof } = await supabase
        .from('staff_profiles')
        .select('role, is_active')
        .eq('id', data.user.id)
        .maybeSingle();

      if (!prof || !prof.is_active || prof.role !== 'admin') {
        await signOut();
        throw new Error('Unauthorized: Administrator credentials are required.');
      }
      navigate('/admin-dashboard');
    } catch (err) {
      setError(err.message || 'Invalid administrator credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section-pad">
      <div className="container" style={{ maxWidth: '460px' }}>
        <div className="fluent-card p-4 p-md-5">
          <span className="eyebrow mb-2">Management Portal</span>
          <h1 className="h3 font-heritage fw-bold mb-2">Admin Login</h1>
          <p className="small text-secondary-warm mb-4">
            Restricted to Sorath Dining administrators. Manage sales, tables, QR codes, menu, and staff.
          </p>

          {error && <div className="alert alert-danger small py-2">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Admin Email</label>
              <input
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="mb-4">
              <label className="form-label small fw-semibold">Password</label>
              <input
                type="password"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-terracotta w-100 fw-semibold mb-3" disabled={loading}>
              {loading ? 'Verifying...' : 'Sign In to Admin Dashboard'}
            </button>
          </form>

          <div className="text-center small">
            <Link to="/login" className="text-muted-warm text-decoration-none">
              ← All Login Portals
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
