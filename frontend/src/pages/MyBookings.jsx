import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Ticket, FileText, Info } from 'lucide-react';
import Navbar from '../components/Navbar';

// MyBookings page – prepared for future backend GET /bookings endpoint.
// Currently shows confirmed bookings stored in this browser session alongside a clear notice
// that persistent server-side booking history requires adding GET /bookings to FastAPI.

const MyBookings = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Future-ready API integration (keep commented until GET /bookings is added to backend):
    // api.get('/bookings')
    //   .then((res) => setBookings(res.data))
    //   .catch((err) => console.error(err))
    //   .finally(() => setLoading(false));

    try {
      const saved = JSON.parse(localStorage.getItem('cinesync_session_bookings') || '[]');
      setBookings(Array.isArray(saved) ? saved : []);
    } catch {
      setBookings([]);
    }
    setLoading(false);
  }, []);

  const viewReceipt = (booking) => {
    navigate(`/confirmation/${booking.bookingId}`, { state: { booking } });
  };

  return (
    <div style={{ backgroundColor: 'var(--bg-main)', minHeight: '100vh', color: 'var(--text-primary)' }}>
      <Navbar />
      <main className="container" style={{ paddingTop: '2.5rem', paddingBottom: '4rem' }}>
        <p style={{ fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.16em', color: 'var(--primary-crimson)', textTransform: 'uppercase' }}>
          RESERVATION HISTORY
        </p>
        <h1 style={{ fontSize: '2.1rem', fontWeight: 900, marginTop: '0.25rem', marginBottom: '1.5rem' }}>
          My Bookings
        </h1>

        <div
          className="cinema-card"
          style={{
            padding: '1rem 1.25rem',
            marginBottom: '1.75rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            color: 'var(--text-secondary)',
            fontSize: '0.88rem',
          }}
        >
          <Info size={18} style={{ color: 'var(--primary-crimson)', flexShrink: 0 }} />
          <span>
            Backend note: <code>GET /bookings</code> is not yet exposed by FastAPI. Confirmed tickets from this session appear below; full account history will sync automatically once the backend endpoint is added.
          </span>
        </div>

        {loading && <p style={{ color: 'var(--text-secondary)' }}>Loading bookings…</p>}

        {!loading && bookings.length === 0 && (
          <div className="cinema-card" style={{ padding: '2.5rem', textAlign: 'center' }}>
            <Ticket size={32} style={{ color: 'var(--primary-crimson)', marginBottom: '0.75rem' }} />
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.4rem' }}>No bookings yet in this session</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              Reserve seats for any active show to view your ticket and download a PDF receipt here.
            </p>
            <button onClick={() => navigate('/home')} className="btn btn-primary">
              Browse Movies
            </button>
          </div>
        )}

        {!loading && bookings.length > 0 && (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {bookings.map((bk) => (
              <div
                key={bk.bookingId}
                className="cinema-card"
                style={{
                  padding: '1.4rem 1.75rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1rem',
                }}
              >
                <div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary-crimson)' }}>
                    BOOKING #{bk.bookingId} • {bk.status || 'CONFIRMED'}
                  </span>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginTop: '0.2rem' }}>{bk.showTitle}</h3>
                  <p className="tabular-nums" style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: '0.3rem' }}>
                    {bk.screen} • {bk.date} {bk.time} • Seats: {bk.seats?.join(', ')}
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                  <span className="tabular-nums" style={{ fontWeight: 800, fontSize: '1.05rem' }}>
                    ₹{Number(bk.total || 0).toFixed(2)}
                  </span>
                  <button onClick={() => viewReceipt(bk)} className="btn btn-outline-crimson">
                    <FileText size={15} /> View Receipt
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default MyBookings;
