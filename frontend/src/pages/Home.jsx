import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, Film, Monitor, Ticket } from 'lucide-react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import api from '../services/api';

const CATEGORIES = ['All Shows', 'Now Showing', 'IMAX / Screen 1', 'Screen 2'];

const Home = () => {
  const navigate = useNavigate();
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All Shows');

  const fetchShows = () => {
    setLoading(true);
    setError(null);
    api
      .get('/shows')
      .then((res) => setShows(Array.isArray(res.data) ? res.data : []))
      .catch((err) => {
        const msg = err.response?.data?.detail || err.message || 'Unable to fetch shows';
        setError(msg);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchShows();
  }, []);

  const filteredShows = useMemo(() => {
    return shows.filter((show) => {
      const matchesSearch =
        !searchQuery.trim() ||
        show.movie_title?.toLowerCase().includes(searchQuery.trim().toLowerCase());
      const matchesCategory =
        activeCategory === 'All Shows' ||
        activeCategory === 'Now Showing' ||
        (activeCategory === 'IMAX / Screen 1' && show.screen_id === 1) ||
        (activeCategory === 'Screen 2' && show.screen_id === 2);
      return matchesSearch && matchesCategory;
    });
  }, [shows, searchQuery, activeCategory]);

  return (
    <div style={{ backgroundColor: 'var(--bg-main)', minHeight: '100vh', color: 'var(--text-primary)' }}>
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      <Hero shows={shows} />

      <main id="now-showing" className="container" style={{ paddingTop: '2.75rem', paddingBottom: '4rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            flexWrap: 'wrap',
            marginBottom: '1.75rem',
          }}
        >
          <div>
            <p
              style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: 'var(--primary-crimson)',
              }}
            >
              LIVE DATABASE SCHEDULE
            </p>
            <h2 style={{ fontSize: '1.9rem', fontWeight: 800, marginTop: '0.25rem' }}>Now Showing</h2>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            {CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  style={{
                    backgroundColor: active ? 'var(--primary-crimson)' : 'var(--card-bg)',
                    color: active ? '#FFFFFF' : 'var(--text-secondary)',
                    border: active ? '1px solid var(--primary-crimson)' : '1px solid var(--border-color)',
                    borderRadius: '999px',
                    padding: '0.45rem 1rem',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                  }}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {loading && (
          <div style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            Loading shows from CineSync database…
          </div>
        )}

        {error && (
          <div
            className="cinema-card"
            style={{
              padding: '1.5rem',
              borderColor: 'rgba(255, 42, 60, 0.45)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
              flexWrap: 'wrap',
            }}
          >
            <div>
              <strong style={{ color: 'var(--bright-red)' }}>Error loading movies:</strong>{' '}
              <span style={{ color: 'var(--text-secondary)' }}>{error}</span>
            </div>
            <button onClick={fetchShows} className="btn btn-outline-crimson" style={{ padding: '0.5rem 1rem' }}>
              Retry
            </button>
          </div>
        )}

        {!loading && !error && filteredShows.length === 0 && (
          <div className="cinema-card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            No matching shows found.
          </div>
        )}

        {!loading && !error && filteredShows.length > 0 && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '1.5rem',
            }}
          >
            {filteredShows.map((show) => {
              const dt = new Date(show.start_time);
              const dateStr = dt.toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              });
              const timeStr = dt.toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
              });

              return (
                <article
                  key={show.show_id}
                  className="cinema-card"
                  style={{
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  {/* Visual Banner */}
                  <div
                    style={{
                      position: 'relative',
                      padding: '1.35rem',
                      background:
                        'linear-gradient(135deg, rgba(225,29,46,0.22) 0%, rgba(20,20,24,0.95) 65%)',
                      borderBottom: '1px solid var(--border-color)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '0.85rem',
                      }}
                    >
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          letterSpacing: '0.12em',
                          color: 'var(--ember-accent)',
                          textTransform: 'uppercase',
                        }}
                      >
                        <Film size={13} />
                        SHOW #{show.show_id}
                      </span>
                      <span
                        className="tabular-nums"
                        style={{
                          backgroundColor: 'rgba(225, 29, 46, 0.16)',
                          border: '1px solid rgba(225, 29, 46, 0.45)',
                          color: '#FFFFFF',
                          padding: '0.2rem 0.55rem',
                          borderRadius: '4px',
                          fontSize: '0.78rem',
                          fontWeight: 700,
                        }}
                      >
                        ₹{Number(show.ticket_price).toFixed(2)}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#FFFFFF' }}>
                      {show.movie_title}
                    </h3>
                  </div>

                  {/* Metadata + Actions */}
                  <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Monitor size={15} style={{ color: 'var(--primary-crimson)' }} />
                        <span>Screen {show.screen_id}</span>
                      </div>
                      <div className="tabular-nums" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Calendar size={15} style={{ color: 'var(--primary-crimson)' }} />
                        <span>{dateStr}</span>
                      </div>
                      <div className="tabular-nums" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Clock size={15} style={{ color: 'var(--primary-crimson)' }} />
                        <span>{timeStr}</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.65rem', marginTop: '0.4rem' }}>
                      <button
                        onClick={() => navigate(`/booking/${show.show_id}`, { state: { show } })}
                        className="btn btn-primary"
                        style={{ flex: 1, padding: '0.68rem 1rem', fontSize: '0.8rem' }}
                      >
                        <Ticket size={15} />
                        Book Seats
                      </button>
                      <button
                        onClick={() => navigate(`/movie/${show.show_id}`, { state: { show } })}
                        className="btn btn-secondary"
                        style={{ padding: '0.68rem 0.9rem', fontSize: '0.8rem' }}
                      >
                        Showtimes
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default Home;
