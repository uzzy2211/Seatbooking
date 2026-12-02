import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Search, MapPin, Ticket, User, LogOut } from 'lucide-react';

function Navbar({ searchQuery = '', onSearchChange }) {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header
      style={{
        backgroundColor: 'rgba(11, 11, 13, 0.96)',
        borderBottom: '1px solid var(--border-color)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        backdropFilter: 'blur(10px)',
      }}
    >
      <div
        className="container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1.5rem',
          paddingTop: '0.9rem',
          paddingBottom: '0.65rem',
          flexWrap: 'wrap',
        }}
      >
        {/* Brand Logo */}
        <Link
          to="/home"
          style={{
            display: 'flex',
            flexDirection: 'column',
            lineHeight: 0.95,
            textDecoration: 'none',
            letterSpacing: '0.04em',
          }}
        >
          <span style={{ color: '#FFFFFF', fontSize: '1.15rem', fontWeight: 900 }}>CINE</span>
          <span style={{ color: 'var(--primary-crimson)', fontSize: '1.15rem', fontWeight: 900 }}>SYNC</span>
        </Link>

        {/* Search Bar */}
        <div
          style={{
            flex: '1 1 320px',
            maxWidth: '460px',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <Search
            size={16}
            style={{
              position: 'absolute',
              left: '0.9rem',
              color: 'var(--text-secondary)',
              pointerEvents: 'none',
            }}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Search movies, shows, theaters, or events..."
            style={{
              width: '100%',
              paddingLeft: '2.5rem',
              paddingRight: '1rem',
              paddingTop: '0.55rem',
              paddingBottom: '0.55rem',
              backgroundColor: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              borderRadius: '6px',
              color: 'var(--text-primary)',
              fontSize: '0.9rem',
            }}
          />
        </div>

        {/* Right Utility Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
            <MapPin size={15} style={{ color: 'var(--primary-crimson)' }} />
            <select
              aria-label="City selector"
              defaultValue="Bengaluru"
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-primary)',
                padding: '0.2rem 0.35rem',
                fontSize: '0.88rem',
                cursor: 'pointer',
              }}
            >
              <option value="Bengaluru" style={{ background: '#141418' }}>Bengaluru</option>
              <option value="Mumbai" style={{ background: '#141418' }}>Mumbai</option>
              <option value="Delhi" style={{ background: '#141418' }}>Delhi</option>
              <option value="Hyderabad" style={{ background: '#141418' }}>Hyderabad</option>
            </select>
          </div>

          <Link
            to="/my-bookings"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              color: 'var(--text-primary)',
              fontSize: '0.88rem',
              fontWeight: 500,
              textDecoration: 'none',
            }}
          >
            <Ticket size={15} style={{ color: 'var(--primary-crimson)' }} />
            My Bookings
          </Link>

          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  color: 'var(--text-primary)',
                  fontSize: '0.88rem',
                  padding: '0.3rem 0.65rem',
                  borderRadius: '999px',
                  backgroundColor: 'var(--card-bg)',
                  border: '1px solid var(--border-color)',
                }}
              >
                <User size={14} style={{ color: 'var(--primary-crimson)' }} />
                {user.name}
              </span>
              <button
                onClick={handleLogout}
                title="Logout"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  background: 'transparent',
                  color: 'var(--bright-red)',
                  border: '1px solid rgba(255, 42, 60, 0.45)',
                  borderRadius: '6px',
                  padding: '0.35rem 0.7rem',
                  fontSize: '0.82rem',
                }}
              >
                <LogOut size={14} />
                Logout
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="btn btn-outline-crimson"
              style={{ padding: '0.42rem 0.95rem', fontSize: '0.82rem' }}
            >
              Sign In
            </Link>
          )}
        </div>
      </div>

      {/* Secondary Nav Links matching editorial header */}
      <div
        className="container"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1.75rem',
          paddingTop: '0.15rem',
          paddingBottom: '0.7rem',
          fontSize: '0.86rem',
          color: 'var(--text-secondary)',
          flexWrap: 'wrap',
        }}
      >
        <Link to="/home" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Movies</Link>
        <a href="#now-showing" style={{ color: 'var(--text-secondary)' }}>Premieres</a>
        <a href="#now-showing" style={{ color: 'var(--text-secondary)' }}>Comedy &amp; Live</a>
        <a href="#now-showing" style={{ color: 'var(--text-secondary)' }}>Offers</a>
      </div>
    </header>
  );
}

export default Navbar;
