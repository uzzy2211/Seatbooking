import React, { useContext, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Film } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

function Register() {
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      register(name, email, password);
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
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="cinema-card"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          padding: '2.25rem',
          width: '100%',
          maxWidth: '420px',
        }}
      >
        <Link to="/home" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: '#FFFFFF', fontWeight: 900, fontSize: '1.1rem' }}>
          <Film size={18} style={{ color: 'var(--primary-crimson)' }} />
          CINESYNC
        </Link>

        <h2 style={{ color: '#FFFFFF', fontSize: '1.6rem', fontWeight: 800 }}>Create Account (Demo)</h2>
        {error && <div style={{ color: 'var(--bright-red)', fontSize: '0.88rem' }}>{error}</div>}

        <input type="text" placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} required />
        <input type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <input type="password" placeholder="Confirm Password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />

        <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%' }}>
          {loading ? 'Creating…' : 'Create Account'}
        </button>

        <div style={{ textAlign: 'center', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Already have an account? <Link to="/login">Back to Sign In</Link>
        </div>
      </form>
    </div>
  );
}

export default Register;
