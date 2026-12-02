import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Ticket, Play, Film } from 'lucide-react';
import heroImg from '../assets/hero.jpg';

const FEATURED_FALLBACK = {
  show_id: 1,
  movie_title: 'Inception',
  eyebrow: 'NOW SHOWING • IMAX & 4K',
  subtitle: 'CHRISTOPHER NOLAN • SCREEN 1',
  captionDate: 'Today • 06:00 PM',
  synopsis:
    'A skilled extractor enters the subconscious layers of targets during dream states, facing his hardest mission yet: planting an idea from the inside out.',
  ticket_price: 250,
};

const Hero = ({ shows = [] }) => {
  const navigate = useNavigate();
  const [activeSlide, setActiveSlide] = useState(0);

  const slides = shows.length > 0 ? shows.slice(0, 3) : [FEATURED_FALLBACK];
  const current = slides[activeSlide] || slides[0];

  const title = current.movie_title || FEATURED_FALLBACK.movie_title;
  const showId = current.show_id || 1;
  const formattedTime = current.start_time
    ? new Date(current.start_time).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
    : FEATURED_FALLBACK.captionDate;

  const handleBookNow = () => {
    navigate(`/booking/${showId}`);
  };

  return (
    <section
      style={{
        position: 'relative',
        backgroundColor: '#0B0B0D',
        overflow: 'hidden',
        borderBottom: '1px solid var(--border-color)',
        minHeight: '540px',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      {/* Diagonal Crimson & Ember Geometric Slices behind right artwork */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '-12%',
          right: '6%',
          width: '44%',
          height: '130%',
          background: 'linear-gradient(160deg, #E11D2E 0%, #FF4D2D 55%, #8F0E1B 100%)',
          transform: 'skewX(-24deg)',
          zIndex: 0,
          opacity: 0.92,
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '-10%',
          right: '-8%',
          width: '22%',
          height: '130%',
          backgroundColor: '#141418',
          transform: 'skewX(-24deg)',
          zIndex: 0,
        }}
      />
      {/* Left pitch-black fade for legibility */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(90deg, #0B0B0D 0%, #0B0B0D 44%, rgba(11,11,13,0.45) 68%, rgba(11,11,13,0.2) 100%)',
          zIndex: 1,
          pointerEvents: 'none',
        }}
      />

      <div
        className="container hero-grid"
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'grid',
          gridTemplateColumns: '1.08fr 0.92fr',
          gap: '2.5rem',
          alignItems: 'center',
          paddingTop: '3.25rem',
          paddingBottom: '3.25rem',
          width: '100%',
        }}
      >
        {/* Left Editorial Column */}
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.82rem',
              fontWeight: 700,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: 'var(--ember-accent)',
              marginBottom: '0.9rem',
            }}
          >
            <Film size={15} />
            <span>NOW SHOWING • IMAX &amp; 4K</span>
          </div>

          <h1
            style={{
              fontSize: 'clamp(2.5rem, 5vw, 4.1rem)',
              fontWeight: 900,
              lineHeight: 1.05,
              letterSpacing: '-0.02em',
              color: '#FFFFFF',
              marginBottom: '0.75rem',
            }}
          >
            {title}
          </h1>

          <p
            style={{
              fontSize: '0.88rem',
              letterSpacing: '0.32em',
              textTransform: 'uppercase',
              color: 'var(--text-secondary)',
              marginBottom: '1.85rem',
            }}
          >
            SCREEN {current.screen_id || 1} • ₹{Number(current.ticket_price || 250).toFixed(0)} ONWARDS
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '2.6rem' }}>
            <button
              onClick={handleBookNow}
              className="btn btn-outline-crimson"
              style={{
                padding: '0.85rem 1.75rem',
                fontSize: '0.88rem',
                letterSpacing: '0.12em',
              }}
            >
              <Ticket size={17} />
              BOOK SEATS NOW
            </button>

            <button
              onClick={() => navigate(`/movie/${showId}`)}
              className="btn btn-secondary"
              style={{
                padding: '0.85rem 1.45rem',
                fontSize: '0.86rem',
                letterSpacing: '0.08em',
              }}
            >
              <Play size={15} />
              VIEW DETAILS
            </button>
          </div>

          {/* Bottom-left divided caption matching reference */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '1.25rem',
              maxWidth: '540px',
              paddingTop: '1rem',
              borderTop: '1px solid var(--border-color)',
            }}
          >
            <div style={{ minWidth: '135px' }}>
              <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#FFFFFF' }}>{title}</div>
              <div className="tabular-nums" style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                {formattedTime}
              </div>
            </div>
            <div
              style={{
                borderLeft: '1px solid rgba(255, 255, 255, 0.2)',
                paddingLeft: '1.25rem',
                fontSize: '0.82rem',
                color: 'var(--text-secondary)',
                lineHeight: 1.55,
              }}
            >
              Experience real-time DBMS-backed seat locking and instant cinema reservation with CineSync.
            </div>
          </div>
        </div>

        {/* Right Poster Showcase */}
        <div
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '460px',
              borderRadius: '14px',
              overflow: 'hidden',
              border: '1px solid rgba(255, 255, 255, 0.16)',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.75), 0 0 40px rgba(225, 29, 46, 0.28)',
              backgroundColor: '#141418',
            }}
          >
            <img
              src={heroImg}
              alt={`${title} featured cinema poster`}
              style={{
                display: 'block',
                width: '100%',
                height: '360px',
                objectFit: 'cover',
              }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(180deg, transparent 55%, rgba(11,11,13,0.88) 100%)',
                pointerEvents: 'none',
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: '1rem',
                left: '1.1rem',
                right: '1.1rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span
                style={{
                  backgroundColor: 'rgba(225, 29, 46, 0.92)',
                  color: '#FFFFFF',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  letterSpacing: '0.12em',
                  padding: '0.28rem 0.65rem',
                  borderRadius: '4px',
                }}
              >
                FEATURED SHOW
              </span>
              <span className="tabular-nums" style={{ color: '#FFFFFF', fontSize: '0.85rem', fontWeight: 700 }}>
                Screen {current.screen_id || 1}
              </span>
            </div>
          </div>

          {/* Vertical slide indicator dots */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.7rem',
              marginLeft: '1.25rem',
            }}
          >
            {slides.map((s, idx) => {
              const isActive = idx === activeSlide;
              return (
                <button
                  key={s.show_id || idx}
                  aria-label={`Show slide ${idx + 1}`}
                  onClick={() => setActiveSlide(idx)}
                  style={{
                    width: isActive ? '14px' : '8px',
                    height: isActive ? '14px' : '8px',
                    padding: 0,
                    borderRadius: '999px',
                    backgroundColor: isActive ? 'var(--ember-accent)' : '#FFFFFF',
                    border: isActive ? '2px solid #0B0B0D' : 'none',
                    boxShadow: isActive ? '0 0 0 2px var(--primary-crimson)' : 'none',
                    opacity: isActive ? 1 : 0.65,
                    alignSelf: 'center',
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
