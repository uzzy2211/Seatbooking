import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { Calendar, Clock, Monitor, Ticket, ArrowLeft } from 'lucide-react';
import Navbar from '../components/Navbar';
import api from '../services/api';

const MovieDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [show, setShow] = useState(location.state?.show || null);
  const [loading, setLoading] = useState(!location.state?.show);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .get('/shows')
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : [];
        const matched = list.find((s) => String(s.show_id) === String(id)) || list[0] || null;
        if (!matched) {
          setError('Show not found.');
        } else {
          setShow(matched);
        }
      })
      .catch((err) => setError(err.response?.data?.detail || err.message))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div style={{ backgroundColor: 'var(--bg-main)', minHeight: '100vh', color: 'var(--text-primary)' }}>
      <Navbar />
      <main className="container" style={{ paddingTop: '2.5rem', paddingBottom: '4rem' }}>
        <Link
          to="/home"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            color: 'var(--text-secondary)',
            marginBottom: '1.5rem',
            fontSize: '0.9rem',
          }}
        >
          <ArrowLeft size={16} /> Back to Movies
        </Link>

        {loading && <p style={{ color: 'var(--text-secondary)' }}>Loading movie details…</p>}
        {error && !show && (
          <div className="cinema-card" style={{ padding: '1.5rem', color: 'var(--bright-red)' }}>
            Error loading movie: {error}
          </div>
        )}

        {show && (
          <div
            className="cinema-card"
            style={{
              position: 'relative',
              overflow: 'hidden',
              padding: '2.5rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '2rem',
              alignItems: 'center',
            }}
          >
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: 0,
                right: '-8%',
                width: '38%',
                height: '100%',
                background: 'linear-gradient(135deg, rgba(225,29,46,0.22), transparent)',
                transform: 'skewX(-18deg)',
                pointerEvents: 'none',
              }}
            />

            <div style={{ position: 'relative', zIndex: 1 }}>
              <span
                style={{
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  letterSpacing: '0.18em',
                  color: 'var(--ember-accent)',
                  textTransform: 'uppercase',
                }}
              >
                NOW SHOWING • CINESYNC CINEMA
              </span>
              <h1 style={{ fontSize: '2.5rem', fontWeight: 900, marginTop: '0.5rem', marginBottom: '1rem' }}>
                {show.movie_title}
              </h1>
              <p style={{ color: 'var(--text-secondary)', maxWidth: '560px', marginBottom: '1.75rem' }}>
                Reserve seats in real time with ACID-safe seat locking. Holds stay active for 10 minutes while you complete checkout.
              </p>

              <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', marginBottom: '2rem', color: 'var(--text-secondary)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Monitor size={16} style={{ color: 'var(--primary-crimson)' }} /> Screen {show.screen_id}
                </span>
                <span className="tabular-nums" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Calendar size={16} style={{ color: 'var(--primary-crimson)' }} />
                  {new Date(show.start_time).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </span>
                <span className="tabular-nums" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Clock size={16} style={{ color: 'var(--primary-crimson)' }} />
                  {new Date(show.start_time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <button
                  onClick={() => navigate(`/booking/${show.show_id}`, { state: { show } })}
                  className="btn btn-primary"
                >
                  <Ticket size={16} /> Book Seats Now
                </button>
                <button
                  onClick={() => navigate(`/movie/${show.show_id}/showtimes`, { state: { show } })}
                  className="btn btn-secondary"
                >
                  View All Showtimes
                </button>
              </div>
            </div>

            <div
              style={{
                position: 'relative',
                zIndex: 1,
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                borderRadius: '10px',
                padding: '1.75rem',
              }}
            >
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                Base Ticket Price
              </div>
              <div className="tabular-nums" style={{ fontSize: '2.25rem', fontWeight: 900, color: 'var(--primary-crimson)', marginTop: '0.25rem' }}>
                ₹{Number(show.ticket_price).toFixed(2)}
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.75rem' }}>
                Includes real-time seat lock protection for Screen {show.screen_id}.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default MovieDetails;
