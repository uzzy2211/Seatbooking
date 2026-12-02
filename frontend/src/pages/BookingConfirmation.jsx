import React, { useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CheckCircle2, Download, Ticket, Home as HomeIcon, AlertTriangle } from 'lucide-react';
import Navbar from '../components/Navbar';

const BookingConfirmation = () => {
  const { bookingId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const booking = location.state?.booking || {
    bookingId,
    showTitle: 'CineSync Show',
    theater: 'CineSync Multiplex',
    screen: 'Screen 1',
    date: new Date().toLocaleDateString('en-IN'),
    time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    seats: [],
    category: 'REGULAR',
    pricePerSeat: 0,
    total: 0,
    status: 'CONFIRMED',
  };

  const [downloaded, setDownloaded] = useState(false);
  const [pdfError, setPdfError] = useState(null);

  const generatePdf = () => {
    setPdfError(null);
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();

      // Dark ticket header banner
      doc.setFillColor(11, 11, 13);
      doc.rect(0, 0, pageWidth, 42, 'F');
      doc.setFillColor(225, 29, 46);
      doc.rect(0, 39, pageWidth, 3, 'F');

      doc.setFontSize(22);
      doc.setTextColor(255, 255, 255);
      doc.text('CINESYNC', 16, 20);
      doc.setFontSize(11);
      doc.setTextColor(225, 29, 46);
      doc.text('OFFICIAL E-TICKET RECEIPT', 16, 29);

      doc.setFontSize(10);
      doc.setTextColor(180, 180, 190);
      doc.text(`Booking #${bookingId}`, pageWidth - 16, 20, { align: 'right' });
      doc.text(booking.status || 'CONFIRMED', pageWidth - 16, 29, { align: 'right' });

      autoTable(doc, {
        startY: 52,
        theme: 'grid',
        head: [['Reservation Detail', 'Value']],
        body: [
          ['Booking ID', String(bookingId)],
          ['Movie / Show', booking.showTitle],
          ['Theater', booking.theater],
          ['Screen', booking.screen],
          ['Date', booking.date],
          ['Showtime', booking.time],
          ['Seats', booking.seats?.length ? booking.seats.join(', ') : '—'],
          ['Seat Category', booking.category || 'REGULAR'],
          ['Quantity', String(booking.seats?.length || 1)],
          ['Price per Seat', `INR ${Number(booking.pricePerSeat || 0).toFixed(2)}`],
          ['Total Paid', `INR ${Number(booking.total || 0).toFixed(2)}`],
          ['Status', booking.status || 'CONFIRMED'],
          ['Issued At', new Date().toLocaleString()],
        ],
        headStyles: { fillColor: [225, 29, 46], textColor: [255, 255, 255], fontStyle: 'bold' },
        styles: { fontSize: 10, cellPadding: 4, textColor: [30, 30, 35] },
        alternateRowStyles: { fillColor: [248, 248, 250] },
      });

      const finalY = (doc.lastAutoTable?.finalY || 170) + 14;
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 110);
      doc.text('Present this digital ticket at the cinema entrance. Enjoy your show!', pageWidth / 2, finalY, {
        align: 'center',
      });

      doc.save(`CineSync_Receipt_${bookingId}.pdf`);
      setDownloaded(true);
    } catch (e) {
      console.error('PDF generation failed', e);
      setPdfError('Unable to generate PDF receipt in this browser. You can still print this ticket page.');
    }
  };

  return (
    <div style={{ backgroundColor: 'var(--bg-main)', minHeight: '100vh', color: 'var(--text-primary)' }}>
      <Navbar />
      <main className="container" style={{ paddingTop: '3rem', paddingBottom: '4rem', maxWidth: '760px' }}>
        <div
          className="cinema-card"
          style={{
            padding: '2.5rem',
            borderTop: '4px solid var(--primary-crimson)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '1.25rem' }}>
            <CheckCircle2 size={34} style={{ color: '#22C55E', flexShrink: 0 }} />
            <div>
              <p style={{ fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.16em', color: 'var(--primary-crimson)', textTransform: 'uppercase' }}>
                BOOKING CONFIRMED
              </p>
              <h1 style={{ fontSize: '1.9rem', fontWeight: 900 }}>Your reservation is confirmed!</h1>
            </div>
          </div>

          <div
            style={{
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              borderRadius: '10px',
              padding: '1.5rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '1.15rem',
              marginTop: '1.5rem',
            }}
          >
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>BOOKING ID</div>
              <div className="tabular-nums" style={{ fontWeight: 800, fontSize: '1.05rem', marginTop: '0.2rem' }}>#{bookingId}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>MOVIE</div>
              <div style={{ fontWeight: 700, marginTop: '0.2rem' }}>{booking.showTitle}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>SCREEN &amp; VENUE</div>
              <div style={{ fontWeight: 600, marginTop: '0.2rem' }}>{booking.theater} • {booking.screen}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>DATE &amp; SHOWTIME</div>
              <div className="tabular-nums" style={{ fontWeight: 600, marginTop: '0.2rem' }}>{booking.date} • {booking.time}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>SEATS</div>
              <div className="tabular-nums" style={{ fontWeight: 800, color: 'var(--primary-crimson)', marginTop: '0.2rem' }}>
                {booking.seats?.length ? booking.seats.join(', ') : '—'}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>TOTAL PAID</div>
              <div className="tabular-nums" style={{ fontWeight: 800, fontSize: '1.05rem', marginTop: '0.2rem' }}>
                ₹{Number(booking.total || 0).toFixed(2)}
              </div>
            </div>
          </div>

          {pdfError && (
            <div style={{ marginTop: '1.25rem', color: 'var(--bright-red)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
              <AlertTriangle size={16} /> {pdfError}
            </div>
          )}

          {downloaded && (
            <p style={{ marginTop: '1.25rem', color: '#22C55E', fontWeight: 600, fontSize: '0.9rem' }}>
              PDF receipt downloaded successfully.
            </p>
          )}

          <div style={{ marginTop: '2rem', display: 'flex', gap: '0.9rem', flexWrap: 'wrap' }}>
            <button onClick={generatePdf} className="btn btn-primary">
              <Download size={16} /> DOWNLOAD RECEIPT
            </button>
            <button onClick={() => navigate('/my-bookings')} className="btn btn-secondary">
              <Ticket size={16} /> MY BOOKINGS
            </button>
            <button onClick={() => navigate('/home')} className="btn btn-secondary">
              <HomeIcon size={16} /> BACK TO HOME
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default BookingConfirmation;
