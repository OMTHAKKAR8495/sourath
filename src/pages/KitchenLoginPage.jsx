import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function KitchenLoginPage() {
  const navigate = useNavigate();
  const { signIn, signOut } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = 'Kitchen Login · Sorath Dining';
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

      if (!prof || !prof.is_active || !['kitchen', 'admin'].includes(prof.role)) {
        await signOut();
        throw new Error('Unauthorized: Kitchen staff credentials are required.');
      }
      navigate('/kitchen');
    } catch (err) {
      setError(err.message || 'Invalid kitchen credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section-pad">
      <div className="container" style={{ maxWidth: '460px' }}>
        <div className="fluent-card p-4 p-md-5">
          <span className="eyebrow mb-2">Kitchen Display System</span>
          <h1 className="h3 font-heritage fw-bold mb-2">Kitchen Staff Login</h1>
          <p className="small text-secondary-warm mb-4">
            Authorized kitchen personnel only. Customers cannot access the kitchen display.
          </p>

          {error && <div className="alert alert-danger small py-2">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Kitchen Staff Email</label>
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
            <button type="submit" className="btn btn-espresso w-100 fw-semibold mb-3" disabled={loading}>
              {loading ? 'Verifying...' : 'Sign In to Kitchen Display'}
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
