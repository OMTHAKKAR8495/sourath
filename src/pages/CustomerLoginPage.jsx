import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../lib/supabase.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function CustomerLoginPage() {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [isSignup, setIsSignup] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = 'Customer Login · Sorath Dining';
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!isSupabaseConfigured || !supabase) {
      setError('Supabase is not configured.');
      return;
    }
    setLoading(true);
    try {
      if (isSignup) {
        const { error: signUpErr } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim() || 'Guest', role: 'customer' },
          },
        });
        if (signUpErr) throw signUpErr;
        window.SorathError?.showToast('Account created! Welcome to Sorath Dining.', 'success');
        navigate('/menu');
      } else {
        await signIn(email.trim(), password);
        window.SorathError?.showToast('Signed in successfully!', 'success');
        navigate('/menu');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section-pad">
      <div className="container" style={{ maxWidth: '460px' }}>
        <div className="fluent-card p-4 p-md-5">
          <span className="eyebrow mb-2">Guest Portal</span>
          <h1 className="h3 font-heritage fw-bold mb-2">
            {isSignup ? 'Create Customer Account' : 'Customer Login'}
          </h1>
          <p className="small text-secondary-warm mb-4">
            {isSignup
              ? 'Register as a Sorath Dining guest to place and track dine-in orders.'
              : 'Sign in to view your orders and enjoy faster dine-in checkout.'}
          </p>

          {error && <div className="alert alert-danger small py-2">{error}</div>}

          <form onSubmit={handleSubmit}>
            {isSignup && (
              <div className="mb-3">
                <label className="form-label small fw-semibold">Full Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
            )}
            <div className="mb-3">
              <label className="form-label small fw-semibold">Email Address</label>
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
              {loading ? 'Please wait...' : isSignup ? 'Create Customer Account' : 'Sign In'}
            </button>
          </form>

          <div className="text-center small">
            <button
              type="button"
              className="btn btn-link btn-sm text-terracotta text-decoration-none"
              onClick={() => {
                setIsSignup(!isSignup);
                setError('');
              }}
            >
              {isSignup ? 'Already have an account? Sign In' : 'New guest? Create a Customer Account'}
            </button>
            <div className="mt-2">
              <Link to="/login" className="text-muted-warm text-decoration-none">
                ← All Login Portals
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
