import React, { useContext, useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams, Link } from 'react-router-dom';
import { Clock, CreditCard, ShieldCheck, ArrowLeft } from 'lucide-react';
import Navbar from '../components/Navbar';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

const PAYMENT_METHODS = [
  { id: 'UPI', label: 'UPI (Demo Mode)' },
  { id: 'CARD', label: 'Credit / Debit Card (Demo Mode)' },
  { id: 'NETBANKING', label: 'Net Banking (Demo Mode)' },
];

const Checkout = () => {
  const { bookingId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const state = location.state || {};
  const show = state.show;
  const seats = state.seats || [];
  const expiresAt = state.expiresAt || null;
  const effectiveUserId = state.userId || user?.id || 1;
  const totalAmount = Number(state.totalAmount ?? (show?.ticket_price || 0) * seats.length);

  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [secondsLeft, setSecondsLeft] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!expiresAt) return;
    const updateTimer = () => {
      const diff = Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000));
      setSecondsLeft(diff);
    };
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [expiresAt]);

  const formatCountdown = (secs) => {
    if (secs === null) return null;
    const m = String(Math.floor(secs / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  if (!show || seats.length === 0) {
    return (
      <div style={{ backgroundColor: 'var(--bg-main)', color: 'var(--text-primary)', minHeight: '100vh' }}>
        <Navbar />
        <div className="container" style={{ paddingTop: '3rem' }}>
          <div className="cinema-card" style={{ padding: '2rem', maxWidth: '520px' }}>
            <h2 style={{ color: 'var(--primary-crimson)', marginBottom: '0.75rem' }}>Session Info Missing</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              Please select a show and lock your seats before proceeding to checkout.
            </p>
            <Link to="/home" className="btn btn-primary">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const confirmBooking = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/confirm-booking', {
        booking_id: Number(bookingId),
        user_id: effectiveUserId,
      });

      const confirmed = res.data;
      const bookingSummary = {
        bookingId: confirmed.booking_id || bookingId,
        showTitle: show.movie_title,
        theater: 'CineSync Multiplex',
        screen: `Screen ${show.screen_id}`,
        date: new Date(show.start_time).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
        time: new Date(show.start_time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        seats: seats.map((s) => s.code || s),
        category: seats[0]?.seat_type || 'REGULAR',
        pricePerSeat: Number(show.ticket_price || 0),
        total: Number(confirmed.total_amount ?? totalAmount),
        status: confirmed.booking_status || 'CONFIRMED',
        confirmedAt: new Date().toISOString(),
        paymentMethod,
      };

      // Cache confirmed booking in session list for MyBookings demo preview
      try {
        const existing = JSON.parse(localStorage.getItem('cinesync_session_bookings') || '[]');
        localStorage.setItem(
          'cinesync_session_bookings',
          JSON.stringify([bookingSummary, ...existing.filter((b) => String(b.bookingId) !== String(bookingSummary.bookingId))])
        );
      } catch {
        // Ignore storage errors
      }

      navigate(`/confirmation/${bookingSummary.bookingId}`, {
        state: { booking: bookingSummary },
      });
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Booking confirmation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: 'var(--bg-main)', minHeight: '100vh', color: 'var(--text-primary)' }}>
      <Navbar />
      <main className="container" style={{ paddingTop: '2.25rem', paddingBottom: '4rem' }}>
        <Link to={`/booking/${show.show_id}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
          <ArrowLeft size={16} /> Back to Seat Selection
        </Link>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
          <div>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.16em', color: 'var(--primary-crimson)', textTransform: 'uppercase' }}>
              STEP 3 OF 3 • DEMO PAYMENT
            </span>
            <h1 style={{ fontSize: '2rem', fontWeight: 900, marginTop: '0.25rem' }}>Checkout</h1>
          </div>

          {secondsLeft !== null && (
            <div
              className="tabular-nums"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.55rem 1rem',
                borderRadius: '999px',
                backgroundColor: 'rgba(225, 29, 46, 0.14)',
                border: '1px solid rgba(225, 29, 46, 0.45)',
                color: '#FFFFFF',
                fontWeight: 700,
              }}
            >
              <Clock size={16} style={{ color: 'var(--primary-crimson)' }} />
              Hold Expires In: {formatCountdown(secondsLeft)}
            </div>
          )}
        </div>

        <div className="hero-grid" style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '2rem', alignItems: 'start' }}>
          {/* Payment Section */}
          <section className="cinema-card" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem' }}>
              <CreditCard size={18} style={{ color: 'var(--primary-crimson)' }} />
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Demo Payment Method</h2>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', marginBottom: '1.5rem' }}>
              College DBMS Project — no real money or payment credentials are processed. Confirming executes <code>POST /confirm-booking</code>.
            </p>

            <div style={{ display: 'grid', gap: '0.85rem', marginBottom: '1.75rem' }}>
              {PAYMENT_METHODS.map((pm) => {
                const active = paymentMethod === pm.id;
                return (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id)}
                    style={{
                      textAlign: 'left',
                      padding: '1rem 1.25rem',
                      backgroundColor: active ? 'rgba(225, 29, 46, 0.14)' : 'var(--bg-secondary)',
                      border: active ? '1px solid var(--primary-crimson)' : '1px solid var(--border-color)',
                      borderRadius: '8px',
                      color: '#FFFFFF',
                      fontWeight: 600,
                    }}
                  >
                    {pm.label}
                  </button>
                );
              })}
            </div>

            {error && (
              <p style={{ color: 'var(--bright-red)', marginBottom: '1rem', fontSize: '0.9rem' }}>
                Error: {error}
              </p>
            )}

            <button
              onClick={confirmBooking}
              disabled={loading || secondsLeft === 0}
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.95rem' }}
            >
              <ShieldCheck size={17} />
              {loading ? 'Confirming Reservation…' : `Confirm Demo Payment • ₹${totalAmount.toFixed(2)}`}
            </button>
          </section>

          {/* Summary Card */}
          <aside className="cinema-card" style={{ padding: '1.75rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '1.25rem' }}>Order Summary</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Booking ID</span>
                <span className="tabular-nums" style={{ fontWeight: 700 }}>#{bookingId}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Movie</span>
                <span style={{ fontWeight: 700 }}>{show.movie_title}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Screen</span>
                <span>Screen {show.screen_id}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Seats</span>
                <span className="tabular-nums" style={{ fontWeight: 700 }}>{seats.map((s) => s.code || s).join(', ')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.85rem', borderTop: '1px solid var(--border-color)', fontSize: '1.1rem', fontWeight: 800 }}>
                <span>Total Payable</span>
                <span className="tabular-nums" style={{ color: 'var(--primary-crimson)' }}>₹{totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
};

export default Checkout;
