import React, { useContext, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Film } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

function Login() {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      login(email, password);
      navigate('/home');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--bg-main)',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
      }}
    >
      {/* Left Crimson Editorial Panel */}
      <div
        style={{
          position: 'relative',
          overflow: 'hidden',
          padding: '3rem',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: 'linear-gradient(145deg, #141418 0%, #0B0B0D 100%)',
          borderRight: '1px solid var(--border-color)',
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: '-15%',
            right: '-15%',
            width: '65%',
            height: '130%',
            background: 'linear-gradient(160deg, rgba(225,29,46,0.32), transparent 70%)',
            transform: 'skewX(-18deg)',
            pointerEvents: 'none',
          }}
        />
        <Link to="/home" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', color: '#FFFFFF', fontWeight: 900, fontSize: '1.35rem', zIndex: 1 }}>
          <Film size={22} style={{ color: 'var(--primary-crimson)' }} />
          <span>CINE<span style={{ color: 'var(--primary-crimson)' }}>SYNC</span></span>
        </Link>

        <div style={{ position: 'relative', zIndex: 1, maxWidth: '420px', marginTop: '3rem', marginBottom: '3rem' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.18em', color: 'var(--ember-accent)' }}>
            DEMO AUTHENTICATION MODE
          </span>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 900, lineHeight: 1.1, marginTop: '0.6rem', marginBottom: '1rem' }}>
            Reserve Your Front-Row Cinema Experience.
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Sign in using demo mode to lock seats in real time and confirm bookings with our MySQL-backed FastAPI engine.
          </p>
        </div>

        <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', zIndex: 1 }}>
          Note: Backend auth endpoints are not active; demo login maps to seeded User #1.
        </p>
      </div>

      {/* Right Sign In Form */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
        <form
          onSubmit={handleSubmit}
          className="cinema-card"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '1.1rem',
            padding: '2.25rem',
            width: '100%',
            maxWidth: '400px',
          }}
        >
          <h2 style={{ color: '#FFFFFF', fontSize: '1.6rem', fontWeight: 800 }}>Sign In</h2>
          {error && <div style={{ color: 'var(--bright-red)', fontSize: '0.88rem' }}>{error}</div>}

          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
              Email Address
            </label>
            <input
              type="email"
              placeholder="aarav@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{ width: '100%' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter any demo password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ width: '100%', paddingRight: '2.5rem' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                aria-label="Toggle password visibility"
                style={{
                  position: 'absolute',
                  right: '0.5rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  padding: '0.25rem',
                  color: 'var(--text-secondary)',
                }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', marginTop: '0.4rem' }}>
            {loading ? 'Signing in…' : 'Sign In (Demo)'}
          </button>

          <div style={{ textAlign: 'center', fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            New to CineSync? <Link to="/register">Create Account</Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Login;
