import React, { useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

//Creates Home component and receives setView as prop.
export function Home({ setView }) {
  return (
    <div className="app-container">
      <nav className="navbar">
        <div className="nav-logo">
          <span style={{ fontSize: '24px' }}>🎓</span>
          <span>COLLEGE COMPLAINT SYSTEM</span>
        </div>
        <div className="nav-links">
          
          <button onClick={() => setView('admin-login')} className="nav-btn nav-btn-admin">Admin Access</button> 
          <button onClick={() => setView('login')} className="nav-btn nav-btn-student">Student Sign In</button>
        </div>
      </nav>

      <div className="hero-v2">
        <div className="hero-overlay"></div>
        <div className="hero-content-v2"> 
          <span className="badge-v2">Student Administration Portal</span>
          <h1 className="hero-title-v2">College Complaint Management System</h1>
          <p className="hero-subtitle-v2">
            A secure and efficient platform for students to report grievances and
            for the administration to track and resolve institutional issues.
          </p>
          <div className="btn-group-v2">
            <button onClick={() => setView('login')} className="btn-main btn-primary-v2">
              Sign In to Portal
            </button>
            <button onClick={() => setView('admin-login')} className="btn-main btn-secondary-v2">
              Administrator Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Login({ handleLogin, setView }) {
  const [email, setEmail] = useState(''); //Stores email input.
  const [password, setPassword] = useState(''); //Stores password input.
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter your email and password');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: email.trim(),
          password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Invalid email or password');
        setLoading(false);
        return;
      }

      if (data.user?.role !== 'student') {
        setError('Access denied: Please use the Admin Portal to log in.');
        setLoading(false);
        return;
      }

      handleLogin(data.user, data.token);
    } catch (err) {
      setError('Unable to connect to the server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="center-container">
      <div className="card">
        <button onClick={() => setView('home')} className="btn-text">
          &larr; Back to Home
        </button>

        <h2 className="title">Student Login</h2>
        <p className="subtitle">Enter your details to access the system.</p>

        <form onSubmit={handleSubmit} autoComplete="off">
          <div className="form-group">
            <label className="label">Student Email</label>
            <input
              required
              type="email"
              className="input-field"
              placeholder="student@example.com"
              autoComplete="off"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="label">Password</label>
            <input
              required
              type="password"
              className="input-field"
              placeholder="Enter your password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <div style={{ background: '#fef2f2', color: '#dc2626', padding: '8px 12px', borderRadius: '6px', fontSize: '12px', marginBottom: '12px', border: '1px solid #fecaca' }}>
              <div>{error}</div>
              <div style={{ marginTop: '4px', color: '#6b7280' }}>
                Don&apos;t have an account?{' '}
                <button
                  type="button"
                  onClick={() => setView('register')}
                  style={{ background: 'none', border: 'none', padding: 0, color: '#2563eb', fontWeight: '600', cursor: 'pointer', fontSize: '12px' }}
                >
                  Register first
                </button>
                .
              </div>
            </div>
          )}

          <button type="submit" disabled={loading} className="btn btn-primary" style={{ marginTop: '10px', opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Logging in...' : 'Login to Dashboard'}
          </button>
        </form>

        <div style={{ marginTop: '25px', paddingTop: '20px', borderTop: '1px solid #f3f4f6', textAlign: 'center' }}>
          <p style={{ fontSize: '13px', color: '#6b7280' }}>
            Don&apos;t have an account?{' '}
            <button
              type="button"
              onClick={() => setView('register')}
              style={{ background: 'none', border: 'none', padding: 0, color: '#2563eb', fontWeight: '600', cursor: 'pointer', fontSize: '13px' }}
            >
              Register here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export function Register({ setView }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError('Please fill in all required fields');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Registration failed');
        setLoading(false);
        return;
      }

      setSuccess('Account created successfully! Redirecting to login...');
      setName('');
      setEmail('');
      setPassword('');
      setConfirmPassword('');
      setTimeout(() => {
        setView('login');
      }, 1500);
    } catch (err) {
      setError('Unable to connect to the server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="center-container">
      <div className="card" style={{ padding: '24px 36px' }}>
        <button onClick={() => setView('home')} className="btn-text" style={{ marginBottom: '10px' }}>
          &larr; Back to Home
        </button>

        <h2 className="title" style={{ marginBottom: '4px' }}>Student Registration</h2>
        <p className="subtitle" style={{ marginBottom: '16px' }}>Create your student account to access the system.</p>

        {success && (
          <div style={{ background: '#f0fdf4', color: '#16a34a', padding: '8px 12px', borderRadius: '6px', fontSize: '12px', marginBottom: '12px', border: '1px solid #bbf7d0' }}>
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} autoComplete="off">
          <div className="form-group" style={{ marginBottom: '12px' }}>
            <label className="label" style={{ marginBottom: '4px' }}>Student Name</label>
            <input
              required
              type="text"
              className="input-field"
              style={{ padding: '9px 12px' }}
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: '12px' }}>
            <label className="label" style={{ marginBottom: '4px' }}>Student Email</label>
            <input
              required
              type="email"
              className="input-field"
              style={{ padding: '9px 12px' }}
              placeholder="student@example.com"
              autoComplete="off"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: '12px' }}>
            <label className="label" style={{ marginBottom: '4px' }}>Password</label>
            <input
              required
              type="password"
              className="input-field"
              style={{ padding: '9px 12px' }}
              placeholder="Create a password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: '12px' }}>
            <label className="label" style={{ marginBottom: '4px' }}>Confirm Password</label>
            <input
              required
              type="password"
              className="input-field"
              style={{ padding: '9px 12px' }}
              placeholder="Confirm your password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          {error && (
            <div style={{ background: '#fef2f2', color: '#dc2626', padding: '8px 12px', borderRadius: '6px', fontSize: '12px', marginBottom: '12px', border: '1px solid #fecaca' }}>
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} className="btn btn-primary" style={{ marginTop: '6px', padding: '10px', opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div style={{ marginTop: '14px', paddingTop: '14px', borderTop: '1px solid #f3f4f6', textAlign: 'center' }}>
          <p style={{ fontSize: '13px', color: '#6b7280' }}>
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => setView('login')}
              style={{ background: 'none', border: 'none', padding: 0, color: '#2563eb', fontWeight: '600', cursor: 'pointer', fontSize: '13px' }}
            >
              Login here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export function AdminLogin({ handleLogin, setView }) {
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !pass) {
      setError('Please enter admin email and password');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: email.trim(),
          password: pass
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Invalid email or password');
        setLoading(false);
        return;
      }

      if (data.user?.role !== 'admin') {
        setError('Access denied: Administrator account required.');
        setLoading(false);
        return;
      }

      handleLogin(data.user, data.token);
    } catch (err) {
      setError('Unable to connect to the server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="center-container">
      <div className="card">
        <button onClick={() => setView('home')} className="btn-text" style={{ marginBottom: '20px' }}>
          &larr; Back to Home
        </button>

        <h2 className="title">Admin Portal</h2>
        <p className="subtitle">Secure access for administration only.</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="label">Admin Email</label>
            <input
              required
              type="email"
              className="input-field"
              placeholder="admin@college.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="label">Admin Password</label>
            <input
              required
              type="password"
              className="input-field"
              placeholder="Enter Admin Password"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
            />
          </div>

          {error && (
            <div style={{ background: '#fef2f2', color: '#dc2626', padding: '8px 12px', borderRadius: '6px', fontSize: '12px', marginBottom: '12px', border: '1px solid #fecaca' }}>
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} className="btn btn-dark" style={{ marginTop: '10px', opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Logging in...' : 'Login as Administrator'}
          </button>
        </form>
      </div>
    </div>
  );
}
