import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { Calendar, Clock, Monitor, ArrowLeft, Ticket } from 'lucide-react';
import Navbar from '../components/Navbar';
import api from '../services/api';

const FORMATS = ['All', 'Screen 1', 'Screen 2'];

const Showtimes = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [shows, setShows] = useState([]);
  const [selectedFormat, setSelectedFormat] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .get('/shows')
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : [];
        const target = list.find((s) => String(s.show_id) === String(id)) || location.state?.show;
        if (target) {
          const sameMovie = list.filter((s) => s.movie_title === target.movie_title);
          setShows(sameMovie.length > 0 ? sameMovie : list);
        } else {
          setShows(list);
        }
      })
      .catch((err) => setError(err.response?.data?.detail || err.message))
      .finally(() => setLoading(false));
  }, [id, location.state]);

  const filtered = shows.filter((s) => {
    if (selectedFormat === 'All') return true;
    if (selectedFormat === 'Screen 1') return s.screen_id === 1;
    if (selectedFormat === 'Screen 2') return s.screen_id === 2;
    return true;
  });

  const featuredTitle = shows[0]?.movie_title || 'Available Showtimes';

  return (
    <div style={{ backgroundColor: 'var(--bg-main)', minHeight: '100vh', color: 'var(--text-primary)' }}>
      <Navbar />
      <main className="container" style={{ paddingTop: '2.5rem', paddingBottom: '4rem' }}>
        <Link
          to={`/movie/${id}`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            color: 'var(--text-secondary)',
            marginBottom: '1.5rem',
            fontSize: '0.9rem',
          }}
        >
          <ArrowLeft size={16} /> Back to Movie Details
        </Link>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
          <div>
            <p style={{ fontSize: '0.78rem', letterSpacing: '0.16em', color: 'var(--primary-crimson)', fontWeight: 700, textTransform: 'uppercase' }}>
              SELECT SHOWTIME
            </p>
            <h1 style={{ fontSize: '2.1rem', fontWeight: 900, marginTop: '0.25rem' }}>{featuredTitle}</h1>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem' }}>
            {FORMATS.map((fmt) => {
              const active = selectedFormat === fmt;
              return (
                <button
                  key={fmt}
                  onClick={() => setSelectedFormat(fmt)}
                  style={{
                    backgroundColor: active ? 'var(--primary-crimson)' : 'var(--card-bg)',
                    color: active ? '#FFFFFF' : 'var(--text-secondary)',
                    border: active ? '1px solid var(--primary-crimson)' : '1px solid var(--border-color)',
                    borderRadius: '999px',
                    padding: '0.45rem 1rem',
                    fontSize: '0.82rem',
                  }}
                >
                  {fmt}
                </button>
              );
            })}
          </div>
        </div>

        {loading && <p style={{ color: 'var(--text-secondary)' }}>Loading showtimes…</p>}
        {error && <p style={{ color: 'var(--bright-red)' }}>Error: {error}</p>}

        {!loading && !error && filtered.length === 0 && (
          <div className="cinema-card" style={{ padding: '2rem', color: 'var(--text-secondary)' }}>
            No showtimes found for this filter.
          </div>
        )}

        <div style={{ display: 'grid', gap: '1rem' }}>
          {filtered.map((s) => {
            const dt = new Date(s.start_time);
            return (
              <div
                key={s.show_id}
                className="cinema-card"
                style={{
                  padding: '1.4rem 1.75rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>{s.movie_title}</h3>
                  <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', marginTop: '0.4rem', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Monitor size={14} style={{ color: 'var(--primary-crimson)' }} /> Screen {s.screen_id}
                    </span>
                    <span className="tabular-nums" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Calendar size={14} style={{ color: 'var(--primary-crimson)' }} />
                      {dt.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short' })}
                    </span>
                    <span className="tabular-nums" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Clock size={14} style={{ color: 'var(--primary-crimson)' }} />
                      {dt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                  <span className="tabular-nums" style={{ fontWeight: 800, fontSize: '1.1rem' }}>
                    ₹{Number(s.ticket_price).toFixed(2)}
                  </span>
                  <button
                    onClick={() => navigate(`/booking/${s.show_id}`, { state: { show: s } })}
                    className="btn btn-primary"
                  >
                    <Ticket size={15} /> Select Seats
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
};

export default Showtimes;
