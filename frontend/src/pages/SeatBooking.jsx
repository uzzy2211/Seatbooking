import React, { useContext, useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { ArrowLeft, RefreshCw, Lock, AlertTriangle } from 'lucide-react';
import Navbar from '../components/Navbar';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

const SeatBooking = () => {
  const { showId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useContext(AuthContext);

  const [show, setShow] = useState(location.state?.show || null);
  const [seats, setSeats] = useState([]);
  const [selectedSeatIds, setSelectedSeatIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [locking, setLocking] = useState(false);
  const [error, setError] = useState(null);

  const fetchShowAndSeats = async () => {
    setLoading(true);
    setError(null);
    try {
      const [showsRes, seatsRes] = await Promise.all([
        api.get('/shows'),
        api.get(`/shows/${showId}/seats`),
      ]);
      const showsList = Array.isArray(showsRes.data) ? showsRes.data : [];
      const foundShow = showsList.find((s) => String(s.show_id) === String(showId));
      if (foundShow) setShow(foundShow);
      setSeats(Array.isArray(seatsRes.data) ? seatsRes.data : []);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Failed to load seats');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShowAndSeats();
  }, [showId]);

  // Group seats cleanly into rows; derive row letters if backend row_label is null
  const seatRows = useMemo(() => {
    if (!seats.length) return [];
    const colsPerRow = seats.length === 24 ? 6 : 8;
    const rowsMap = new Map();

    seats.forEach((seat, idx) => {
      const derivedRow = seat.row_label || String.fromCharCode(65 + Math.floor(idx / colsPerRow));
      const derivedNumber = seat.seat_number || (idx % colsPerRow) + 1;
      const code = `${derivedRow}${derivedNumber}`;
      const enriched = { ...seat, displayRow: derivedRow, displayNumber: derivedNumber, code };

      if (!rowsMap.has(derivedRow)) rowsMap.set(derivedRow, []);
      rowsMap.get(derivedRow).push(enriched);
    });

    return Array.from(rowsMap.entries());
  }, [seats]);

  const enrichedSeatsById = useMemo(() => {
    const map = new Map();
    seatRows.forEach(([, rowSeats]) => {
      rowSeats.forEach((s) => map.set(s.seat_id, s));
    });
    return map;
  }, [seatRows]);

  const toggleSeat = (seat) => {
    if (seat.status !== 'AVAILABLE') return;
    setError(null);
    setSelectedSeatIds((prev) =>
      prev.includes(seat.seat_id)
        ? prev.filter((id) => id !== seat.seat_id)
        : [...prev, seat.seat_id]
    );
  };

  const selectedSeats = selectedSeatIds.map((id) => enrichedSeatsById.get(id)).filter(Boolean);
  const ticketPrice = Number(show?.ticket_price || 0);
  const subtotal = ticketPrice * selectedSeats.length;

  const handleLockAndContinue = async () => {
    if (!selectedSeatIds.length) return;
    setLocking(true);
    setError(null);
    try {
      const userId = user?.id || 1;
      const res = await api.post('/lock-seat', {
        user_id: userId,
        show_id: Number(showId),
        seat_ids: selectedSeatIds,
      });

      const lockData = res.data;
      const bookingId = lockData.booking_id;

      navigate(`/checkout/${bookingId}`, {
        state: {
          bookingId,
          userId,
          show,
          seats: selectedSeats,
          totalAmount: Number(lockData.total_amount ?? subtotal),
          expiresAt: lockData.expires_at || null,
          bookingStatus: lockData.booking_status || 'PENDING',
        },
      });
    } catch (err) {
      const detail = err.response?.data?.detail || err.message || 'Unable to lock selected seats';
      setError(detail);
      setSelectedSeatIds([]);
      fetchShowAndSeats();
    } finally {
      setLocking(false);
    }
  };

  return (
    <div style={{ backgroundColor: 'var(--bg-main)', minHeight: '100vh', color: 'var(--text-primary)' }}>
      <Navbar />
      <main className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <Link to="/home" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            <ArrowLeft size={16} /> Back to Movies
          </Link>
          <button onClick={fetchShowAndSeats} className="btn btn-secondary" style={{ padding: '0.45rem 0.9rem', fontSize: '0.8rem' }}>
            <RefreshCw size={14} /> Refresh Seat Map
          </button>
        </div>

        <div style={{ marginBottom: '2rem' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.16em', color: 'var(--primary-crimson)', textTransform: 'uppercase' }}>
            INTERACTIVE SEAT SELECTION
          </span>
          <h1 style={{ fontSize: '2rem', fontWeight: 900, marginTop: '0.25rem' }}>
            {show?.movie_title || `Show #${showId}`}
          </h1>
          {show && (
            <p className="tabular-nums" style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: '0.25rem' }}>
              Screen {show.screen_id} • {new Date(show.start_time).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })} • ₹{ticketPrice.toFixed(2)} / seat
            </p>
          )}
        </div>

        {error && (
          <div
            className="cinema-card"
            style={{
              padding: '1rem 1.25rem',
              marginBottom: '1.5rem',
              borderColor: 'rgba(255, 42, 60, 0.5)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              color: 'var(--bright-red)',
            }}
          >
            <AlertTriangle size={18} />
            <span>{error}</span>
          </div>
        )}

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) 340px',
            gap: '2rem',
            alignItems: 'start',
          }}
          className="hero-grid"
        >
          {/* Left Seat Map */}
          <section className="cinema-card" style={{ padding: '2rem', overflowX: 'auto' }}>
            {/* Curved Screen Arc */}
            <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
              <div
                style={{
                  height: '14px',
                  maxWidth: '460px',
                  margin: '0 auto 0.65rem',
                  borderTop: '4px solid var(--primary-crimson)',
                  borderRadius: '50% / 100% 100% 0 0',
                  boxShadow: '0 -10px 26px rgba(225, 29, 46, 0.45)',
                }}
              />
              <span style={{ fontSize: '0.74rem', letterSpacing: '0.28em', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                SCREEN THIS WAY
              </span>
            </div>

            {loading ? (
              <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>Loading live seat availability…</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', alignItems: 'center', minWidth: '420px' }}>
                {seatRows.map(([rowLabel, rowSeats]) => {
                  const mid = Math.ceil(rowSeats.length / 2);
                  return (
                    <div key={rowLabel} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <span style={{ width: '22px', fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        {rowLabel}
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        {rowSeats.map((seat, idx) => {
                          const isSelected = selectedSeatIds.includes(seat.seat_id);
                          const isBooked = seat.status === 'BOOKED';
                          const isLocked = seat.status === 'LOCKED';
                          const disabled = seat.status !== 'AVAILABLE';

                          let bg = 'var(--seat-available)';
                          let border = '1px solid rgba(255,255,255,0.14)';
                          let color = 'var(--text-primary)';
                          let shadow = 'none';

                          if (isSelected) {
                            bg = 'var(--seat-selected)';
                            border = '1px solid var(--bright-red)';
                            shadow = '0 0 14px rgba(225, 29, 46, 0.6)';
                          } else if (isBooked) {
                            bg = 'var(--seat-booked)';
                            border = '1px solid rgba(255,255,255,0.04)';
                            color = '#63636B';
                          } else if (isLocked) {
                            bg = 'rgba(255, 77, 45, 0.2)';
                            border = '1px solid var(--seat-locked)';
                            color = 'var(--ember-accent)';
                          }

                          return (
                            <React.Fragment key={seat.seat_id}>
                              {idx === mid && <div style={{ width: '20px' }} />}
                              <button
                                type="button"
                                disabled={disabled}
                                onClick={() => toggleSeat(seat)}
                                title={`${seat.code} • ${seat.seat_type || 'REGULAR'} • ${seat.status}`}
                                className="tabular-nums"
                                style={{
                                  width: '38px',
                                  height: '36px',
                                  padding: 0,
                                  borderRadius: '6px 6px 3px 3px',
                                  backgroundColor: bg,
                                  border,
                                  color,
                                  boxShadow: shadow,
                                  fontSize: '0.74rem',
                                  fontWeight: 700,
                                  opacity: isBooked ? 0.5 : 1,
                                  cursor: disabled ? 'not-allowed' : 'pointer',
                                }}
                              >
                                {isBooked ? '×' : seat.displayNumber}
                              </button>
                            </React.Fragment>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Compact Legend */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '1.5rem',
                flexWrap: 'wrap',
                marginTop: '2.25rem',
                paddingTop: '1.25rem',
                borderTop: '1px solid var(--border-color)',
                fontSize: '0.82rem',
                color: 'var(--text-secondary)',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                <span style={{ width: 14, height: 14, borderRadius: 3, backgroundColor: 'var(--seat-available)', border: '1px solid rgba(255,255,255,0.2)' }} />
                Available
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                <span style={{ width: 14, height: 14, borderRadius: 3, backgroundColor: 'var(--seat-selected)' }} />
                Selected
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                <span style={{ width: 14, height: 14, borderRadius: 3, backgroundColor: 'rgba(255,77,45,0.2)', border: '1px solid var(--seat-locked)' }} />
                Locked
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                <span style={{ width: 14, height: 14, borderRadius: 3, backgroundColor: 'var(--seat-booked)' }} />
                Booked
              </span>
            </div>
          </section>

          {/* Sticky Booking Summary */}
          <aside className="cinema-card" style={{ padding: '1.75rem', position: 'sticky', top: '6.5rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '1.25rem' }}>Booking Summary</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                <span>Selected Seats</span>
                <span className="tabular-nums" style={{ color: '#FFFFFF', fontWeight: 700 }}>
                  {selectedSeats.length > 0 ? selectedSeats.map((s) => s.code).join(', ') : 'None'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                <span>Quantity</span>
                <span className="tabular-nums" style={{ color: '#FFFFFF' }}>{selectedSeats.length}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                <span>Ticket Price</span>
                <span className="tabular-nums" style={{ color: '#FFFFFF' }}>₹{ticketPrice.toFixed(2)}</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  paddingTop: '0.85rem',
                  borderTop: '1px solid var(--border-color)',
                  fontSize: '1.1rem',
                  fontWeight: 800,
                }}
              >
                <span>Total</span>
                <span className="tabular-nums" style={{ color: 'var(--primary-crimson)' }}>
                  ₹{subtotal.toFixed(2)}
                </span>
              </div>
            </div>

            <button
              onClick={handleLockAndContinue}
              disabled={selectedSeatIds.length === 0 || locking}
              className="btn btn-primary"
              style={{ width: '100%' }}
            >
              <Lock size={15} />
              {locking ? 'Locking Seats…' : 'Continue to Checkout'}
            </button>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.85rem', textAlign: 'center' }}>
              Clicking continue locks seats in MySQL for 10 minutes via <code>POST /lock-seat</code>.
            </p>
          </aside>
        </div>
      </main>
    </div>
  );
};

export default SeatBooking;
